# राशि-भविष्य channel: production folder

Everything this channel needs, in one folder, separate from Kathagyan (`video_generate_strategy`).
Nothing here reads files from the Kathagyan repo, so changes there can't break this channel.

**Rules first:** [STANDARDS.md](STANDARDS.md). Any AI tool or person reads it before making a video.
`AGENTS.md`, `CLAUDE.md` and `GEMINI.md` link to it.

## Folder map

| Path | What |
|---|---|
| `STANDARDS.md` | The rulebook: facts, script, voice, look, covers, upload text, checks, recipe |
| `make_video.sh` | One command per video: `./make_video.sh work/<date>_<slug> all` |
| `videos/<date>_<slug>/` | **Finished videos only: exactly 3 files**: `video.mp4`, `thumbnail.jpg`, `content.txt` (title, description, hashtags, keywords, Instagram caption) |
| `work/<date>_<slug>/` | Build folder per video: `brief.json` + `fact_check.md` (hand-written) and everything the steps make |
| `templates/` | `brief_S.example.json`, `fact_check_S.example.md`: copy these to start a video |
| `videos/2027-06-03_vrishabh_sadesati/` | **Reference video** (वृषभ साढ़ेसाती, 96 s): video.mp4, thumbnail.jpg, content.txt. Kathagyan name removed; still the old look |
| `reference/2027-06-03_vrishabh_sadesati/` | Its source files (fact check, script, voice, old canvas). Read only; never copy its look |
| `config/channel.json` | Channel name, handles, voice, music, fixed lines. The name is still `null` until the owner picks it |
| `strategy/` | All plans and research. Start with [strategy/README.md](strategy/README.md) |
| `strategy/gochar_results_BS104_PD26.md` | The **only** allowed source of planet-in-house results (verbatim quotes) |
| `strategy/month_01_…/` | Month 1 plan (12 Dec 2026 – 14 Jan 2027): `ideas.md`, `daily_plan.md` (5+ a day), `build.py` |
| `strategy/05_fixed_video_style.md` | **The fixed style**: what every video looks like, scene by scene; the brief fields; thumbnail; content.txt |
| `strategy/inherited_rules/` | Kathagyan rule docs that the first sample followed (script/voice, upload text, canvas format) |
| `brand/` | Channel icons A/B/C (`make_icons.py`, `preview.png`) |
| `style/` | The "yantra" look: style frames (`sheet.jpg`) and their props |
| `tools/scripts/yantra_template.py` | **The one template.** brief.json → script, canvas, thumbnail, kit, final folder. The look lives here, not in the video folders |
| `tools/scripts/` | Sky (`rashi_*.py`, `rashi_sky.py` for the dial coins), canvas (`canvas_kit.py`), voice (`voice_engine.py`, `make_voiceover_v2.py`), lint, covers, kit |
| `tools/queue/` | Job queue (`job_runner.py`, `ram_guard.sh`): one heavy job at a time |
| `voice_samples/` | The one approved voice, `hi_katha_normal` (an original designed voice, not a clone) |
| `music/generated/` | Background music (`desi_tanpura_yaman.mp3` is the default) |
| `studio/` | Remotion renderer. Registers only `canvas-tour`, `short-cover` and `yt-cover` |
| `runs/` | Empty: for automation logs and per-run manifests (see `strategy/04_separation_and_automation.md`) |

## Make a video (short version; full recipe in STANDARDS.md §8)

```bash
cd /Volumes/ExtremeSSD/HardikChitroda/social-media-manage/rashi_bhavishya_channel
W=work/2026-12-13_mesh_shani_margi            # <publish date>_<slug>
mkdir -p $W
cp templates/brief_S.example.json $W/brief.json            # change every value
cp templates/fact_check_S.example.md $W/fact_check.md      # one row per claim
./make_video.sh $W build && ./make_video.sh $W lint && ./make_video.sh $W stills   # look at the stills
./make_video.sh $W all                        # voice → render → thumbnail → kit → finish
# result: videos/2026-12-13_mesh_shani_margi/ = video.mp4 + thumbnail.jpg + content.txt
./make_video.sh $W clean                      # after the owner approves: drop build files, keep brief + fact check
```

Time per short on this Mac: voice 10–26 min, render 4–5 min.

## Setup on a new machine or server

The big folders are not meant for git (`.gitignore`); rebuild them:

```bash
# sky tools
python3 -m venv tools/astro_venv && tools/astro_venv/bin/pip install -r tools/astro_requirements.txt
# voice (needs a strong GPU: Apple Silicon or NVIDIA)
python3 -m venv tools/tts_venv && tools/tts_venv/bin/pip install -r tools/tts_requirements.txt
#   models: copy tools/models/ (hf_cache with the OmniVoice + Whisper weights, rnnoise) from this Mac
# renderer
cd studio && npm ci
# also needed: ffmpeg, Google Chrome (path in studio/scripts/*.mjs), Python 3.14
```

On the owner's Mac, `tools/*_venv`, `tools/models` and `studio/node_modules` are already present. They were cloned from the Kathagyan repo with APFS copy-on-write, so they use almost no extra disk.

## Status (2026-12-11)

- **Fixed style done for format S:** `yantra_template.py` + `strategy/05_fixed_video_style.md`. Tested on the example brief (stills, thumbnail, kit, finish gates, clean). No real video has gone through voice + render with it yet.
- **Not templated yet:** formats D, A, F, W, K. Do not make them until each has its template.
- **Owner decisions still open:** channel name + handles, icon (A recommended), server (this Mac / Mac mini / cloud GPU).
- The originals stay in the Kathagyan repo (`strategy/rashi_bhavishya/`, `videos/RashiBhavishya/`) until the owner says they can be removed.
