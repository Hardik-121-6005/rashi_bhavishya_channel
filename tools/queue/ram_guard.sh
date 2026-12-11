#!/bin/bash
# RAM guard for Kathagyan video jobs (voice + render + stills).
# Low memory (free < 12%)  -> SIGSTOP the job and all its children (node, its own Chrome, ffmpeg). Other apps are never touched.
# Recovered (free >= 20% for 1 min) -> SIGCONT.
# Very low (< 8%) for ~5 min while a VOICE job is paused -> stop that voice job; its finished takes are cached and job_runner.py re-runs it.
T=/Volumes/ExtremeSSD/HardikChitroda/.tmp_render
LOG=$T/guard.log
PAT='Python -I (make_canvas|tools/scripts/make_voiceover_v2)\.py'
tree() { local p; for p in "$@"; do echo "$p"; tree $(pgrep -P "$p"); done; }
freepct() { memory_pressure -Q 2>/dev/null | awk -F': ' '/free percentage/{gsub("%","",$2); print $2}'; }
say() { echo "$(date '+%m-%d %H:%M') $*" >> $LOG; }
PAUSED=0; LOW=0; OK=0; N=0
say "guard start"
while true; do
  f=$(freepct); f=${f:-50}
  roots=$(pgrep -f "$PAT" | tr '\n' ' ')
  if [ "$f" -lt 12 ]; then
    OK=0; LOW=$((LOW+1))
    if [ $PAUSED = 0 ] && [ -n "$roots" ]; then
      kill -STOP $(tree $roots) 2>/dev/null; PAUSED=1; say "PAUSE  free=$f%  jobs=$roots"
    fi
    if [ $PAUSED = 1 ] && [ $LOW -ge 15 ] && [ "$f" -lt 8 ]; then
      v=$(pgrep -f 'Python -I tools/scripts/make_voiceover_v2\.py' | tr '\n' ' ')
      if [ -n "$v" ]; then
        kill -CONT $(tree $v) 2>/dev/null; kill $(tree $v) 2>/dev/null; say "STOPPED voice job (will re-run, cached takes kept) free=$f%"; LOW=0
      fi
    fi
  else
    LOW=0
    if [ $PAUSED = 1 ]; then
      if [ "$f" -ge 20 ]; then OK=$((OK+1)); else OK=0; fi
      if [ $OK -ge 3 ]; then
        [ -n "$roots" ] && kill -CONT $(tree $roots) 2>/dev/null
        PAUSED=0; OK=0; say "RESUME free=$f%"
      fi
    fi
  fi
  # stall check: a running (not paused) voice job whose log has not moved for 40 min is stopped; the runner re-runs it (cached takes kept)
  [ $PAUSED = 1 ] && LASTRES=$(date +%s)
  v=$(pgrep -f 'Python -I tools/scripts/make_voiceover_v2\.py' | tr '\n' ' ')
  if [ $PAUSED = 0 ] && [ -n "$v" ]; then
    now=$(date +%s); newest=$(stat -f %m $(ls -t $T/v*.log | head -1))
    if [ $((now - newest)) -gt 2400 ] && [ $((now - ${LASTRES:-0})) -gt 2400 ]; then
      kill $(tree $v) 2>/dev/null; say "STALLED voice job (no log for 40 min): stopped, runner re-runs it"
    fi
  fi
  N=$((N+1)); [ $((N % 30)) = 0 ] && say "free=$f% load=$(sysctl -n vm.loadavg | awk '{print $2}') paused=$PAUSED"
  sleep 20
done
