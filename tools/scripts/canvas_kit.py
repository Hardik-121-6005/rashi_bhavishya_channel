"""Shared helper for the "canvas-tour" videos (strategy/inherited_rules/08_new_video_formats.md).

One video folder can hold two cuts:
    script_long.json  ("audio_dir": "audio_long")  → output/<VID>_landscape_1920x1080.mp4  (YouTube, 5+ min)
    script_short.json ("audio_dir": "audio_short") → output/<VID>_portrait_1080x1920.mp4   (Reels / Shorts)

Voice:  TMPDIR=… tools/tts_venv/bin/python -I tools/scripts/make_voiceover_v2.py <script_cut.json> --copy-to studio/public/<VID>_<cut>
Then a video's make_canvas.py does:

    import canvas_kit as ck
    cut = ck.Cut(__file__, "long")            # or "short" (taken from argv: make_canvas.py long|short [stills|render|cover])
    ... build nodes / edges / shapes / steps with cut.step(...) ...
    cut.finish(props)                          # writes <cut>_props.json, then stills / render / cover as asked in argv

Times are frames (30 fps). A step's camera travel starts 2 frames after the previous scene ends and arrives 4 frames
after its own scene starts (at least 36 frames of travel), the same rhythm as the map yatras.
"""
import json, os, subprocess, sys

FPS = 30
TMP = os.environ.get("RENDER_TMP") or os.environ.get("TMPDIR_RENDER") or os.environ.get("TMPDIR") or "/Volumes/ExtremeSSD/HardikChitroda/.tmp_render"
os.makedirs(TMP, exist_ok=True)


def project_root(start):
    """The channel folder: the first parent that holds STANDARDS.md (works for videos/<slug>/ and deeper)."""
    d = os.path.abspath(start)
    while d != os.path.dirname(d):
        if os.path.exists(os.path.join(d, "STANDARDS.md")):
            return d
        d = os.path.dirname(d)
    raise SystemExit("STANDARDS.md not found above " + start)


def fr(s):
    return int(round(s * FPS))


def fake_timeline(script_path, sec_per_word=0.36):
    """A word-count estimate of timeline.json, used only to check layouts (stills) before the voice exists."""
    d = json.load(open(script_path, encoding="utf-8"))
    t = d.get("lead_in_sec", 0.3)
    gl, gs = d.get("gap_line", 0.26), d.get("gap_scene", 1.0)
    lines, scenes = [], []
    for ci, ch in enumerate(d["chapters"]):
        for si, sc in enumerate(ch["scenes"]):
            if lines:
                t += gs * sc.get("gap_before", 1.0)
            s0 = t
            for li, l in enumerate(sc["lines"]):
                say = l["say"]
                dur = len(say.replace("//", " ").split()) * sec_per_word + say.count("//") * 0.45
                lines.append({"ch": ci, "sc": sc["id"], "i": li, "start": round(t, 3), "end": round(t + dur, 3), "say": say})
                t += dur + gl + l.get("pause", 0.0)
            scenes.append({"id": sc["id"], "ch": ci, "start": round(s0, 3), "end": round(t - gl, 3)})
    return {"lines": lines, "scenes": scenes, "chapters": [], "total": round(t + d.get("tail_sec", 2.0), 3)}


class Cut:
    def __init__(self, file, cut=None):
        self.here = os.path.dirname(os.path.abspath(file))
        self.root = project_root(self.here)
        self.vid = os.path.basename(self.here)
        args = [a for a in sys.argv[1:]]
        self.cut = cut or next((a for a in args if a in ("long", "short")), "short")
        self.args = [a for a in args if a not in ("long", "short")]
        self.land = self.cut == "long"
        self.size = [1920, 1080] if self.land else [1080, 1920]
        self.pub = os.path.join(self.root, "studio", "public", f"{self.vid}_{self.cut}")
        tlp = os.path.join(self.pub, "timeline.json")
        self.fake = not os.path.exists(tlp)
        self.tl = fake_timeline(os.path.join(self.here, f"script_{self.cut}.json")) if self.fake else json.load(open(tlp, encoding="utf-8"))
        if self.fake:
            print(f"[canvas_kit] no voice yet: using an ESTIMATED timeline for {self.cut} (stills only, render is blocked)")
        self.scenes = {s["id"]: s for s in self.tl["scenes"]}
        self.order = [s["id"] for s in self.tl["scenes"]]
        self.total = fr(self.tl["total"])
        self._prev_end = None
        self.steps = []

    # ---- timeline ----
    def sc(self, sid):
        return self.scenes[sid]

    def lines(self, sid):
        return [l for l in self.tl["lines"] if l["sc"] == sid]

    def line_f(self, sid, k, at="start"):
        ls = self.lines(sid)
        return fr(ls[min(k, len(ls) - 1)][at])

    def start(self, sid):
        return fr(self.scenes[sid]["start"])

    def end(self, sid):
        return fr(self.scenes[sid]["end"])

    # ---- steps ----
    def step(self, sid, x, y, z, rot=0, travel=36, **kw):
        """Camera step for scene `sid`. kw: banner, card, focus, n. Returns the step dict (appended)."""
        sc = self.scenes[sid]
        if not self.steps:
            ta = a = 0
        else:
            ta, a = fr(self._prev_end) + 2, fr(sc["start"]) + 4
            if a - ta < travel:
                ta = a - travel
        st = dict(id=sid, ta=ta, a=a, x=x, y=y, z=z, rot=rot, **kw)
        self.steps.append(st)
        self._prev_end = sc["end"]
        return st

    def substep(self, id, a, x, y, z, rot=0, travel=30, **kw):
        """An extra camera move inside the current scene, arriving at frame `a` (e.g. a line start)."""
        st = dict(id=id, ta=a - travel, a=a, x=x, y=y, z=z, rot=rot, **kw)
        self.steps.append(st)
        return st

    def stamps(self, sid, words, a):
        """One stamp per word, on the 2nd, 3rd… line of the scene (never before a+40)."""
        ls = self.lines(sid)
        out = []
        for k, t in enumerate(words):
            li = ls[min(k + 1, len(ls) - 1)]
            f0 = fr(li["start"]) + (0 if k + 1 < len(ls) else 40 * k)
            out.append({"t": t, "f": max(f0, a + 40)})
        return out

    # ---- output ----
    def out_name(self):
        return f"{self.vid}_landscape_1920x1080.mp4" if self.land else f"{self.vid}_portrait_1080x1920.mp4"

    def finish(self, props, cover_marks=None):
        self.steps.sort(key=lambda s: s["a"])
        props = dict(props, size=self.size, total=self.total, steps=self.steps, audio=f"{self.vid}_{self.cut}/voiceover.mp3")
        path = os.path.join(self.here, f"{self.cut}_props.json")
        json.dump(props, open(path, "w"), ensure_ascii=False)
        print(f"{self.cut}: {len(self.steps)} steps · {self.total} frames ({self.total / FPS:.1f} s) → {path}")
        studio = os.path.join(self.root, "studio")
        env = dict(os.environ, TMPDIR=TMP)
        if "stills" in self.args:
            chk = os.path.join(self.here, "check", self.cut)
            os.makedirs(chk, exist_ok=True)
            extra = [m for m in self.args if "=" in m]
            marks = extra or [f"{i:02d}_{s['id']}={self._hold_t(i, 0.8) / FPS:.2f}" for i, s in enumerate(self.steps)]
            subprocess.run(["node", "scripts/frames.mjs", "canvas-tour", path, chk, "0.5", *marks], cwd=studio, env=env, check=False)
        if self.fake and ("render" in self.args or "cover" in self.args):
            sys.exit("render/cover need the real voice timeline: run make_voiceover_v2.py first")
        if "render" in self.args:
            out = os.path.join(self.here, "output", self.out_name())
            os.makedirs(os.path.dirname(out), exist_ok=True)
            subprocess.run(["node", "scripts/render_video.mjs", "canvas-tour", path, out], cwd=studio, env=env, check=True)
            print("video →", out)
        if "cover" in self.args:
            cp = dict(props, hideBanner=True, hideProgress=True)
            cp.pop("audio", None)
            cpath = os.path.join(self.here, f"{self.cut}_cover_props.json")
            json.dump(cp, open(cpath, "w"), ensure_ascii=False)
            marks = cover_marks or [f"end={(self.total - 12) / FPS:.2f}"]
            subprocess.run(["node", "scripts/frames.mjs", "canvas-tour", cpath, os.path.join(self.pub, "cover"), "1", *marks], cwd=studio, env=env, check=False)
        return props

    def _hold_t(self, i, k):
        s = self.steps[i]
        end = self.steps[i + 1]["ta"] if i + 1 < len(self.steps) else self.total
        return int(s["a"] + k * (end - s["a"]))
