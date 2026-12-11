"""Render poster-style covers / thumbnails for a Short or Reel (1080×1920) from videos/<NN>/covers.json.

    python3 -I tools/scripts/render_covers.py videos/<NN_topic>

covers.json = a list of 3 cover specs (layouts "shock", "versus", "count"; fields in studio/src/engine/ShortCover.tsx).
Images in a spec are paths inside studio/public/ (e.g. "v12/cover/hype.jpg").
Writes upload/thumbnails/cover_a.jpg, cover_b.jpg, cover_c.jpg and check/covers_sheet.jpg (all three side by side).
"""
import json
import os
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
STUDIO = os.path.join(ROOT, "studio")


def main(video_dir, covers_path=None):
    vdir = os.path.abspath(video_dir)
    specs = json.load(open(covers_path or os.path.join(vdir, "covers.json"), encoding="utf-8"))
    out = os.path.join(vdir, "upload", "thumbnails"); os.makedirs(out, exist_ok=True)
    check = os.path.join(vdir, "check"); os.makedirs(check, exist_ok=True)
    tmp = tempfile.mkdtemp(prefix="covers")
    made = []
    for i, spec in enumerate(specs[:6]):
        letter = "abcdef"[i]
        props, png = os.path.join(tmp, f"{letter}.json"), os.path.join(tmp, f"{letter}.png")
        json.dump(spec, open(props, "w", encoding="utf-8"), ensure_ascii=False)
        for attempt in range(2):  # a browser that is slow to start right after a heavy render gets one more try
            r = subprocess.run(["npx", "remotion", "still", "src/index.ts", "short-cover", png, f"--props={props}", "--port=3418", "--timeout=120000"],
                               cwd=STUDIO, capture_output=True, text=True)
            if r.returncode == 0:
                break
            print(f"cover {letter}: attempt {attempt + 1} failed, retrying" if attempt == 0 else "", flush=True)
        if r.returncode != 0:
            sys.exit(f"cover {letter} failed:\n{r.stderr[-2000:]}")
        jpg = os.path.join(out, f"cover_{letter}.jpg")
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", png, "-q:v", "2", jpg], check=True)
        made.append(jpg)
        print("made", os.path.relpath(jpg, vdir), f"({spec.get('layout')}, {spec.get('palette', 'night')})")
    if made:
        ins = sum((["-i", m] for m in made), [])
        fc = "".join(f"[{k}]scale=540:-1[s{k}];" for k in range(len(made))) + "".join(f"[s{k}]" for k in range(len(made))) + f"hstack={len(made)}" if len(made) > 1 else "scale=540:-1"
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *ins, "-filter_complex", fc, os.path.join(check, "covers_sheet.jpg")], check=True)
        print("preview:", os.path.relpath(os.path.join(check, "covers_sheet.jpg"), vdir))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)  # optional 2nd arg: a resolved covers file (promo_props.py --covers)
