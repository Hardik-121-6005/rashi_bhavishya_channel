# राशि-भविष्य · workflow (start here)

The order of work for every video. **`STANDARDS.md` stays the rulebook**: this folder adds the stages, sub-stages, checks
and loops around it and changes no rule. Files stay where they are (the GitHub generate run reads them there).
Master: `creator-admin-panel/workflow/MASTER_WORKFLOW.md`; `workflow.json` = this list as data for the admin board.

**Two halves.** S1–S2 happen **in the AI chat** (Claude Code, Antigravity, Cursor …): topic, facts, the narration script,
the video script (on-screen parts), the post date + time, and the look check. Pushing the brief starts the **automatic**
half: the GitHub run `generate_videos.yml` makes voice → video → package → Drive → schedule (S3–S6), and
`publish_ig.yml` posts (S7).

| Stage | Where | Folder | What it makes | Ends with |
|---|---|---|---|---|
| **S0 Channel setup** (once) | — | [S0_channel_setup/](S0_channel_setup/STAGE.md) | rulebook, fixed style, month plan, slot pools | — |
| **S1 Topic** | chat | [S1_topic/](S1_topic/STAGE.md) | the sky event, rashi(s), format **S** or **T** from the month plan | item picked |
| **S2 Script** | chat | [S2_script/](S2_script/STAGE.md) | `fact_check.md` · narration (`lines`) · video script (on-screen fields, upload) · `publish_at` · build + lint + stills | pushed (⏳ Pending in the plan) |
| **S3 Voice** | auto | [S3_voice/](S3_voice/STAGE.md) | `voice` (v2, fixed by the template) + voice word check | — |
| **S4 Video** | auto | [S4_video/](S4_video/STAGE.md) | `render`, `thumb` | — |
| **S5 Package** | auto | [S5_package/](S5_package/STAGE.md) | `kit`, `finish` → `videos/<date>_<slug>/` (checks 7–10) | — |
| **S6 Schedule** | auto | [S6_schedule/](S6_schedule/STAGE.md) | Drive, Instagram queue at `publish_at`, plan time + status | 📅 Scheduled |
| **S7 Publish** | auto | [S7_publish/](S7_publish/STAGE.md) | posted at the time (never twice); stats → next month's plan | 🚀 Posted |

Every chat stage runs the same loop: **facts first → do the work → check → (fail: fix and repeat, max 3) → ask to continue.**
The automatic stages stop with `STOP: <reason>` in the run log; the fix is made in the chat (S2) and pushed again.

## Loop-backs
- `build` stops (house, verse not for that house, ephemeris, forbidden word) → **S2 › 2a facts** or **2b narration**.
- A still or the thumbnail looks wrong → **S2 › 2c video script** (never edit the template's look).
- The generate run stops at any step → read the `STOP:` line (`gh run view`), fix in **S2**, push again (STANDARDS §8.7).
- A post time clashes or moves → **S2 › 2d slot** (`publish_at`, then `plan_times.py`).
- After posting: Insights → the next month's `ideas.md` / `daily_plan.md` (S0 › month plan) and the reference study.

## Rules that hold in every stage
- **STANDARDS.md wins** over anything here. Facts: §2 (Swiss Ephemeris + Drik Panchang, houses only from `rashi_house.py`,
  results only from BS 104 + PD 26). Fixed look: §4 (`yantra_template.py`). Never write "Kathagyan". Hindi only.
- **Format S** (one rashi) or **T** (trio: the 3 rashis of one element, 4 videos cover all 12; owner 2026-12-19). Any other
  format: stop and ask the owner.
- **The post date + time are final at S2** (`brief.json → publish_at` from the slot pools, then `plan_times.py`).
- **Voice:** fixed by this channel's standard (`make_voiceover_v2.py` inside the template); not the v2/v4 choice of the other channels.
- Git: the owner's identity, **no AI co-author line**; commit only when the owner asks (pushing a brief starts the run).

## How an AI agent works through this
Every reply while making a video follows [RESPONSE_FORMAT.md](RESPONSE_FORMAT.md) (the same in every tool and channel).
1. "Make the next videos" = the next ⏳ / unmade rows of `strategy/month_01_2026-12-12_to_2027-01-14/daily_plan.md` (the owner may name items or a day).
2. Do S1 and S2 per video in the chat; push the briefs (up to 5 per run are generated in parallel).
3. Report the automatic stages from the run: `▶ <slug> · S3–S6 auto · ⏳ run <id>`, then `✅ S6 Schedule done · <slug> · IG <date time>`.
4. A `STOP:` you cannot fix in S2: `⛔ Stuck · <slug> · S<n> › <step> · <the STOP reason> · Need: <what>`.

## Owner approval: none before publishing (owner, 2026-12-19)

The generate run's checks are the gate: a video that passes is scheduled at its `publish_at` and posted by the
publish run. Only a video the owner asks to check waits: set its date + time in `plan/daily_plan.md` from research
(`plan_times.py` / its brief's `publish_at`) and hold it until the owner says go. STANDARDS.md §8.8 says the same.
