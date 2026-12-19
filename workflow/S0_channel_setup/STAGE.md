# S0 · Channel setup (once; revisit when the owner changes a rule)

| Doc | What it holds |
|---|---|
| `STANDARDS.md` | **the rulebook** (facts, script, look, thumbnail, checks, upload text, recipe, machine rules) |
| `strategy/05_fixed_video_style.md` | the fixed style every video follows (folders, scenes, brief fields, Format T in §8) |
| `strategy/03_channel_style.md` | the yantra look; formats D / S / F / W / A / K |
| `strategy/06_instagram_schedule_and_viral_strategy.md` | posting strategy |
| `strategy/04_separation_and_automation.md` | the automation plan (gates, state machine) |
| `strategy/00_reference_analysis.md`, `reference/` | the reference account and the reference video |
| `strategy/inherited_rules/` | script + voice rules (06), upload text (07), new formats (08) |
| `strategy/month_01_2026-12-12_to_2027-01-14/` | the month plan: `ideas.md`, `daily_plan.md` (date-wise, 5+ a day), `build.py` (makes both) |

Slot pools: `tools/scripts/ig_tool.py → CATEGORY_SLOTS_IST` (daily 06:45 / 07:15, festival same day 08:30 / 09:00, festival
next day 11:00 / 14:30 / 17:15 / 18:15, weekly 18:45 / 17:45, multi-month and evergreen in the afternoon / evening; never after 21:00).

**Next month:** a new `strategy/month_NN_<from>_to_<to>/` made by its `build.py` from the ephemeris (two sources per date);
then `plan_times.py` and the admin panel point at the new month (ask the owner before switching).
