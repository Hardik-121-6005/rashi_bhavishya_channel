# S6 · Schedule (automatic)

The same run uploads `videos/<date>_<slug>/` to Drive (`hc_drive`, the channel's Drive folder), adds the Instagram queue item
at exactly `publish_at`, runs `plan_times.py` and sets the plan status (📅 Scheduled) in `strategy/month_01_2026-12-12_to_2027-01-14/daily_plan.md`, then
pushes (it retries on a clash) and starts the next batch if briefs are waiting.

**Check (chat, after the run):** the run is green (`gh run list -w generate_videos.yml`); `config/ig_schedule.json` has the
slug at the right time; `python3 -I tools/scripts/plan_times.py --check` is clean; Creator Studio shows the row as 📅.

**Instagram location (owner, 2026-12-22):** every queue item in `config/ig_schedule.json` carries `"location_id": "109524955741121", "location": "India"` (from `config/channel.json` "ig_location_id" / "ig_location_name"; `schedule_reel.py` adds it). An item written by hand must have it too.
