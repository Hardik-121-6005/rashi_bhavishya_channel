#!/bin/bash
# One video, one command. Rules: STANDARDS.md. Look: strategy/05_fixed_video_style.md (FIXED: never changed for one video).
#
#   ./make_video.sh work/<date>_<slug> all       build → lint → voice → stills → render → thumb → kit → finish
#   ./make_video.sh work/<date>_<slug> <step>    one step: build | lint | voice | stills | render | thumb | kit | finish | clean
#
# You write only TWO files, in work/<date>_<slug>/:
#   brief.json      copy templates/brief_S.example.json and change every value
#   fact_check.md   copy templates/fact_check_S.example.md and fill one row per claim
# Everything else is made by tools/scripts/yantra_template.py, the channel's one fixed look.
#
# Result: videos/<date>_<slug>/ holds exactly 3 files:
#   video.mp4 · thumbnail.jpg · content.txt (title, description, hashtags, keywords/tags, Instagram caption)
# All build files (script, voice, stills, props) stay in work/<date>_<slug>/. `clean` deletes them after the owner approves.
#
# Voice and render are heavy: one at a time on the machine (use tools/queue/ for many videos).
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT"
W="${1:?work folder, e.g. work/2026-12-13_mesh_shani_margi}"; W="${W%/}"
STEP="${2:-all}"
SLUG="$(basename "$W")"
export TMPDIR="${TMPDIR_RENDER:-/Volumes/ExtremeSSD/HardikChitroda/.tmp_render}"
mkdir -p "$TMPDIR"
case "$W" in work/*) ;; *) echo "STOP: give the work folder (work/<date>_<slug>), not $W"; exit 1 ;; esac
[ -d "$W" ] || { echo "STOP: no folder $W"; exit 1; }
[ -f "$W/brief.json" ] || { echo "STOP: $W/brief.json is missing (copy templates/brief_S.example.json)"; exit 1; }
[ -f "$W/fact_check.md" ] || { echo "STOP: $W/fact_check.md is missing (STANDARDS.md §2, templates/fact_check_S.example.md)"; exit 1; }

T() { python3 -I tools/scripts/yantra_template.py "$W" "$1"; }
build()  { T build; }
lint()   { python3 -I tools/scripts/lint_katha_script.py "$W/script_short.json"; }
voice()  { nice -n 5 tools/tts_venv/bin/python -I tools/scripts/make_voiceover_v2.py "$W/script_short.json" --copy-to "studio/public/${SLUG}_short"; }
stills() { T stills; echo "LOOK at every still in $W/check/short/ (STANDARDS.md §6)"; }
render() { T render; }
thumb()  { T thumb; }
kit()    { T kit; }
finish() { T finish; }
clean()  { T clean; }

case "$STEP" in
  all) build; lint; voice; stills; render; thumb; kit; finish ;;
  build|lint|voice|stills|render|thumb|kit|finish|clean) "$STEP" ;;
  *) echo "unknown step $STEP"; exit 1 ;;
esac
