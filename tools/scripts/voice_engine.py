"""Shared OmniVoice engine: the exact sound the owner approved on 2026-12-02 (voice_lab samples), for every video.

Used by make_voiceover_v2.py (all videos, chat or app) and make_voice_previews.py (the previews the app plays), so a
preview and a real video are made by the same code.

What it does to every line (all measured, see tools/scripts/voice_lab/ for the experiments):
  * voice from voice_samples/voices.json (voice_id) -> OmniVoice zero-shot clone of that reference clip;
  * speed passed to OmniVoice (base speed x mood factor in the expressive style);
  * pad_duration=0 (OmniVoice adds 0.1 s per side otherwise);
  * Whisper checks the words; up to 3 takes, the clearest one is kept;
  * preclean (RNNoise + soft gate) BEFORE measuring pauses, then tighten(): edges 60 ms, long pauses inside a line
    shortened (the clone leaves 0.6-2.5 s of room noise/breath otherwise);
  * VOICE_CHAIN on the whole voice track: soxr, RNNoise, gate, de-ess, light compression, loudness, band-limit.
"""
import os, re, json, time, difflib, hashlib, subprocess, warnings
import numpy as np

warnings.filterwarnings("ignore")
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SR = 24000
CATALOG_PATH = os.path.join(ROOT, "voice_samples", "voices.json")
RNN = os.path.join(ROOT, "tools", "models", "rnnoise", "bd.rnnn")
ENGINE_VERSION = "v3"          # part of the cache key: bump when generation settings change

EDGE = 0.06                    # silence kept at the start/end of each line
PAUSE_DB = 22                  # pause = 22 dB below the line's loud part
NORMAL_INNER = 0.30            # longest pause allowed inside a line (normal style)

# expressive style: speed factor, pause after the line, longest pause inside it, keep "..." pauses, guidance
MOODS = {
    "narrate":  dict(speed=1.00, gap=0.32, inner=0.30, dots=False),
    "warm":     dict(speed=0.96, gap=0.40, inner=0.32, dots=False),
    "soft":     dict(speed=0.93, gap=0.45, inner=0.45, dots=True),
    "suspense": dict(speed=0.92, gap=0.55, inner=0.55, dots=True),
    "dramatic": dict(speed=1.06, gap=0.38, inner=0.25, dots=False),
    "surprise": dict(speed=1.04, gap=0.35, inner=0.40, dots=False),
    "humor":    dict(speed=1.02, gap=0.45, inner=0.30, dots=False),
    "tense":    dict(speed=1.08, gap=0.25, inner=0.22, dots=False),
    "heroic":   dict(speed=1.06, gap=0.50, inner=0.25, dots=False),
    "reflect":  dict(speed=0.93, gap=0.50, inner=0.50, dots=True),
    "cta":      dict(speed=1.02, gap=0.30, inner=0.28, dots=False),
    "recite":   dict(speed=0.84, gap=0.60, inner=0.45, dots=True),    # Sanskrit shloka: slow, clear, a breath after
}
GUIDANCE = {"normal": 2.0, "expressive": 3.0, "katha": 3.0}
MOOD_STYLES = {"expressive", "katha"}   # styles where every line has a "mood"

# katha (Indian storyteller, measured on the owner's reference reel 2026-12-03): ≈ 200 Hindi words/min while speaking,
# near-continuous flow (pauses ≈ 0.3 s), wide expressive pitch. The katha voices clone at ≈ 225 wpm at speed 1.0, so the
# style slows them to ≈ 0.9 (≈ 200 wpm) and keeps the gaps tighter than expressive.
KATHA = dict(speed=0.9, gap=0.72, inner=0.85)


def mood(style, name):
    """Speed factor / gap / inner pause for one line in this style (normal: neutral)."""
    m = dict(MOODS.get(name, MOODS["narrate"]))
    if style == "katha" and name != "recite":
        m["speed"] *= KATHA["speed"]
        m["gap"] = round(m["gap"] * KATHA["gap"], 3)
        m["inner"] = round(min(0.4, m["inner"] * KATHA["inner"]), 3)
    if style not in MOOD_STYLES:
        m.update(speed=1.0, gap=None, inner=NORMAL_INNER, dots=False)
    return m

# Noise gate: soft + fast. The old gate (threshold 0.012, range 0.06, attack 20 ms) cut quiet word onsets after silence:
# Whisper heard "तीसरा" as "वीसरा", "छठा" as "अठा", "चैटजीपीटी" as "याट जीपीटी". Checked by ear-test 2026-12-07.
GATE = "agate=threshold=0.004:ratio=2:range=0.25:attack=2:release=150"
PRECLEAN = (f"aresample=48000:resampler=soxr:precision=28,highpass=f=80,arnndn=m={RNN}:mix=0.8,"
            f"{GATE},aresample={SR}:resampler=soxr:precision=28")
_CORE = (f"aresample=48000:resampler=soxr:precision=28,highpass=f=80,lowpass=f=11000,arnndn=m={RNN}:mix=0.8,"
         f"{GATE},"
         f"deesser=i=0.2,acompressor=threshold=-16dB:ratio=1.8:attack=15:release=200:makeup=1")
_FLAVOR = {"clean": "", "none": "", "warm": ",equalizer=f=170:t=q:w=1:g=2,equalizer=f=3200:t=q:w=1.2:g=1",
           "room": ",equalizer=f=170:t=q:w=1:g=2,aecho=0.8:0.88:24|41:0.08|0.05"}
_END = ",loudnorm=I=-16:TP=-1.5:LRA=11,aresample=24000:resampler=soxr:precision=28,aresample=48000:resampler=soxr:precision=28"


def voice_chain(polish="clean"):
    """The approved clean voice chain (+ optional flavor). Ends at -16 LUFS, 48 kHz."""
    return _CORE + _FLAVOR.get(polish, "") + _END


# ---------------------------------------------------------------- catalog
def catalog():
    return json.load(open(CATALOG_PATH))


def resolve_voice(voice_id=None, ref_audio=None, ref_text=None):
    """voice_id from the catalog, or a raw ref_audio (older scripts). Returns dict(id, ref_audio(abs), ref_text, langs)."""
    if voice_id:
        cat = {v["id"]: v for v in catalog()["voices"]}
        if voice_id not in cat:
            raise SystemExit(f"voice_id '{voice_id}' is not in voice_samples/voices.json. Known: {', '.join(cat)}")
        v = dict(cat[voice_id])
    elif ref_audio:
        absref = os.path.realpath(ref_audio if os.path.isabs(ref_audio) else os.path.join(ROOT, ref_audio))
        for c in catalog()["voices"]:      # an older script pointing at an approved clip = that approved voice
            if os.path.realpath(os.path.join(ROOT, c["ref_audio"])) == absref:
                return resolve_voice(c["id"])
        v = dict(id="custom", ref_audio=ref_audio, ref_text=ref_text, langs=["en", "hi"])
    else:
        return resolve_voice(catalog()["defaults"]["en"])
    path = v["ref_audio"] if os.path.isabs(v["ref_audio"]) else os.path.join(ROOT, v["ref_audio"])
    if not os.path.exists(path):
        raise SystemExit(f"voice '{v['id']}': reference clip missing: {path}")
    v["ref_audio"] = path
    if not v.get("ref_text"):
        txt = os.path.splitext(path)[0] + ".txt"
        v["ref_text"] = open(txt).read().strip() if os.path.exists(txt) else None
    return v


def omni_lang(lang):
    return (lang or "en").split("-")[0]


# ---------------------------------------------------------------- text + audio helpers
def prep_text(text, style="normal", mood="narrate"):
    text = re.sub(r"\s*\[[^\]]*\]", "", text)     # non-verbal tags: too faint in cloned voices, removed by the clean-up
    keep_dots = style in MOOD_STYLES and MOODS.get(mood, MOODS["narrate"])["dots"]
    if not keep_dots:
        text = re.sub(r"\s*(\.\.\.|…)\s*", ", ", text)
    return re.sub(r"\s+", " ", text).strip()


def words(s):
    s = re.sub(r"\[[^\]]*\]", "", s.lower())
    s = re.sub(r"[^\w\sऀ-ॿ]", " ", s)
    return s.replace("़", "").replace("ँ", "ं").split()


# Hindi has several correct spellings of one spoken word (बिल्कुल/बिलकुल, उंगली/ऊँगली, गाँव/गांव, रोज़/रोज).
# Whisper picks one; fold them so a spelling difference is not counted as a missed word.
_HI_FOLD = str.maketrans({"ी": "ि", "ू": "ु", "ई": "इ", "ऊ": "उ", "ॉ": "ो", "ं": "", "्": "", "य": "", "़": "", "ँ": ""})


def _fold(w):
    return w.translate(_HI_FOLD) if re.search(r"[ऀ-ॿ]", w) else w


def accuracy(ref, hyp):
    r, h = [_fold(w) for w in words(ref)], [_fold(w) for w in words(hyp)]
    sm = difflib.SequenceMatcher(None, r, h)
    hit = sum(b.size for b in sm.get_matching_blocks())
    for op, i1, i2, j1, j2 in sm.get_opcodes():      # near-identical words (साइकिल ~ साइकल) count as heard
        if op == "replace":
            hit += sum(1 for a, b in zip(r[i1:i2], h[j1:j2]) if difflib.SequenceMatcher(None, a, b).ratio() >= 0.75)
    return 2.0 * hit / max(1, len(r) + len(h))


def preclean(a):
    p = subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "pipe:0",
                        "-af", PRECLEAN, "-f", "f32le", "-ac", "1", "pipe:1"], input=a.astype(np.float32).tobytes(),
                       capture_output=True, check=True)
    return np.frombuffer(p.stdout, dtype=np.float32).copy()


def tighten(a, inner=NORMAL_INNER):
    """preclean, trim edges to EDGE, shorten pauses inside the line longer than inner+0.06 s to `inner`."""
    a = preclean(a)
    fr = int(SR * 0.02)
    n = len(a) // fr
    if n < 5:
        return a
    e = 20 * np.log10(np.sqrt((a[: n * fr].reshape(n, fr) ** 2).mean(1)) + 1e-9)
    loud = e > np.percentile(e, 90) - PAUSE_DB
    idx = np.where(loud)[0]
    if len(idx) == 0:
        return a
    start, end = max(0, idx[0] * fr - int(SR * EDGE)), min(len(a), (idx[-1] + 1) * fr + int(SR * EDGE))
    keep, max_run = int(round(inner / 0.02)), inner + 0.06
    out, i = [a[start: idx[0] * fr]], idx[0]
    while i <= idx[-1]:
        if loud[i]:
            out.append(a[i * fr:(i + 1) * fr]); i += 1; continue
        j = i
        while j <= idx[-1] and not loud[j]:
            j += 1
        if (j - i) * 0.02 > max_run:      # keep the start and end of the pause, drop the middle
            h = keep // 2
            out.append(a[i * fr:(i + h) * fr]); out.append(a[(j - (keep - h)) * fr: j * fr])
        else:
            out.append(a[i * fr: j * fr])
        i = j
    out.append(a[(idx[-1] + 1) * fr: end])
    return np.concatenate(out).astype(np.float32)


# ---------------------------------------------------------------- generation
class OmniEngine:
    """Lazy OmniVoice + Whisper. Fails loudly: a video never silently switches to another voice."""

    def __init__(self, verify=True):
        self.verify, self.m, self.prompts = verify, None, {}

    def _load(self):
        if self.m is not None:
            return
        hf = os.path.join(ROOT, "tools", "models", "hf_cache")
        os.environ["HF_HOME"] = hf
        os.environ["HF_HUB_CACHE"] = os.path.join(hf, "hub")
        os.environ.setdefault("HF_HUB_OFFLINE", "1")
        import torch
        from omnivoice import OmniVoice
        if torch.backends.mps.is_available():
            dev, dt = "mps", torch.float16
        elif torch.cuda.is_available():
            dev, dt = "cuda:0", torch.float16
        else:
            dev, dt = "cpu", torch.float32
        self.m = OmniVoice.from_pretrained("k2-fsa/OmniVoice", device_map=dev, dtype=dt, load_asr=self.verify)

    def prompt(self, voice):
        self._load()
        key = voice["ref_audio"]
        if key not in self.prompts:
            self.prompts[key] = self.m.create_voice_clone_prompt(ref_audio=voice["ref_audio"], ref_text=voice.get("ref_text"))
        return self.prompts[key]

    def hear(self, a, lang):
        return self.m._asr_pipe({"array": a, "sampling_rate": SR},
                                generate_kwargs={"language": omni_lang(lang), "task": "transcribe"})["text"].strip()

    def line(self, text, voice, lang, speed=1.0, guidance=2.0, takes=3, min_acc=0.9, log=print):
        """One line -> (audio float32 @24 kHz, accuracy). Retries until Whisper hears >= min_acc of the words."""
        vc = self.prompt(voice)
        best = None
        for k in range(takes):
            t = time.time()
            a = self.m.generate(text=text, language=omni_lang(lang), voice_clone_prompt=vc, speed=speed,
                                guidance_scale=guidance, pad_duration=0.0, fade_duration=0.02)[0]
            a = np.asarray(a, dtype=np.float32).squeeze()
            acc = accuracy(text, self.hear(a, lang)) if self.verify else 1.0
            log(f"      take{k} {time.time() - t:3.0f}s words heard {acc:.0%}")
            if best is None or acc > best[1]:
                best = (a, acc)
            if acc >= min_acc:
                break
        return best


def cache_key(voice, lang, speed, guidance, text):
    return hashlib.sha1(f"{ENGINE_VERSION}|{voice['ref_audio']}|{omni_lang(lang)}|{speed}|{guidance}|{text}".encode()).hexdigest()[:16]


_SHARED = {}


def shared_engine(verify=True):
    """One loaded model per process (previews make 30 mini voiceovers in one run)."""
    if verify not in _SHARED:
        _SHARED[verify] = OmniEngine(verify=verify)
    return _SHARED[verify]
