# Golden sample: वृषभ राशि, साढ़ेसाती की तारीख़ (3 जून 2027)

Short, 1080×1920, 96 s. Made 2026-12-11. Publish window: May 2027 (backlog X10 in `strategy/01_ideas.md`).

## Files, in the order they were made

| Step | File | Made by |
|---|---|---|
| 1 Facts | `fact_check.md` | Swiss Ephemeris (`tools/scripts/rashi_saturn_ingress.py`, `rashi_transits.py`) + Drik Panchang; houses from `rashi_house.py`; quotes from `strategy/gochar_results_BS104_PD26.md` |
| 2 Script | `build_script.py` → `script_short.json` | `python3 -I build_script.py` (7 scenes, R9 pacing) |
| 3 Voice | `audio_short/` (voiceover.mp3, timeline.json, captions.srt) | `./make_video.sh videos/2027-06-03_vrishabh_sadesati short voice` (lint runs first) |
| 4 Canvas | `make_canvas.py` → `short_props.json`, `check/short/*.png` | `… short stills`; then look at every still |
| 5 Video | `output/2027-06-03_vrishabh_sadesati_portrait_1080x1920.mp4` | `… short render` |
| 6 Covers | `covers_short.json` → `upload/short/thumbnails/cover_a|b|c.jpg`, `check/short/covers_sheet.jpg` | `… short covers` |
| 7 Upload text | `youtube_kit_short.json` → `upload/short/` (title, description, tags, instagram_caption, subtitles_hi.srt) | `… short kit` |

## Out of date: fix when re-made (STANDARDS.md §10)

1. Kathagyan branding: cover kickers, Subscribe line, `@kathagyan.official`, tag, `#Kathagyan`, script `series/idea` fields.
2. Old look (theme `jyotish`, covers `poster`/`patra`): re-make in the yantra look with the dial.
3. Add the spoken line "जन्म-कुंडली देखकर ही पक्का कहा जा सकता है".
4. FAQ citation "फलदीपिका 26.1" → "बृहत्संहिता 104.4".
5. Shorten to 45–75 s.

Do **not** upload this version: it carries the Kathagyan name.
