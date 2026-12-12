#!/usr/bin/env python3
"""Update Status column in strategy/month_01_2026-12-12_to_2027-01-14/daily_plan.md."""

import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DAILY_PLAN = ROOT / "strategy" / "month_01_2026-12-12_to_2027-01-14" / "daily_plan.md"


def update_status_by_id(plan_id: str, new_status: str) -> bool:
    if not DAILY_PLAN.exists() or not plan_id:
        return False
    lines = DAILY_PLAN.read_text(encoding="utf-8").splitlines()
    changed = False
    out = []
    pat = re.compile(rf"^\|\s*([^|]+)\|\s*{re.escape(plan_id)}\s*\|")
    for line in lines:
        if pat.match(line):
            parts = [p.strip() for p in line.strip().strip("|").split("|")]
            if len(parts) == 5:
                parts.append(new_status)
                line = "| " + " | ".join(parts) + " |"
                changed = True
            elif len(parts) >= 6:
                parts[5] = new_status
                line = "| " + " | ".join(parts) + " |"
                changed = True
        out.append(line)
    if changed:
        DAILY_PLAN.write_text("\n".join(out) + "\n", encoding="utf-8")
    return changed


def main() -> int:
    parser = argparse.ArgumentParser(description="Update daily_plan.md status by plan ID or work folder")
    parser.add_argument("--work-dir", help="Work directory containing brief.json")
    parser.add_argument("--plan-id", help="Plan ID (e.g. S0-01)")
    parser.add_argument("--status", required=True, help="New status (e.g. '✅ Generated', '📅 Scheduled', '🚀 Posted')")
    args = parser.parse_args()

    plan_id = args.plan_id
    if not plan_id and args.work_dir:
        brief = Path(args.work_dir) / "brief.json"
        if brief.exists():
            plan_id = json.loads(brief.read_text(encoding="utf-8")).get("id")

    if not plan_id:
        print("No plan_id found; skipping.")
        return 0

    if update_status_by_id(plan_id, args.status):
        print(f"Updated {plan_id} -> {args.status}")
    else:
        print(f"Plan ID {plan_id} not found in daily_plan.md")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
