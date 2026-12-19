# S7 · Publish (automatic) and learn

cron-job.org starts `publish_ig.yml` after each post time; `ig_tool.py run-schedule` checks the account first, so a reel is
never posted twice, and marks 🚀 Posted. A failed item keeps `tries` + `last_error` in `config/ig_schedule.json`.
**Learn:** weekly, Insights by format and slot → the next month's plan (`build.py`) and `strategy/06_…`.
