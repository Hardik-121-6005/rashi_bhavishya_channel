"""Voiceover for chaptered videos (v2 script format). Same engine for chat-made and app-made videos.

Usage:
  tools/tts_venv/bin/python -I tools/scripts/make_voiceover_v2.py videos/<video>/script.json [--copy-to studio/public/<id>] [--force]
  Hindi katha/expressive scripts are checked first by lint_katha_script.py; errors stop the run (--force skips that).

Writes to <video>/audio/: voiceover.mp3, timeline.json, captions.srt (raw), cache/ (one raw wav per line + take info).

VOICE (2026-12-02, owner-approved sound; see tools/scripts/voice_engine.py):
  "voice_id": "your_voice"          a voice from voice_samples/voices.json (default: catalog default for the language)
  "style":    "normal" | "expressive" | "katha"   normal = even narration; expressive = every line spoken in its "mood";
                                    katha = Indian storyteller flow (moods, slower, tight gaps; "recite" mood for shlokas)
  "speed":    1.0                   base speed (1.0 ≈ 165 wpm with the approved tight pauses)
  "lang":     "en-us" | "hi"
  lines may carry "mood" (expressive): narrate warm soft suspense dramatic surprise humor tense heroic reflect cta
  voice_id / lang / speed / mood may also be set per scene or per line (e.g. two speakers).
  Older scripts: "ref_audio" + "ref_text" still work (treated as a custom voice).
  OmniVoice never silently falls back to another voice: if it cannot run, this script stops with the reason.

OTHER SETTINGS:
  "tts_engine": "kokoro" + "voice": "am_michael"   old Kokoro voices (only when explicitly asked for)
  "gap_line" / "gap_scene" / "gap_chapter"          pauses in seconds (expressive: the mood decides the line gap)
  "gap_scale": 1.0                                   expressive/katha only: multiplies the mood-decided line gaps
  "guidance": 2.0                                    optional OmniVoice guidance override (default: the style's)
                                                     both default to the voice's "tuning" in voices.json, if it has one
  "lead_in_sec" / "tail_sec"                         silence at start / end
  "humanize": {"speed_jitter": 0.02, "pause_jitter": 0.1}  small, repeatable variation
  "polish":  "clean" | "warm" | "room" | "none"      flavour on top of the approved clean chain
  "music":   {"file": "music/bed.mp3", "volume_db": -26}  background music, auto-ducked under the voice
             or {"file": …, "lufs": -23, "duck": "light"}: loudness target (≈ 7 LU under the voice) + gentle ducking (light|medium|strong)
            optional "release": ms the music takes to come back after the voice stops (default 900; 350 = music fills short pauses)
  per line "pause": seconds after this line. per scene "gap_before": seconds before this scene (overrides "gap_scene").
  " // " inside "say" = a held beat (counting / list words): "पहला, // रोल। …" is spoken as two parts with "beat" seconds
             (default 0.45; per line / scene / script) between them. Captions and subtitles never show the marker. A scene with no "lines" but "hold_sec": 4 becomes silent time.
"""
import hashlib, json, os, random, re, shutil, subprocess, sys
import numpy as np
import soundfile as sf

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import voice_engine as ve  # noqa: E402

ROOT = ve.ROOT
MODELS = os.path.join(ROOT, "tools", "models")
SR = ve.SR
KOKORO_POLISH = "highpass=f=70,deesser=i=0.35,acompressor=threshold=-20dB:ratio=2.5:attack=10:release=120:makeup=2,loudnorm=I=-16:TP=-1.5:LRA=9"
MASTER = "loudnorm=I=-16:TP=-1.5:LRA=11"


def track_lufs(path):
    """Integrated loudness of a music file (ffmpeg ebur128)."""
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", "ebur128=framelog=quiet", "-f", "null", "-"], capture_output=True, text=True)
    for ln in r.stderr.splitlines()[::-1]:
        if ln.strip().startswith("I:"):
            return float(ln.split()[1])
    return -16.0


def srt_time(t):
    ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"


BEAT_RE = re.compile(r"\s*//\s*")


def split_beats(say):
    """'पहला, // रोल। …' → ['पहला,', 'रोल। …']: the parts spoken separately with a held beat between them."""
    return [p for p in BEAT_RE.split(say) if p.strip()] or [say]


def plain_say(say):
    """The line as text (captions, subtitles, timeline): beat markers removed."""
    return BEAT_RE.sub(" ", say).strip()


def silence(sec):
    return np.zeros(int(SR * max(0.0, sec)), dtype=np.float32)


def jitter(seed_text, amount):
    if not amount:
        return 0.0
    r = random.Random(hashlib.md5(seed_text.encode()).hexdigest())  # repeatable per line
    return r.uniform(-amount, amount)


def pick(key, line, sc, cfg, default=None):
    return line.get(key, sc.get(key, cfg.get(key, default)))


class Kokoro1:
    """Old Kokoro voices, only when a script explicitly sets "tts_engine": "kokoro"."""

    def __init__(self):
        from kokoro_onnx import Kokoro
        from kokoro_onnx.config import EspeakConfig
        self.k = Kokoro(os.path.join(MODELS, "kokoro-v1.0.onnx"), os.path.join(MODELS, "voices-v1.0.bin"),
                        espeak_config=EspeakConfig(lib_path="/opt/homebrew/opt/espeak-ng/lib/libespeak-ng.1.dylib",
                                                   data_path="/opt/homebrew/opt/espeak-ng/share/espeak-ng-data"))

    def style(self, spec):
        if "+" not in spec and ":" not in spec:
            return spec
        parts = [p.split(":") for p in spec.split("+")]
        total = sum(float(w) for _, w in parts)
        return sum(self.k.get_voice_style(n) * (float(w) / total) for n, w in parts).astype(np.float32)

    def line(self, text, voice, speed, lang):
        a, sr = self.k.create(text, voice=self.style(voice), speed=speed, lang=lang)
        assert sr == SR
        return a.astype(np.float32)


def main(script_path, copy_to=None, force=False):
    cfg = json.load(open(script_path, encoding="utf-8"))
    if cfg.get("lang", "hi") == "hi" and cfg.get("style", "normal") in ("katha", "expressive"):
        import lint_katha_script                       # owner's script rules (2026-12-08): stop before spending voice time
        errs, _ = lint_katha_script.report(script_path)
        if errs and not force:
            raise SystemExit("script lint found errors: fix the script (strategy/inherited_rules/06_script_and_voice_rules.md) or pass --force")
    vdir = os.path.dirname(os.path.abspath(script_path))
    out_dir = os.path.join(vdir, cfg.get("audio_dir", "audio"))   # "audio_long" / "audio_short" when one folder holds both cuts
    cache_dir = os.path.join(out_dir, "cache")
    os.makedirs(cache_dir, exist_ok=True)

    kokoro_mode = os.environ.get("TTS_ENGINE", cfg.get("tts_engine", "omnivoice")).lower() == "kokoro" and not cfg.get("voice_id")
    style = cfg.get("style", "normal")
    if style not in ve.GUIDANCE:
        raise SystemExit(f'"style" must be one of {list(ve.GUIDANCE)} (got {style!r})')
    engine = Kokoro1() if kokoro_mode else ve.shared_engine(verify=True)
    print(f"TTS engine: {'Kokoro (old voices)' if kokoro_mode else 'OmniVoice'} · style={style}", flush=True)
    hum = cfg.get("humanize") or {}
    # the main voice may carry "tuning" in voices.json (e.g. hi_katha_kv3c): its approved guidance / gap_scale, used
    # only when script.json does not set them, so videos made by the app sound like the approved sample
    tuning = {}
    if not kokoro_mode and cfg.get("voice_id"):
        tuning = {k: x for k, x in (ve.resolve_voice(cfg["voice_id"]).get("tuning") or {}).items() if not k.startswith("_")}
    gap_scale = float(cfg.get("gap_scale", tuning.get("gap_scale", 1.0)))
    guidance_cfg = cfg.get("guidance", tuning.get("guidance"))
    voices = {}

    def voice_for(line, sc):
        vid = pick("voice_id", line, sc, cfg)
        ref = pick("ref_audio", line, sc, cfg)
        lang = pick("lang", line, sc, cfg, "en-us")
        if not vid and not ref:
            vid = ve.catalog()["defaults"].get(ve.omni_lang(lang), "your_voice")
        if ref and not vid and not os.path.isabs(ref):
            ref = os.path.join(vdir, ref) if os.path.exists(os.path.join(vdir, ref)) else os.path.join(ROOT, ref)
        key = vid or ref
        if key not in voices:
            voices[key] = ve.resolve_voice(vid, ref, pick("ref_text", line, sc, cfg))
        return voices[key], lang

    lead = cfg.get("lead_in_sec", 0.5)
    parts, t = [silence(lead)], lead
    tl = {"lines": [], "scenes": [], "chapters": []}
    lowest = []
    for ci, ch in enumerate(cfg["chapters"]):
        if ci > 0:
            parts.append(silence(cfg.get("gap_chapter", 1.0))); t += cfg.get("gap_chapter", 1.0)
        tl["chapters"].append({"id": ch["id"], "num": ch.get("num", ci), "title": ch["title"], "start": round(t, 3)})
        for si, sc in enumerate(ch["scenes"]):
            if si > 0:
                g = float(sc.get("gap_before", cfg.get("gap_scene", 0.6)))   # per scene: pause before it (overrides gap_scene)
                parts.append(silence(g)); t += g
            sc_start = t
            if not sc.get("lines"):  # silent scene (brand sting, pause for effect)
                hold = sc.get("hold_sec", 3.0)
                parts.append(silence(hold)); t += hold
            lines = sc.get("lines", [])
            for li, line in enumerate(lines):
                mood = pick("mood", line, sc, cfg, "narrate")
                md = ve.mood(style, mood)
                if li > 0:
                    prev = lines[li - 1]
                    pmood = ve.mood(style, pick("mood", prev, sc, cfg, "narrate"))
                    base_gap = (pmood["gap"] * gap_scale) if (style in ve.MOOD_STYLES and not kokoro_mode) else cfg.get("gap_line", 0.32)
                    gap = prev.get("pause", base_gap) + jitter("p" + prev["say"], hum.get("pause_jitter", 0))
                    parts.append(silence(gap)); t += max(0.0, gap)
                base = float(pick("speed", line, sc, cfg, 1.0))
                factor = md["speed"]
                speed = round(base * factor + jitter("s" + line["say"], hum.get("speed_jitter", 0)), 3)
                spans = []
                if kokoro_mode:
                    lang = pick("lang", line, sc, cfg, "en-us"); voice = pick("voice", line, sc, cfg, "am_michael")
                    key = hashlib.sha1(f"{voice}|{speed}|{lang}|{line['say']}".encode()).hexdigest()[:16]  # old cache format
                    cached = os.path.join(cache_dir, key + ".wav")
                    if os.path.exists(cached):
                        audio, _ = sf.read(cached, dtype="float32")
                    else:
                        audio = engine.line(plain_say(line["say"]), voice, speed, lang); sf.write(cached, audio, SR)
                else:
                    voice, lang = voice_for(line, sc)
                    guidance = float(guidance_cfg if guidance_cfg is not None else ve.GUIDANCE[style])
                    # " // " = a held beat inside one line (counting words: "पहला, // रोल। …"). Each part is spoken
                    # on its own and joined with a real pause ("beat" seconds; a comma alone gives only ≈ 0.05 s).
                    beat = float(pick("beat", line, sc, cfg, 0.45))
                    chunks, spans, pos = [], [], 0
                    for k, seg in enumerate(split_beats(line["say"])):
                        text = ve.prep_text(seg, style, mood)
                        key = ve.cache_key(voice, lang, speed, guidance, text)
                        cached = os.path.join(cache_dir, key + ".wav")
                        if os.path.exists(cached):
                            raw, _ = sf.read(cached, dtype="float32")
                            acc = json.load(open(cached + ".json")).get("acc", 1.0) if os.path.exists(cached + ".json") else 1.0
                        else:
                            print(f"    {ch['id']}/{sc['id']} line {li + 1}{f' part {k + 1}' if '//' in line['say'] else ''} [{voice['id']}{' · ' + mood if style in ve.MOOD_STYLES else ''}]", flush=True)
                            raw, acc = engine.line(text, voice, lang, speed, guidance, log=lambda s: print(s, flush=True))
                            sf.write(cached, raw, SR)
                            json.dump({"acc": round(acc, 3), "text": text, "voice": voice["id"]}, open(cached + ".json", "w"), ensure_ascii=False)
                        if acc < 0.85:
                            lowest.append((acc, seg))
                        if chunks:
                            chunks.append(silence(beat)); pos += int(beat * SR)
                        part = ve.tighten(raw, md["inner"])
                        chunks.append(part)
                        spans.append((pos, pos + len(part), len(seg.split())))
                        pos += len(part)
                    audio = np.concatenate(chunks)
                dur = len(audio) / SR
                row = {"ch": ci, "sc": sc["id"], "i": li, "start": round(t, 3), "end": round(t + dur, 3), "say": plain_say(line["say"])}
                if len(spans) > 1:   # beat parts: real start/end of each spoken part, so captions can follow the hold
                    row["parts"] = [{"start": round(t + a / SR, 3), "end": round(t + b / SR, 3), "words": n} for a, b, n in spans]
                tl["lines"].append(row)
                parts.append(audio); t += dur
            if sc.get("lines") and sc.get("hold_sec"):  # extra silent hold after the spoken lines (end screens)
                parts.append(silence(sc["hold_sec"])); t += sc["hold_sec"]
            tl["scenes"].append({"id": sc["id"], "ch": ci, "start": round(sc_start, 3), "end": round(t, 3)})
            print(f"  {sc_start:7.2f}  {ch['id']:>12} / {sc['id']}", flush=True)
    tail = cfg.get("tail_sec", 1.0)
    parts.append(silence(tail)); t += tail
    tl["total"] = round(t, 3)

    raw_path = os.path.join(out_dir, "voiceover_raw.wav")
    sf.write(raw_path, np.concatenate(parts), SR)
    voice_chain = KOKORO_POLISH if kokoro_mode else ve.voice_chain(cfg.get("polish", "clean"))
    mp3 = os.path.join(out_dir, "voiceover.mp3")
    music = cfg.get("music")
    if music:
        voice_wav = os.path.join(out_dir, "voice_clean.wav")
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", raw_path, "-af", voice_chain, "-ar", "48000", voice_wav], check=True)
        mfile = music["file"] if os.path.isabs(music["file"]) else os.path.join(ROOT, music["file"])
        if not os.path.exists(mfile):
            mfile = os.path.join(vdir, music["file"])
        vol = music.get("volume_db", -26)
        if music.get("lufs") is not None:   # loudness target: the same level whatever the track's mastering (voice ends at -16 LUFS)
            vol = round(float(music["lufs"]) - track_lufs(mfile), 1)
        if music.get("duck") == "none":
            # STEADY bed (owner 2026-12-11: the music must not rise and fall with the narration). No sidechain ducking,
            # and no dynamic loudnorm on the mix (single-pass loudnorm lifts the music in every pause). The mix is
            # measured once and one fixed gain brings it to -16 LUFS; a peak limiter only catches peaks.
            mix_wav = os.path.join(out_dir, "mix_steady.wav")
            fc = (f"[0:a]aformat=sample_rates=48000:channel_layouts=stereo[v];"
                  f"[1:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={vol}dB[m];"
                  f"[v][m]amix=inputs=2:duration=first:normalize=0[out]")
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", voice_wav, "-stream_loop", "-1", "-i", mfile,
                            "-filter_complex", fc, "-map", "[out]", "-ar", "48000", mix_wav], check=True)
            gain = round(-16.0 - track_lufs(mix_wav), 2)
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", mix_wav, "-af",
                            f"volume={gain}dB,alimiter=limit=0.84:attack=5:release=80:level=disabled",
                            "-ar", "48000", "-b:a", "192k", mp3], check=True)
            os.remove(mix_wav)
        else:
            ratio, thr = {"light": (2.5, 0.05), "medium": (4, 0.03), "strong": (8, 0.02)}.get(music.get("duck", "strong"), (8, 0.02))
            fc = (f"[0:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=2[v1][v2];"
                  f"[1:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={vol}dB[m];"
                  f"[m][v1]sidechaincompress=threshold={thr}:ratio={ratio}:attack=40:release={int(music.get('release', 900))}[duck];"
                  f"[v2][duck]amix=inputs=2:duration=first:normalize=0,{MASTER}[out]")
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", voice_wav, "-stream_loop", "-1", "-i", mfile,
                            "-filter_complex", fc, "-map", "[out]", "-ar", "48000", "-b:a", "192k", mp3], check=True)
        os.remove(voice_wav)
    else:
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", raw_path, "-af", voice_chain, "-ar", "48000", "-b:a", "192k", mp3], check=True)
    os.remove(raw_path)

    json.dump(tl, open(os.path.join(out_dir, "timeline.json"), "w"), indent=1)
    with open(os.path.join(out_dir, "captions.srt"), "w") as f:
        for n, l in enumerate(tl["lines"], 1):
            f.write(f"{n}\n{srt_time(l['start'])} --> {srt_time(l['end'])}\n{l['say']}\n\n")
    if copy_to:
        os.makedirs(copy_to, exist_ok=True)
        for fn in ("voiceover.mp3", "timeline.json"):
            shutil.copy(os.path.join(out_dir, fn), os.path.join(copy_to, fn))
    for acc, say in sorted(lowest)[:5]:
        print(f"  CHECK BY EAR (Whisper heard only {acc:.0%}): {say}", flush=True)
    words = sum(len(l["say"].split()) for l in tl["lines"])
    speech = sum(l["end"] - l["start"] for l in tl["lines"])
    used = ", ".join(sorted({v["id"] for v in voices.values()})) or cfg.get("voice", "kokoro")
    print(f"TOTAL {t/60:.2f} min · {len(tl['lines'])} lines · {words} words · {words / max(1e-9, t/60):.0f} wpm overall, "
          f"{words / max(1e-9, speech/60):.0f} wpm while speaking · voice={used} · style={style} · "
          f"music={'yes' if music else 'no'} -> {out_dir}")


if __name__ == "__main__":
    args = sys.argv[1:]
    copy_to = args[args.index("--copy-to") + 1] if "--copy-to" in args else None
    main(args[0], copy_to, force="--force" in args)
