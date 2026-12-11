"""Clean full-size stills (no captions) of every scene, for poster covers (layout "poster" in covers.json).

    python3 -I tools/scripts/cover_stills.py videos/<video> [secBeforeSceneEnd=0.6]

Writes studio/public/<VID>/cover/NN_<scene>.png (1080 wide) → use "image": "<VID>/cover/NN_<scene>.png" in covers.json.
"""
import json, os, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def main(vdir, before="0.6"):
    vdir = os.path.abspath(vdir)
    vid = os.path.basename(vdir)
    props = json.load(open(os.path.join(vdir, "render_props.json"), encoding="utf-8"))
    props["script"]["captions"] = {"style": "none"}
    tmp = os.path.join(tempfile.mkdtemp(prefix="cover"), "props.json")
    json.dump(props, open(tmp, "w", encoding="utf-8"), ensure_ascii=False)
    out = os.path.join(ROOT, "studio", "public", vid, "cover")
    subprocess.run(["node", "scripts/stills.mjs", "explainer", os.path.join(vdir, "audio", "timeline.json"), out, str(before), "1", tmp],
                   cwd=os.path.join(ROOT, "studio"), check=True, stdin=subprocess.DEVNULL)
    print(f"stills → studio/public/{vid}/cover/ (use \"image\": \"{vid}/cover/<file>\")")


if __name__ == "__main__":
    main(*sys.argv[1:3])
