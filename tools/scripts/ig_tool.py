#!/usr/bin/env python3
"""Instagram Graph API helper for @grah_rashi (Reels insights, daily timing plan, and upload/schedule)."""

import argparse
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CONFIG_PATH = ROOT / "config" / "instagram.json"
SCHEDULE_PATH = ROOT / "config" / "ig_schedule.json"
TIMINGS_PLAN_PATH = ROOT / "strategy" / "month_01_2026-12-12_to_2027-01-14" / "daily_timings_plan.md"
GRAPH_BASE = "https://graph.facebook.com/v21.0"

# Default 5-slot IST schedule for 5+ daily videos, tuned to Indian astrology/spiritual audience behavior:
# Morning alignment (07:30, 09:00), Midday break (13:00), Evening wind-down peak (18:45, 20:30).
DEFAULT_SLOTS_IST = ["07:30", "09:00", "13:00", "18:45", "20:30", "21:45"]


def load_config() -> dict:
    env_id = os.environ.get("IG_USER_ID")
    env_token = os.environ.get("IG_ACCESS_TOKEN")
    if env_id and env_token:
        return {"ig_user_id": env_id, "access_token": env_token}
    if not CONFIG_PATH.exists():
        raise FileNotFoundError(f"Missing Instagram config: {CONFIG_PATH} (or IG_USER_ID/IG_ACCESS_TOKEN env vars)")
    return json.loads(CONFIG_PATH.read_text(encoding="utf-8"))


def api_get(path: str, params: dict) -> dict:
    qs = urllib.parse.urlencode(params)
    url = f"{GRAPH_BASE}/{path}?{qs}"
    with urllib.request.urlopen(url, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


def api_post(path: str, data: dict) -> dict:
    body = urllib.parse.urlencode(data).encode("utf-8")
    req = urllib.request.Request(f"{GRAPH_BASE}/{path}", data=body, method="POST")
    with urllib.request.urlopen(req, timeout=60) as resp:
        return json.loads(resp.read().decode("utf-8"))


def cmd_insights(cfg: dict) -> None:
    ig_id = cfg["ig_user_id"]
    token = cfg["access_token"]
    profile = api_get(ig_id, {"fields": "id,username,name,followers_count,media_count", "access_token": token})
    print(json.dumps(profile, indent=2, ensure_ascii=False))

    media = api_get(
        f"{ig_id}/media",
        {"fields": "id,caption,media_type,timestamp,like_count,comments_count,permalink", "limit": 25, "access_token": token},
    )
    items = media.get("data", [])
    print(f"\nRecent media count: {len(items)}")
    for item in items:
        ts = item.get("timestamp", "")
        print(f"- {item['id']} | {item.get('media_type')} | {ts} | likes={item.get('like_count', 0)} | {item.get('permalink', '')}")


def ensure_day_in_plan(date_str: str, slugs: list[str]) -> bool:
    """Add a date section to daily_timings_plan.md if not already present. Returns True if added."""
    TIMINGS_PLAN_PATH.parent.mkdir(parents=True, exist_ok=True)
    if TIMINGS_PLAN_PATH.exists():
        content = TIMINGS_PLAN_PATH.read_text(encoding="utf-8")
    else:
        content = (
            "# Daily Instagram Upload Timings Plan (IST)\n\n"
            "Auto-managed per date. If a date already exists below, new runs for that date skip re-adding.\n\n"
        )

    header = f"## {date_str}"
    if header in content:
        print(f"SKIP: {date_str} already exists in {TIMINGS_PLAN_PATH.relative_to(ROOT)}")
        return False

    lines = [header, ""]
    lines.append("| # | Time (IST) | Video Slug | Status |")
    lines.append("|---|---|---|---|")
    for idx, slug in enumerate(slugs):
        slot = DEFAULT_SLOTS_IST[idx] if idx < len(DEFAULT_SLOTS_IST) else f"{21 + (idx - 5)}:00"
        lines.append(f"| {idx + 1} | {slot} IST | `{slug}` | pending |")
    lines.append("")

    TIMINGS_PLAN_PATH.write_text(content + "\n".join(lines) + "\n", encoding="utf-8")
    print(f"ADDED: {date_str} ({len(slugs)} slots) -> {TIMINGS_PLAN_PATH.relative_to(ROOT)}")
    return True


def extract_ig_caption(raw_text: str) -> str:
    """Extract Instagram caption section from content.txt if present, and enforce <= 2200 chars."""
    import re
    m = re.search(r"={3,}\s*\n\s*INSTAGRAM CAPTION.*?\n={3,}\s*\n(.*?)(?:\n={3,}|\Z)", raw_text, re.DOTALL | re.IGNORECASE)
    caption = m.group(1).strip() if m else raw_text.strip()
    if len(caption) > 2200:
        caption = caption[:2197].rstrip() + "..."
    return caption


def cmd_upload_reel(cfg: dict, video_url: str, caption: str, cover_url: str | None, publish_at: str | None) -> None:
    import time
    ig_id = cfg["ig_user_id"]
    token = cfg["access_token"]
    payload = {
        "media_type": "REELS",
        "video_url": video_url,
        "caption": caption,
        "share_to_feed": "true",
        "access_token": token,
    }
    if cover_url:
        payload["cover_url"] = cover_url
    if publish_at:
        dt = datetime.fromisoformat(publish_at)
        payload["published"] = "false"
        payload["scheduled_publish_time"] = str(int(dt.timestamp()))

    container = api_post(f"{ig_id}/media", payload)
    creation_id = container["id"]
    print(f"Created Reel container: {creation_id}")

    if not publish_at:
        for _ in range(24):
            st = api_get(creation_id, {"fields": "status_code", "access_token": token})
            code = st.get("status_code")
            if code == "FINISHED":
                break
            if code == "ERROR":
                raise RuntimeError(f"IG media container {creation_id} failed: {st}")
            time.sleep(5)
        pub = api_post(f"{ig_id}/media_publish", {"creation_id": creation_id, "access_token": token})
        print(f"Published Reel: {pub}")
    else:
        print(f"Scheduled Reel container {creation_id} for {publish_at}")


def cmd_upload_story(cfg: dict, video_url: str) -> None:
    ig_id = cfg["ig_user_id"]
    token = cfg["access_token"]
    container = api_post(
        f"{ig_id}/media",
        {"media_type": "STORIES", "video_url": video_url, "access_token": token},
    )
    creation_id = container["id"]
    print(f"Created Story container: {creation_id}")
    pub = api_post(f"{ig_id}/media_publish", {"creation_id": creation_id, "access_token": token})
    print(f"Published Story: {pub}")


def cmd_run_schedule(cfg: dict) -> None:
    if not SCHEDULE_PATH.exists():
        print("No ig_schedule.json found.")
        return
    items = json.loads(SCHEDULE_PATH.read_text(encoding="utf-8"))
    now = datetime.now(timezone.utc)
    changed = False
    for item in items:
        if item.get("status") != "pending":
            continue
        due = datetime.fromisoformat(item["publish_at"]).astimezone(timezone.utc)
        if due <= now:
            caption = extract_ig_caption((ROOT / item["caption_file"]).read_text(encoding="utf-8"))
            print(f"Publishing due Reel: {item['slug']} (due {item['publish_at']})")
            cmd_upload_reel(cfg, item["video_url"], caption, item.get("cover_url"), None)
            item["status"] = "published"
            item["published_at_utc"] = now.isoformat()
            changed = True
    if changed:
        SCHEDULE_PATH.write_text(json.dumps(items, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description="Instagram helper for @grah_rashi")
    sub = parser.add_subparsers(dest="cmd", required=True)

    sub.add_parser("insights", help="Fetch @grah_rashi profile and recent media")

    p_plan = sub.add_parser("plan-day", help="Add date-wise upload timing plan if not already present")
    p_plan.add_argument("date", help="Date YYYY-MM-DD")
    p_plan.add_argument("slugs", nargs="+", help="Video slugs for that date")

    p_up = sub.add_parser("upload-reel", help="Upload or schedule a Reel via public video_url")
    p_up.add_argument("--video-url", required=True, help="Publicly accessible HTTPS URL to video.mp4")
    p_up.add_argument("--caption-file", required=True, help="Path to caption text file")
    p_up.add_argument("--cover-url", default=None, help="Optional publicly accessible HTTPS URL to thumbnail.jpg")
    p_up.add_argument("--schedule-iso", default=None, help="Optional ISO-8601 timestamp e.g. 2026-12-13T18:45:00+05:30")

    p_st = sub.add_parser("upload-story", help="Upload a Story via public video_url")
    p_st.add_argument("--video-url", required=True, help="Publicly accessible HTTPS URL to video.mp4")

    sub.add_parser("run-schedule", help="Publish any due pending Reels in config/ig_schedule.json")

    args = parser.parse_args()
    cfg = load_config()

    try:
        if args.cmd == "insights":
            cmd_insights(cfg)
        elif args.cmd == "plan-day":
            ensure_day_in_plan(args.date, args.slugs)
        elif args.cmd == "upload-reel":
            caption = Path(args.caption_file).read_text(encoding="utf-8").strip()
            cmd_upload_reel(cfg, args.video_url, caption, args.cover_url, args.schedule_iso)
        elif args.cmd == "upload-story":
            cmd_upload_story(cfg, args.video_url)
        elif args.cmd == "run-schedule":
            cmd_run_schedule(cfg)
    except urllib.error.HTTPError as e:
        print(f"HTTP Error {e.code}: {e.read().decode('utf-8', errors='replace')}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
