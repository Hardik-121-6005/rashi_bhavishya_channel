#!/usr/bin/env python3
"""Rashi-bhavishya queue (a copy of the Kathagyan runner). Both runners wait for each other: busy() sees any voice/render job on the machine: runs the lines of jobs.txt one at a time (from the repo root).

- A line starting with '#' is done or skipped. The first other line runs next, so put a new line at the TOP to run it first.
- A new job starts only when no other video job runs, free memory >= 18% and the 1-min load is < 14 (10 cores),
  so a Flutter/Gradle build in another tab gets the machine first.
- A job stopped by ram_guard.sh (exit 137/143) stays in the list and runs again later.
- A line 'STOP' ends the runner.
"""
import datetime, os, re, subprocess, sys, time

T = "/Volumes/ExtremeSSD/HardikChitroda/.tmp_render"
Q = os.path.dirname(os.path.abspath(__file__))
JOBS, LOG = f"{Q}/jobs.txt", f"{Q}/jobs.log"
ROOT = os.path.dirname(os.path.dirname(Q))
PAT = r"Python -I (make_canvas|tools/scripts/make_voiceover_v2)\.py"


def now():
    return datetime.datetime.now().strftime("%m-%d %H:%M")


def log(s):
    with open(LOG, "a") as f:
        f.write(f"{now()} {s}\n")


def free():
    o = subprocess.run(["memory_pressure", "-Q"], capture_output=True, text=True).stdout
    m = re.search(r"free percentage: (\d+)", o)
    return int(m.group(1)) if m else 50


def busy():
    return subprocess.run(["pgrep", "-f", PAT], capture_output=True).returncode == 0


wait_pid = int(sys.argv[1]) if len(sys.argv) > 1 else 0
while wait_pid:
    try:
        os.kill(wait_pid, 0)
        time.sleep(30)
    except OSError:
        break
log("runner start")
waiting = False
while True:
    lines = open(JOBS).read().splitlines()
    pend = [l for l in lines if l.strip() and not l.startswith("#")]
    if not pend:
        time.sleep(60)
        continue
    job = pend[0]
    if job.strip() == "STOP":
        log("STOP")
        break
    f, load = free(), os.getloadavg()[0]
    if busy() or f < 18 or load > 14:
        if not waiting:
            log(f"waiting (busy={busy()} free={f}% load={load:.1f})")
            waiting = True
        time.sleep(60)
        continue
    waiting = False
    log("start " + job)
    with open(f"{Q}/jobs.out", "a") as out:
        out.write(f"\n===== {now()} {job}\n")
        out.flush()
        code = subprocess.run(["bash", "-c", job], cwd=ROOT, env=dict(os.environ, TMPDIR=T), stdout=out, stderr=subprocess.STDOUT).returncode
    if code in (-9, -15, 137, 143):
        log(f"stopped ({code}), will run again: {job}")
        time.sleep(120)
        continue
    lines = open(JOBS).read().splitlines()
    if job in lines:
        lines[lines.index(job)] = f"#done({code}) {now()} {job}"
        open(JOBS, "w").write("\n".join(lines) + "\n")
    log(f"done ({code}) {job}")
log("runner end")
