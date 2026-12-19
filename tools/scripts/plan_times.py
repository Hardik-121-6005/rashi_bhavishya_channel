#!/usr/bin/env python3
"""Make daily_plan.md show the real post date and time of every video that has a brief.

The post time is decided at the script stage and written into work/<date>_<slug>/brief.json → "publish_at"
(the generate workflow schedules exactly that time). This tool copies it into the plan:
  * the row's Time cell becomes the brief's HH:MM,
  * a row that sits under another day moves to the day it really posts on,
  * rows of a day are sorted by time and the day's "N videos" count is redone.
Rows without a brief (ideas not scripted yet) keep their suggested time.

  python3 -I tools/scripts/plan_times.py            update daily_plan.md
  python3 -I tools/scripts/plan_times.py --check    only list differences (exit 1 if any)
"""

import argparse
import json
import re
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DAILY_PLAN = ROOT / "strategy" / "month_01_2026-12-12_to_2027-01-14" / "daily_plan.md"
HI_MONTHS = {"जनवरी": 1, "फ़रवरी": 2, "फरवरी": 2, "मार्च": 3, "अप्रैल": 4, "मई": 5, "जून": 6, "जुलाई": 7,
             "अगस्त": 8, "सितंबर": 9, "अक्टूबर": 10, "नवंबर": 11, "दिसंबर": 12}
HEAD = re.compile(r"^## (\d{1,2}) (\S+) (\d{4})(.*?)(?::\s*(\d+) videos?)?\s*$")
TIME = re.compile(r"^\d{1,2}:\d{2}$")


def cells(line: str) -> list:
    return [c.strip() for c in line.strip().strip("|").split("|")]


def briefs() -> dict:
    """plan ID → (YYYY-MM-DD, HH:MM, work folder) from every brief.json with an id and publish_at."""
    out = {}
    for b in sorted((ROOT / "work").glob("*/brief.json")):
        try:
            d = json.loads(b.read_text(encoding="utf-8"))
        except ValueError:
            continue
        pid, at = str(d.get("id") or "").strip(), str(d.get("publish_at") or "").strip()
        m = re.match(r"^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})", at)
        if pid and m:
            out[pid] = (m.group(1), m.group(2), b.parent.name)
    return out


def parse(lines: list):
    """[(header index, date iso, [row indexes])] for every day section."""
    days, cur = [], None
    for i, l in enumerate(lines):
        m = HEAD.match(l)
        if m and m.group(2) in HI_MONTHS:
            cur = (i, date(int(m.group(3)), HI_MONTHS[m.group(2)], int(m.group(1))).isoformat(), [])
            days.append(cur)
        elif l.startswith("## "):
            cur = None
        elif cur and l.startswith("|") and not l.startswith("|---") and not l.startswith("| Time"):
            c = cells(l)
            if len(c) >= 2 and TIME.match(c[0]):
                cur[2].append(i)
    return days


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--check", action="store_true")
    a = ap.parse_args()
    lines = DAILY_PLAN.read_text(encoding="utf-8").split("\n")
    days = parse(lines)
    by_date = {d: (h, rows) for h, d, rows in days}
    want = briefs()
    rows_of = {d: [lines[i] for i in rows] for _, d, rows in days}
    diffs = []
    for _, d, rows in days:
        for i in rows:
            c = cells(lines[i])
            pid = c[1]
            if pid not in want:
                continue
            wd, wt, folder = want[pid]
            if wd == d and c[0] == wt:
                continue
            if wd not in by_date:
                diffs.append(f"{pid}: brief posts {wd} {wt} ({folder}), that day is not in this month's plan: left as is")
                continue
            diffs.append(f"{pid}: plan {d} {c[0]} → {wd} {wt} ({folder})")
            c[0] = wt
            new = "| " + " | ".join(c) + " |"
            rows_of[d].remove(lines[i])
            rows_of[wd].append(new)
    if not diffs:
        print("daily_plan.md already shows every brief's post time.")
        return 0
    print("\n".join(diffs))
    if a.check:
        return 1
    # rebuild each day's table in place: rows sorted by time, count in the header
    out, skip = [], set()
    for h, d, rows in days:
        skip.update(rows)
    first_row = {rows[0] if rows else None: d for _, d, rows in days}
    for i, l in enumerate(lines):
        if i in skip:
            if i in first_row:
                d = first_row[i]
                out.extend(sorted(rows_of[d], key=lambda r: tuple(int(x) for x in cells(r)[0].split(":"))))
            continue
        m = HEAD.match(l)
        if m and m.group(2) in HI_MONTHS:
            d = date(int(m.group(3)), HI_MONTHS[m.group(2)], int(m.group(1))).isoformat()
            n = len(rows_of.get(d, []))
            l = f"## {m.group(1)} {m.group(2)} {m.group(3)}{m.group(4)}: {n} video{'s' if n != 1 else ''}"
        out.append(l)
    # a day that had no rows before but receives some: add them after its table header
    for h, d, rows in days:
        if not rows and rows_of[d]:
            idx = next(k for k, l in enumerate(out) if l.startswith(f"## {lines[h].split(' ')[1]} {lines[h].split(' ')[2]} {lines[h].split(' ')[3]}"))
            sep = next(k for k in range(idx, len(out)) if out[k].startswith("|---"))
            for r in sorted(rows_of[d], key=lambda r: cells(r)[0], reverse=True):
                out.insert(sep + 1, r)
    DAILY_PLAN.write_text("\n".join(out), encoding="utf-8")
    print(f"daily_plan.md updated ({len(diffs)} rows)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
