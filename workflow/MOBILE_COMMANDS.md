# Mobile Trigger Commands (`rashi_bhavishya_channel`)

Short commands the owner can type from **Antigravity Mobile** (or any AI chat) with zero extra prompt text.
**Rule:** Never run voice (`make_video.sh voice`) or video rendering (`make_video.sh render`) inside Antigravity — all heavy generation runs in **GitHub Actions** (`generate_videos.yml`).

---

## Command 1: `continue generation`

Goal: **Clear pending workflow work first**, then **prepare the next 3 days** of topic + facts + script + schedule (`S1–S2`), push to `main`, and start GitHub Actions for everything ready (maximum safe parallelism).

### Exact procedure
1. **Sync repo first**
   - `git pull --rebase origin main` (the publish cron updates `config/ig_schedule.json` and `daily_plan.md` every 15 minutes).
   - Read `STANDARDS.md`, `workflow/S2_script/STAGE.md`, `config/ig_schedule.json`, and the active month plan (`strategy/month_01_2026-12-12_to_2027-01-14/daily_plan.md`).

2. **Check & kick off pending workflow queue FIRST (no new scripts yet)**
   - Find every `work/*_*` folder that has:
     - valid `brief.json` with non-empty `"publish_at"`
     - `fact_check.md`
     - slug **not** in `config/ig_schedule.json`
     - `videos/<slug>/video.mp4` does **not** exist
   - Split those pending folders into:
     - **Future / ready** (`publish_at` > now IST)
     - **Expired / past** (`publish_at` <= now IST — report only; do not waste runner time)
     - **Failed in prior run** (check `gh run list --workflow=generate_videos.yml --limit 10` and `gh run view <id> --log-failed` if `gh` is available; report exact `STOP:` reason and do **not** blindly re-trigger a broken brief)
   - Check active GitHub Actions runs (`generate_videos.yml`):
     - If future ready briefs exist **and** no `generate_videos.yml` run is currently `in_progress`/`queued`: immediately start `gh workflow run generate_videos.yml --ref main` (with up to `MAX_BATCH` oldest-due folders so GitHub Actions works in parallel while you prepare the next 3 days!).
     - If a run is **already** `in_progress` and none is `queued`, you may queue at most 1 more run if extra unqueued briefs remain; **do not** dispatch 3+ runs into the same concurrency group (`generate-videos-main` cancels an extra waiting pending run).
   - Never run voice or video render inside Antigravity.

3. **Prepare the next 3 days (S1 + S2)**
   - Determine the 3-day target window: **today + next 2 calendar days** (or the next 3 days that still have future unmade rows in `daily_plan.md`).
   - Collect every row in those 3 days that:
     - is still in the future (skip already-passed dates/times)
     - is not already `🚀 Posted`, `📅 Scheduled`, or `⏭ Skipped`
     - does not already have a `work/*/brief.json` with `publish_at`
   - For each unmade row (only formats in `READY` inside `tools/scripts/yantra_template.py`: `S, D, F, W, K, T`), create `work/<YYYY-MM-DD>_<slug>/` with **only 2 hand-written files**:
     - `brief.json` (copy `templates/brief_S.example.json` for `S`, `templates/brief_T.example.json` for `T`, or the latest passing `work/*/brief.json` of the same format for `D, F, W, K`)
     - `fact_check.md` (copy `templates/fact_check_S.example.md`)
   - Mandatory checks per video:
     - Dates/timings: Swiss Ephemeris (`tools/scripts/rashi_*.py`; install `pyswisseph` if missing) + Drik Panchang (2 sources).
     - Houses: `tools/scripts/rashi_house.py` **only**.
     - Quotes/results: `strategy/gochar_results_BS104_PD26.md` **only** (must match `VERSE_HOUSE` in `yantra_template.py`; no retrograde-specific claims).
     - `fact_check.md`: one row per spoken, on-screen, and FAQ claim; **zero** `TODO`, `(check)`, `❓`, or `<placeholder>` tokens.
     - `STANDARDS.md` rules: Hindi Devanagari, numbers/dates in words in `lines`, no stage labels or closing lines in `brief.json`, no forbidden words, no result words on `thumb`, exact upload kit limits (5 titles, description 3000–4000, tags ≤ 500, IG caption 900–1500 with **exactly 5 hashtags**).
     - `publish_at`: ISO `+05:30` from `CATEGORY_SLOTS_IST` (`tools/scripts/ig_tool.py`), never after `21:00 IST`, never in the past, zero clash with `config/ig_schedule.json` or any other `work/*/brief.json`.
   - Validate before committing:
     - `python3 -I tools/scripts/plan_times.py`
     - `python3 -I tools/scripts/yantra_template.py <work_dir> build`
     - `python3 -I tools/scripts/lint_katha_script.py <work_dir>/script_short.json`
     - Fix every `STOP`, `ERROR`, and `WARNING`. (Do **not** run voice/render here; run `stills` only if Chrome + Remotion are already installed.)

4. **Commit, push & trigger workflow if scope exists**
   - Stage **only** the new `work/<date>_<slug>/brief.json`, `work/<date>_<slug>/fact_check.md`, and updated `daily_plan.md`. Never commit build files, `videos/`, or `config/ig_schedule.json`.
   - Commit with the owner's identity and **no AI `Co-Authored-By` line**.
   - Run `git pull --rebase origin main` if remote moved, then `git push origin main`.
   - Pushing to `main` triggers `generate_videos.yml` automatically (Wait/check with `gh run list` if available). Only dispatch manually if push did not trigger a run AND pending future briefs remain with capacity in the concurrency group.

5. **Final report (concise table)**
   - **Pending queue / workflows started first:** run IDs, slugs, status
   - **Newly prepared (next 3 days):** slug | format | `publish_at` (IST) | build/lint status
   - **Workflow state after push:** active/queued run ID(s) and count of remaining waiting briefs
   - **Skipped / failed (if any):** slug + exact reason (passed date or `STOP:` line)

---

## Command 2: `only finish workflow`

Goal: **Do NOT prepare any new topics or scripts.** Only inspect existing pending briefs and start/manage GitHub Actions so every ready video gets generated with maximum safe parallelism (replacing manual Admin Panel clicks).

### Exact procedure
1. `git pull --rebase origin main` (read-only — do not edit `daily_plan.md`, `brief.json`, `videos/`, or `ig_schedule.json`).
2. Scan every `work/*_*` folder with `brief.json` + `fact_check.md` + non-empty `publish_at` that is **not** in `config/ig_schedule.json` and has no `videos/<slug>/video.mp4`.
3. Categorize every remaining folder into:
   - **Ready (future `publish_at`)** — ordered oldest-due first
   - **Expired (`publish_at` <= now IST)** — list clearly; do not dispatch unless owner asks
   - **Missing `publish_at` / broken** — list with reason
   - **Failed in prior run** — pull `STOP:` line from `gh run view <id> --log-failed` if `gh` is available
4. Check running/queued `generate_videos.yml` runs (`gh run list --workflow=generate_videos.yml --limit 10`):
   - Note current workflow limits in `.github/workflows/generate_videos.yml`: `MAX_BATCH = 15`, `max-parallel: 15`, `concurrency.group = generate-videos-${{ github.ref }}` (auto-chains the next batch of 15 on success).
   - If no run is `in_progress`, dispatch `gh workflow run generate_videos.yml --ref main` (passing `-f work_dir=<comma-separated up to 15 oldest-due ready folders>` to exclude expired/broken ones).
   - If 1 run is `in_progress` and 0 are `queued`, and > 15 ready briefs remain (not in the active run), dispatch at most 1 queued run with the next 15 ready folders (never dispatch 3+ into the same concurrency group, or GitHub cancels the waiting run).
   - Never run voice or video render inside Antigravity.
5. **Final report (concise table)**
   - Active & queued GitHub Actions run IDs + which slugs each covers
   - Ready briefs still waiting (auto-chained after current run)
   - Failed / broken briefs with exact `STOP:` reason
   - Expired / skipped briefs
   - Note if `gh` CLI or GitHub Actions auth is unavailable in this environment (so the user knows to press Run workflow once).

---

## Note on parallel capacity & Month 2
- Currently `generate_videos.yml` runs **15 videos in parallel per batch** and auto-chains the next batch on completion. (Adjust `MAX_BATCH` and `max-parallel` in `.github/workflows/generate_videos.yml` to change batch size; GitHub Actions free tier allows up to 20 concurrent jobs on `ubuntu-latest`.)
- After **14 Jan 2027**, update the hardcoded `month_01_2026-12-12_to_2027-01-14/daily_plan.md` path in this file, `tools/scripts/plan_times.py`, `.github/workflows/generate_videos.yml`, and `.github/workflows/publish_ig.yml`.
