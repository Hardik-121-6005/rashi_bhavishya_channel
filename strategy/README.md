# Strategy: read in this order

| # | File | What it holds |
|---|---|---|
| 1 | `../STANDARDS.md` | The rulebook (summary of everything below that a video must follow) |
| 2 | `05_fixed_video_style.md` | **The fixed style every video follows** (made by `tools/scripts/yantra_template.py`): folders, scene by scene, brief fields, thumbnail, content.txt. Wins over 03 |
| 2b | `03_channel_style.md` | The "yantra" look: dial, colours, fonts, pieces, sound, formats D/S/F/W/A/K, covers |
| 3 | `gochar_results_BS104_PD26.md` | Verbatim Brihat Samhita 104 + Phaladeepika 26 results per planet per house: the only allowed results |
| 4 | `month_01_2026-12-12_to_2027-01-14/` | Current month: `daily_plan.md` (date-wise, 5+ a day), `ideas.md` (187 ideas), `build.py` (re-generates both) |
| 5 | `04_separation_and_automation.md` | Audit of the sample, plan to automate (gates, state machine, server, API limits, phases) |
| 6 | `02_next_7_weeks.md` | Verified event calendar 11 Dec 2026 → 7 Feb 2027 (two sources each) |
| 7 | `01_ideas.md` | First 120-idea list, including long-range backlog (X10 = the golden sample) |
| 8 | `00_reference_analysis.md` | Study of @rashidecoded (the reference account) and the format decisions |
| – | `transits_2026-12_to_2027.txt`, `near_term_sky.txt` | Raw ephemeris output used by the plans |
| – | `inherited_rules/` | Kathagyan script/voice, upload-text and canvas docs the sample was made with |

**New month:** copy `month_01_…/` to `month_02_<start>_to_<end>/`, change the dates, series and festivals in `build.py`, run it with `tools/astro_venv/bin/python -I`, then check every "(check)" item on Drik Panchang by hand.
