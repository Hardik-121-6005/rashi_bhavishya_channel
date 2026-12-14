#!/usr/bin/env python3
"""Keep cron-job.org in step with the channels' Instagram post times.

GitHub's own `schedule:` timer runs late or skips runs, and a private repo pays
for every run, so publish_ig.yml has no timer. cron-job.org calls GitHub's
"run workflow" API 2 minutes after each post time, and only then:

    POST https://api.github.com/repos/<owner>/<repo>/actions/workflows/publish_ig.yml/dispatches

Post times (IST) of a channel:
  * config/channel.json -> post_times_ist
  * tools/scripts/ig_tool.py -> CATEGORY_SLOTS_IST / DEFAULT_SLOTS_IST (Rashi)
  * config/ig_schedule.json -> the time of every pending item, whatever it is

One cron-job.org job per channel and minute ("IG publish · <repo> · :MM") with
the hours that minute is needed. Jobs are matched by title, so a run changes
only what differs; a time that is no longer needed is dropped. Older jobs that
call the same repo's Actions API under another title (Rashi's every-15-minutes
job) are disabled, not deleted.

It runs by itself: .github/workflows/sync_cronjobs.yml runs `--here` on every
push that changes config/ig_schedule.json (from the Mac or the admin panel), so
scheduling a reel at any time also creates its call. Identical copy in every
channel repo.

Secrets: CRONJOB_API_KEY and GH_DISPATCH_TOKEN (GitHub Actions secrets, or env /
hidden prompt on the Mac):
  * cron-job.org API key: console.cron-job.org -> Settings -> API
  * GitHub fine-grained token: owner Hardik-121-6005, the 4 channel repos,
    permission "Actions: Read and write". It is stored in the cron-job.org jobs.

  python3 tools/scripts/sync_cronjobs.py --dry-run       # all 4 channels next to this repo: show the plan
  python3 tools/scripts/sync_cronjobs.py                 # all 4 channels: create / update / disable
  python3 tools/scripts/sync_cronjobs.py --here          # only this repo (what the workflow runs)
  python3 tools/scripts/sync_cronjobs.py --update-token  # after rotating the GitHub token
"""
from __future__ import annotations

import argparse
import getpass
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

OWNER = "Hardik-121-6005"
REPOS = ["kathagyan_channel", "ai_world_hc_channel", "comedy_channel", "rashi_bhavishya_channel"]
WORKFLOW = "publish_ig.yml"
REF = "main"
OFFSET_MIN = 2  # call GitHub this many minutes after the post time
TZ = "Asia/Kolkata"
PREFIX = "IG publish · "
API = "https://api.cron-job.org"
THIS_REPO = Path(__file__).resolve().parents[2]  # <repo>/tools/scripts/sync_cronjobs.py
IST = timezone(timedelta(hours=5, minutes=30))
HHMM = re.compile(r"\b([01]\d|2[0-3]):([0-5]\d)\b")


def post_times(base: Path) -> set[str]:
    times: set[str] = set()
    ch = base / "config/channel.json"
    if ch.exists():
        times |= set(json.loads(ch.read_text()).get("post_times_ist") or [])
    ig = base / "tools/scripts/ig_tool.py"
    if ig.exists():
        m = re.search(r"^CATEGORY_SLOTS_IST\s*=.*?^DEFAULT_SLOTS_IST\s*=[^\n]*", ig.read_text(), re.S | re.M)
        if m:
            times |= {f"{h}:{mm}" for h, mm in HHMM.findall(m.group(0))}
    q = base / "config/ig_schedule.json"
    if q.exists():
        now = datetime.now(timezone.utc)
        for item in json.loads(q.read_text()):
            if item.get("status") == "pending" and item.get("publish_at"):
                at = datetime.fromisoformat(item["publish_at"])
                at = at.replace(tzinfo=IST) if at.tzinfo is None else at
                # overdue items are posted by the next call; still keep their time
                if at > now - timedelta(days=1):
                    times.add(at.astimezone(IST).strftime("%H:%M"))
    return times


def desired_jobs(repo: str, base: Path) -> dict[str, list[int]]:
    """title -> sorted hours, one job per call minute."""
    by_min: dict[int, set[int]] = {}
    for t in post_times(base):
        h, m = map(int, t.split(":"))
        total = (h * 60 + m + OFFSET_MIN) % (24 * 60)
        by_min.setdefault(total % 60, set()).add(total // 60)
    return {f"{PREFIX}{repo} · :{mm:02d}": sorted(hs) for mm, hs in sorted(by_min.items())}


def dispatch_url(repo: str) -> str:
    return f"https://api.github.com/repos/{OWNER}/{repo}/actions/workflows/{WORKFLOW}/dispatches"


def job_body(repo: str, title: str, hours: list[int], gh_token: str | None) -> dict:
    minute = int(title.rsplit(":", 1)[1])
    job: dict = {
        "url": dispatch_url(repo),
        "title": title,
        "enabled": True,
        "saveResponses": True,
        "requestMethod": 1,  # POST
        "requestTimeout": 30,
        "schedule": {"timezone": TZ, "expiresAt": 0, "hours": hours, "minutes": [minute],
                     "mdays": [-1], "months": [-1], "wdays": [-1]},
        "notification": {"onFailure": True, "onFailureCount": 1, "onSuccess": True, "onDisable": True},
    }
    if gh_token:
        job["extendedData"] = {
            "headers": {
                "Authorization": f"Bearer {gh_token}",
                "Accept": "application/vnd.github+json",
                "X-GitHub-Api-Version": "2022-11-28",
                "Content-Type": "application/json",
            },
            "body": json.dumps({"ref": REF}),
        }
    return job


class CronJobOrg:
    def __init__(self, key: str):
        self.key = key
        self.last = 0.0

    def call(self, method: str, path: str, body: dict | None = None, gap: float = 1.1) -> dict:
        wait = self.last + gap - time.time()
        if wait > 0:
            time.sleep(wait)
        req = urllib.request.Request(API + path, method=method,
                                     data=json.dumps(body).encode() if body is not None else None,
                                     headers={"Authorization": f"Bearer {self.key}",
                                              "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                raw = r.read()
        except urllib.error.HTTPError as e:
            sys.exit(f"cron-job.org {method} {path}: HTTP {e.code} {e.read().decode(errors='replace')[:300]}")
        finally:
            self.last = time.time()
        return json.loads(raw or b"{}")


def check_github(gh_token: str, repos: list[str]) -> None:
    for repo in repos:
        url = f"https://api.github.com/repos/{OWNER}/{repo}/actions/workflows/{WORKFLOW}"
        req = urllib.request.Request(url, headers={"Authorization": f"Bearer {gh_token}",
                                                   "Accept": "application/vnd.github+json"})
        try:
            urllib.request.urlopen(req, timeout=30).read()
        except urllib.error.HTTPError as e:
            sys.exit(f"GH_DISPATCH_TOKEN cannot see {repo}/{WORKFLOW} (HTTP {e.code}). "
                     "Give it access to the 4 channel repos with 'Actions: Read and write'.")


def secret(env: str, prompt: str) -> str:
    v = os.environ.get(env, "").strip()
    if not v and sys.stdin.isatty():
        v = getpass.getpass(prompt).strip()
    if not v:
        sys.exit(f"{env} is not set (GitHub: Settings -> Secrets and variables -> Actions)")
    return v


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--here", action="store_true", help="only the repo this script is in")
    ap.add_argument("--dry-run", action="store_true", help="show the plan; with CRONJOB_API_KEY also compare with cron-job.org")
    ap.add_argument("--update-token", action="store_true", help="write the GitHub token into every managed job")
    ap.add_argument("--keep-old", action="store_true", help="do not disable other jobs that call these repos")
    a = ap.parse_args()

    if a.here:
        name = os.environ.get("GITHUB_REPOSITORY", "").split("/")[-1] or THIS_REPO.name
        scope = {name: THIS_REPO}
    else:
        scope = {r: THIS_REPO.parent / r for r in REPOS if (THIS_REPO.parent / r / "config").is_dir()}
        for r in REPOS:
            if r not in scope:
                print(f"skip {r}: no folder {THIS_REPO.parent / r}")

    want: dict[str, tuple[str, list[int]]] = {}
    print(f"Call times (IST, post time + {OFFSET_MIN} min):")
    for repo, base in scope.items():
        jobs = desired_jobs(repo, base)
        calls = sorted(f"{h:02d}:{t.rsplit(':', 1)[1]}" for t, hs in jobs.items() for h in hs)
        print(f"  {repo:26} {len(calls):2} a day  {' '.join(calls)}")
        for title, hours in jobs.items():
            want[title] = (repo, hours)
    total = sum(len(h) for _, h in want.values())
    print(f"  total {total} runs a day, about {total * 30} GitHub Actions minutes a month\n")

    key = os.environ.get("CRONJOB_API_KEY", "").strip()
    if a.dry_run and not key:
        print("(dry run without CRONJOB_API_KEY: cron-job.org not checked)")
        return
    key = key or secret("CRONJOB_API_KEY", "cron-job.org API key: ")
    api = CronJobOrg(key)
    jobs = api.call("GET", "/jobs").get("jobs", [])
    mine = tuple(f"{PREFIX}{r} · " for r in scope)
    have = {j["title"]: j for j in jobs if j.get("title", "").startswith(mine)}

    to_create = [t for t in want if t not in have]
    to_patch = [t for t in want if t in have and (
        a.update_token or not have[t].get("enabled")
        or sorted(have[t].get("schedule", {}).get("hours", [])) != want[t][1]
        or have[t].get("schedule", {}).get("timezone") != TZ)]
    to_delete = [t for t in have if t not in want]
    repo_paths = tuple(f"/repos/{OWNER}/{r}/actions/" for r in scope)
    old = [] if a.keep_old else [j for j in jobs if j.get("enabled") and not j.get("title", "").startswith(PREFIX)
                                 and any(p in j.get("url", "") for p in repo_paths)]

    for t in to_create:
        print(f"create   {t}  hours {want[t][1]}")
    for t in to_patch:
        print(f"update   {t}  hours {want[t][1]}" + ("  (+token)" if a.update_token else ""))
    for t in to_delete:
        print(f"delete   {t}")
    for j in old:
        print(f"disable  #{j['jobId']} {j.get('title') or '(no title)'}  {j.get('url')}")
    if not (to_create or to_patch or to_delete or old):
        print("cron-job.org is already in step.")
        return
    if a.dry_run:
        print("\n(dry run: nothing changed)")
        return

    gh_token = None
    if to_create or a.update_token:
        gh_token = secret("GH_DISPATCH_TOKEN", "GitHub token (Actions: Read and write): ")
        check_github(gh_token, list(scope))

    for i, t in enumerate(to_create):
        repo, hours = want[t]
        r = api.call("PUT", "/jobs", {"job": job_body(repo, t, hours, gh_token)}, gap=13 if i else 1.1)
        print(f"created  #{r.get('jobId')} {t}")
    for t in to_patch:
        repo, hours = want[t]
        api.call("PATCH", f"/jobs/{have[t]['jobId']}",
                 {"job": job_body(repo, t, hours, gh_token if a.update_token else None)})
        print(f"updated  #{have[t]['jobId']} {t}")
    for t in to_delete:
        api.call("DELETE", f"/jobs/{have[t]['jobId']}")
        print(f"deleted  #{have[t]['jobId']} {t}")
    for j in old:
        api.call("PATCH", f"/jobs/{j['jobId']}", {"job": {"enabled": False}})
        print(f"disabled #{j['jobId']} {j.get('title') or j.get('url')}")
    print("\nDone. cron-job.org e-mails you if a call to GitHub fails.")


if __name__ == "__main__":
    main()
