#!/usr/bin/env python3
"""Instagram Graph API helper for @grah_rashi (Reels insights, daily timing plan, and upload/schedule)."""

import argparse
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CONFIG_PATH = ROOT / "config" / "instagram.json"
SCHEDULE_PATH = ROOT / "config" / "ig_schedule.json"
TIMINGS_PLAN_PATH = ROOT / "strategy" / "month_01_2026-12-12_to_2027-01-14" / "daily_timings_plan.md"
GRAPH_BASE = "https://graph.facebook.com/v21.0"

# Lifecycle-aware IST slot pools (hard cutoff: 21:00 IST — never schedule after 21:00 IST).
# Categories:
#   daily             -> 06:45 IST (today's Chandra rashifal)
#   festival_same_day -> 08:30 IST (today's festival/muhurat)
#   festival_next_day -> 11:00, 14:30, 17:15 IST (next day's festival/muhurat, always after 10:30 IST)
#   weekly            -> 18:45, 17:45 IST (weekly sky overview)
#   multi_month       -> 13:00, 16:45, 19:45, 20:15, 20:45, 21:00, 10:30, 15:15 IST (long-term transits)
#   evergreen         -> 20:00, 20:30, 21:00, 16:15 IST (conceptual explainers)
CATEGORY_SLOTS_IST = {
    "daily": ["06:45", "07:15"],
    "festival_same_day": ["08:30", "09:00"],
    "festival_next_day": ["11:00", "14:30", "17:15", "18:15"],
    "weekly": ["18:45", "17:45"],
    "multi_month": ["13:00", "16:45", "19:45", "20:15", "20:45", "21:00", "10:30", "15:15"],
    "evergreen": ["20:00", "20:30", "21:00", "16:15"],
}
DEFAULT_SLOTS_IST = ["06:45", "11:00", "13:00", "16:45", "18:45", "20:00", "21:00"]


def infer_category(slug: str) -> str:
    s = slug.lower()
    if "daily_" in s or "chandra" in s:
        return "daily"
    if "weekly" in s:
        return "weekly"
    if any(k in s for k in ("panchami", "ekadashi", "kharmas", "sankranti", "amavasya", "purnima", "jayanti", "lohri", "festival")):
        return "festival_next_day"
    if any(k in s for k in ("tithi", "nakshatra", "explained", "kya_hai")):
        return "evergreen"
    return "multi_month"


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


def assign_slots_for_day(items: list[str]) -> list[tuple[str, str, str]]:
    """Assign non-overlapping IST slots (<= 21:00 IST) based on each item's lifecycle category.
    Each item can be 'slug' or 'slug:category'.
    Returns list of (slot_ist, slug, category).
    """
    used: set[str] = set()
    assigned: list[tuple[str, str, str]] = []
    for raw in items:
        if ":" in raw:
            slug, cat = raw.split(":", 1)
        else:
            slug, cat = raw, infer_category(raw)
        pool = CATEGORY_SLOTS_IST.get(cat, DEFAULT_SLOTS_IST)
        slot = next((t for t in pool if t not in used), None)
        if slot is None:
            slot = next((t for t in DEFAULT_SLOTS_IST if t not in used), "21:00")
        used.add(slot)
        assigned.append((slot, slug, cat))
    assigned.sort(key=lambda x: x[0])
    return assigned


def ensure_day_in_plan(date_str: str, slugs: list[str], force: bool = False) -> bool:
    """Add a date section to daily_timings_plan.md if not already present (or replace if force=True)."""
    TIMINGS_PLAN_PATH.parent.mkdir(parents=True, exist_ok=True)
    if TIMINGS_PLAN_PATH.exists():
        content = TIMINGS_PLAN_PATH.read_text(encoding="utf-8")
    else:
        content = (
            "# Daily Instagram Upload Timings Plan (IST)\n\n"
            "Auto-managed per date via `python3 tools/scripts/ig_tool.py plan-day <YYYY-MM-DD> <slug1> <slug2> ...`.\n"
            "If a date already exists below, new runs for that date skip re-adding.\n\n"
        )

    header = f"## {date_str}"
    if header in content and not force:
        print(f"SKIP: {date_str} already exists in {TIMINGS_PLAN_PATH.relative_to(ROOT)}")
        return False

    if header in content and force:
        import re
        content = re.sub(rf"## {re.escape(date_str)}\n.*?(?=\n## |\Z)", "", content, flags=re.DOTALL).rstrip() + "\n\n"

    assigned = assign_slots_for_day(slugs)
    lines = [header, ""]
    lines.append("| # | Time (IST) | Category | Video Slug | Status |")
    lines.append("|---|---|---|---|---|")
    for idx, (slot, slug, cat) in enumerate(assigned):
        lines.append(f"| {idx + 1} | {slot} IST | `{cat}` | `{slug}` | pending |")
    lines.append("")

    TIMINGS_PLAN_PATH.write_text(content + "\n".join(lines) + "\n", encoding="utf-8")
    print(f"ADDED: {date_str} ({len(assigned)} slots, all <= 21:00 IST) -> {TIMINGS_PLAN_PATH.relative_to(ROOT)}")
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


def _norm(text: str) -> str:
    return " ".join((text or "").split())[:300]


def find_posted(cfg: dict, caption: str, since: datetime) -> str:
    """media id of a post on the account with this caption made after `since`, "" if none. Asked before every post
    and after any publish error, so one reel never goes out twice (queued run, timeout after publish, lost status push)."""
    want = _norm(caption)
    if not want:
        return ""
    data = api_get(f"{cfg['ig_user_id']}/media", {"fields": "id,caption,timestamp", "limit": 25,
                                                  "access_token": cfg["access_token"]}).get("data", [])
    for m in data:
        ts = datetime.strptime(m["timestamp"], "%Y-%m-%dT%H:%M:%S%z")
        if ts >= since and _norm(m.get("caption", "")) == want:
            return m["id"]
    return ""


def ig_location(item: dict) -> str:
    """Location tag for a Reel (owner, 2026-12-22): the queue item's "location_id", else "ig_location_id" in
    config/channel.json (the ID of a Facebook Page with location data, e.g. India). Empty = no location."""
    if item.get("location_id"):
        return str(item["location_id"])
    try:
        return str(json.loads((ROOT / "config" / "channel.json").read_text(encoding="utf-8")).get("ig_location_id") or "")
    except (OSError, ValueError):
        return ""


def create_container(path: str, payload: dict) -> str:
    """POST the Reel container. A rejected location never stops a post: it is retried without the location."""
    try:
        return api_post(path, payload)["id"]
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", "replace")
        if "location_id" not in payload or "location" not in body.lower():
            raise RuntimeError(body) from None
        print(f"  WARNING location {payload['location_id']} rejected, posting without it: {body[:200]}", file=sys.stderr)
        return api_post(path, {k: v for k, v in payload.items() if k != "location_id"})["id"]


def post_reel_safe(cfg: dict, video_url: str, caption: str, cover_url: str | None,
                   location_id: str = "") -> str:
    """Post one Reel now and return its media id. Waits up to 10 min for processing; if media_publish errors or
    times out, looks on the account before failing (Instagram sometimes publishes and still returns an error)."""
    import time
    ig_id, token = cfg["ig_user_id"], cfg["access_token"]
    started = datetime.now(timezone.utc) - timedelta(minutes=2)
    payload = {"media_type": "REELS", "video_url": video_url, "caption": caption, "share_to_feed": "true", "access_token": token}
    if cover_url:
        payload["cover_url"] = cover_url
    if location_id:
        payload["location_id"] = location_id
    cid = create_container(f"{ig_id}/media", payload)
    print(f"  container {cid}")
    for _ in range(60):
        code = api_get(cid, {"fields": "status_code", "access_token": token}).get("status_code")
        if code == "FINISHED":
            break
        if code in ("ERROR", "EXPIRED"):
            raise RuntimeError(f"IG media container {cid} failed: {code}")
        time.sleep(10)
    else:
        raise RuntimeError("Instagram still processing after 10 min")
    try:
        return api_post(f"{ig_id}/media_publish", {"creation_id": cid, "access_token": token}).get("id", "")
    except Exception as e:  # noqa: BLE001
        print(f"  media_publish error ({e}); checking whether the reel went live anyway", file=sys.stderr)
        for _ in range(4):
            time.sleep(15)
            try:
                mid = find_posted(cfg, caption, started)
            except Exception:  # noqa: BLE001
                mid = ""
            if mid:
                print("  it did: marking it published, not posting again")
                return mid
        raise


def cmd_run_schedule(cfg: dict) -> None:
    if not SCHEDULE_PATH.exists():
        print("No ig_schedule.json found.")
        return
    items = json.loads(SCHEDULE_PATH.read_text(encoding="utf-8"))
    now = datetime.now(timezone.utc)

    def save() -> None:  # after every reel, so a crash later in the loop never posts this one again
        SCHEDULE_PATH.write_text(json.dumps(items, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    failed = 0
    for item in sorted(items, key=lambda i: i.get("publish_at", "")):
        if item.get("status") != "pending":
            continue
        due = datetime.fromisoformat(item["publish_at"]).astimezone(timezone.utc)
        if due > now:
            continue
        raw_caption = item.get("caption") or (ROOT / item["caption_file"]).read_text(encoding="utf-8")
        caption = extract_ig_caption(raw_caption)[:2200]
        print(f"Publishing due Reel: {item['slug']} (due {item['publish_at']})")
        try:
            media_id = find_posted(cfg, caption, due - timedelta(hours=1))
            if media_id:
                print(f"  already on Instagram as {media_id}: marking published, not posting again")
            else:
                media_id = post_reel_safe(cfg, item["video_url"], caption, item.get("cover_url"), ig_location(item))
        except Exception as e:  # noqa: BLE001  one bad reel must not stop the others
            msg = e.read().decode("utf-8", "replace") if isinstance(e, urllib.error.HTTPError) else str(e)
            print(f"  FAILED: {msg}", file=sys.stderr)
            item["tries"] = item.get("tries", 0) + 1
            item["last_error"] = msg[:500]
            if item["tries"] >= 3:
                item["status"] = "error"
            save()
            failed += 1
            continue
        item["status"] = "published"
        item["media_id"] = media_id
        item["published_at_utc"] = datetime.now(timezone.utc).isoformat()
        save()
        work_dir = ROOT / "work" / item["slug"]
        if (work_dir / "brief.json").exists():
            import subprocess
            subprocess.run([sys.executable, str(ROOT / "tools" / "scripts" / "update_plan_status.py"), "--work-dir", str(work_dir), "--status", "🚀 Posted"], check=False)
        print(f"  published {media_id}")
    if failed:
        raise SystemExit(1)


def main() -> int:
    parser = argparse.ArgumentParser(description="Instagram helper for @grah_rashi")
    sub = parser.add_subparsers(dest="cmd", required=True)

    sub.add_parser("insights", help="Fetch @grah_rashi profile and recent media")

    p_plan = sub.add_parser("plan-day", help="Add date-wise upload timing plan if not already present")
    p_plan.add_argument("date", help="Date YYYY-MM-DD")
    p_plan.add_argument("slugs", nargs="+", help="Video slugs (optionally slug:category)")
    p_plan.add_argument("--force", action="store_true", help="Replace existing date section if present")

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
            ensure_day_in_plan(args.date, args.slugs, force=args.force)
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
