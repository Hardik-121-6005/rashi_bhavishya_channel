# S2 · Script (chat): facts, both scripts, post time, look check

**Goal:** a brief that builds clean and looks right, so the automatic half never stops. Folder: `work/<publish-date>_<slug>/`
(no idea numbers in the name).

| # | Sub-stage | Do | Read |
|---|---|---|---|
| 2a | **Facts** (blocking) | Sky scripts + Drik Panchang (two sources per date); houses **only** with `tools/scripts/rashi_house.py`; results and verse numbers **only** from the gochar file, the verse must cover that house (`VERSE_HOUSE`). Write `fact_check.md` from `templates/fact_check_S.example.md`: every spoken and on-screen claim and every FAQ answer | STANDARDS §2, `strategy/gochar_results_BS104_PD26.md` |
| 2b | **Narration script** | `brief.json → lines` per scene (`[text, mood, pause]`): S = intro · chaal · ghar · (mod) · shastra · kadam; T = intro · chaal · r1 · r2 · r3 (3 lines each). Do not write the closing lines (the template adds them) | STANDARDS §3, `strategy/inherited_rules/06_script_and_voice_rules.md` |
| 2c | **Video script** | The on-screen parts of `brief.json`: `intro_sub`, `timeline` / `move_line`, `mod_title`, `quotes`, `steps`, `thumb`, and the `upload` block (5 titles, description with FAQ, hashtags, tags, Instagram caption with exactly 5 hashtags, AI line). Copy `templates/brief_S.example.json` or `brief_T.example.json` and change every value | STANDARDS §4, §5, §7; `strategy/05_fixed_video_style.md` §4–§6, §8 |
| 2d | **Slot** | `publish_at` (date + time) from the slot pools (`ig_tool.py → CATEGORY_SLOTS_IST`, never after 21:00, no clash with the queue or another brief), then `python3 -I tools/scripts/plan_times.py` (the plan row gets that time and day) | STANDARDS §8.4, `../S0_channel_setup/STAGE.md` |
| 2e | **Build + look** | `./make_video.sh work/<…> build`, `lint`, `stills`; open every still (`work/<…>/check/short/*.png`) | STANDARDS §6 checks 1, 3, 5 |
| 2f | **Check** | [qc_script.md](qc_script.md); fail → 2a–2e (max 3) | |

## End of stage
Commit `work/<…>/brief.json` + `fact_check.md` (+ the plan) with the owner's identity, **no co-author line**, and push
(the owner asked for this workflow to push briefs). The push starts `generate_videos.yml` (≤ 5 briefs per run; the run
starts the next batch itself).
`✅ S2 Script done · <slug> · <date time> · <S|T>. Pushed: generation runs S3–S6 automatically.`
