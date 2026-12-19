# Separate the राशि-भविष्य channel and automate it

Written 2026-12-11. Goal: 5+ videos a day, made by **any** AI tool (not only Claude) on a server, at the same standard as today.

## 0. The core idea

Today the standard lives in Claude's judgment. Claude writes the script, checks the facts, looks at the stills and fixes the layout. Another AI tool will not remember those rules. So the standard has to move **out of the AI and into the pipeline**:

1. **Facts are data, never AI text.** Dates come from the ephemeris plus a verified festival file. Houses come from `rashi_house`. Results come from `gochar_results.json`. The AI receives a *fact pack* and may only use what is in it.
2. **Most videos need no AI writing at all.** The daily dial and the per-rashi series (about 70% of the volume) are filled from templates and phrase banks.
3. **Gates refuse bad output.** Every script, render and upload kit passes automatic checks. If a check fails, the item stops. This works whichever AI wrote the draft.
4. **No human approval before publishing** (owner, 2026-12-19; the first plan had one for the first month). The automatic gates above decide; a video the owner asks to check waits for the owner.

## 1. Audit of the one existing video (2027-06-03_vrishabh_sadesati)

| Area | Status | What's wrong |
|---|---|---|
| Dates (ephemeris + Drik) | ✔ | One weak point: "2034 तक" has one source only (the Drik 2034 page was a 404). It is already noted in the fact check. |
| Houses | ✔ | Computed with rashi_house.py (11 → 12). |
| Quotes | ✔ | BS 104.45 and PD 26.23 for the 12th; PD 26.23 + BS 104.4 for the 11th. These match `gochar_results_BS104_PD26.md`. |
| Kit FAQ citation | ✘ | "गोचर चंद्र राशि से (फलदीपिका 26.1)" is **not verified**. Change it to BS 104 v.4 ("…from the Moon"). |
| Channel brand | ✘ | It still says Kathagyan in 6 places: the cover kickers "राशि-भविष्य · कथाज्ञान", "Kathagyan को Subscribe", "follow @kathagyan.official", the tag `kathagyan`, the hashtag `#Kathagyan`, and the script metadata `series: devotional, idea: 35`. |
| Look | ✘ | Old theme `jyotish` with Kathagyan cover layouts (poster/patra). It is not the new यंत्र look (dial, brass banner, palm-leaf card, rashi-colour cover). |
| Script standard | ✘ | The spoken line "जन्म-कुंडली से ही पक्का" is missing. 03_channel_style §8 requires it in every video. |
| Plan | ✔ | Listed as backlog X10 (publish May 2027). It is not in the month-01 calendar, which is correct. |

Older strategy docs still assume Kathagyan:
- 00_reference_analysis §2–4 ("Feasibility for Kathagyan", "default here is Kathagyan")
- 01_ideas §H ("Kathagyan's edge")

**Verdict:** the facts are correct. The brand, look and one script line are out of date. Re-make the video in the new template once the channel name is final, and use it as the **golden sample** (the reference video every regression test compares against).

## 2. New repo layout (fork, don't share)

> **Step done 2026-12-11:** the channel folder exists: `/Volumes/ExtremeSSD/HardikChitroda/social-media-manage/rashi_bhavishya_channel` (this folder). It has the docs, sky/canvas/voice/kit tools, the renderer, music, voice, brand, style and the golden sample, and it was tested from there. The layout below is the **target** for the automation phases. Today's layout is in `../README.md`.

Copy what this channel needs into its own private repo (for example `Hardik-24-6005/rashi-engine`). Kathagyan keeps its own copy. Shared files have already caused risk: the CanvasTour edits for this channel touched Kathagyan's renderer.

```
rashi-engine/
  STANDARDS.md            the rulebook every AI reads (symlink as AGENTS.md / GEMINI.md / CLAUDE.md)
  config/channel.yaml     name, handles, colours, voice id, music, publish times, disclosure text, CTA lines
  data/
    gochar_results.json   BS 104 / PD 26 per planet per house (from gochar_results_BS104_PD26.md): the ONLY allowed results
    festivals/2027-01.json  festival dates verified by a person each month (Drik + second source)
    phrase_bank.json      approved Hindi lines per format (hooks, care wording, CTA)
  sky/                    pyswisseph: transits, daily Moon, stations, houses (rashi_house, rashi_near_sky, rashi_transits)
  planner/                monthly build.py (generalised from month_01) → plan.json + ideas.md + daily_plan.md
  formats/                one folder per format: script template, props builder, cover spec, kit template
    daily_dial/  sky_news/  rashi_single/  festival/  weekly/  explainer/
  writer/                 prompts + JSON schema for the AI (only for festival, explainer, hook variants)
  gates/                  automatic checks (see §4)
  render/
    studio/               Remotion subset: CanvasTour (yantra), fonts, frames.mjs, render script
    voice/                voice engine + hi_katha_normal voice files (check the licence for server use)
    music/                desi_tanpura_yaman.mp3 (+ 2–3 more original loops so it doesn't feel repetitive)
    covers/  kit/         render_covers + make_youtube_kit (rebranded)
  publish/                YouTube Data API + Instagram Graph API uploaders, scheduled
  runs/<date>/<id>/       manifest.json, script, audio, mp4, covers, kit, gate report, logs
  golden/                 the reference video + expected outputs for regression tests
```

Files to copy from the current repo:
- **Docs and plans:** `strategy/*`
- **Sky tools:** `tools/scripts/rashi_*.py`
- **Canvas, voice and kit tools:** `canvas_kit.py`, `make_voiceover_v2.py`, `voice_engine.py`, `lint_katha_script.py` (fork it as `lint_rashi.py`), `render_covers.py`, `make_youtube_kit.py`
- **Remotion:** `studio/` (only CanvasTour + what it imports + scripts/frames.mjs)
- **Assets:** the music file, the voice assets
- **Videos and brand:** `videos/*`
- **Python deps:** `tools/astro_venv` → `requirements.txt`

## 3. One item, one state machine

`planned → facts_resolved → script_drafted → script_gated → voiced → rendered → visual_gated → kit_made → awaiting_approval → scheduled → published`

- One command: `rashi make <ID>` (for example `rashi make S0-02`). It runs the steps and writes `runs/…/manifest.json`. A failed gate stops the item, writes the reason, and moves to the next item.
- A daily job runs at about 01:00: it builds everything due in the next 3 days, so morning items are ready ahead.
- News items (category B/C) are added to the plan by a person or the AI. They still pass the same gates.

## 4. Gates (the part that keeps the standard)

| Gate | Checks | Fails if |
|---|---|---|
| **fact** | Every number, date, time, rashi name and house in the script and kit | anything is not in the item's fact pack |
| **source** | Every "फल" sentence | it doesn't map to a `gochar_results.json` entry. Retrograde-specific results are always rejected. |
| **wording** | Lint rules: "मान्यता है / परंपरा में" for folk beliefs, care wording for bad houses, banned words (मृत्यु, गारंटी, पक्का होगा…) | any rule is broken |
| **standard lines** | The "जन्म-कुंडली से ही पक्का" line is spoken, the AI disclosure is in the kit, a share/save/subscribe CTA is present, no "comment" ask | any is missing |
| **brand** | Channel name and handles come from channel.yaml | "Kathagyan" or any wrong handle appears |
| **length/audio** | Duration per format, loudness −16 ±1 LUFS, no clipping | out of range |
| **visual** | Stills at fixed beats: OCR the text and compare it to the script; check that text boxes don't overlap or run off the safe area | mismatch or overlap |
| **kit** | Description 3000–4000 characters, tags ≤ 490, Instagram caption 900–1500 with 5 hashtags | out of range |
| **dup** | Same title or hook as the last 30 days | duplicate |

## 5. Where the other AI fits

- It reads `STANDARDS.md` and the format's prompt. It receives `{fact_pack, phrase_bank, template}`. It returns **JSON matching a schema**, not free text.
- It writes only: hook variants, the "why" sentence, festival and explainer narration, and title/description variants.
- If it fails a gate, the error is fed back once for a retry. A second failure goes to a person.
- Any tool works this way (GPT, Gemini, a local model). Changing tools doesn't change quality, because the gates decide.

## 6. Server: what to watch

- **Voice:** the current TTS runs on a Mac (Apple GPU). On a Linux server it needs an NVIDIA GPU, or keep a Mac mini at home as the render worker. Check that the voice model's licence allows server and commercial use.
- **Render:** Remotion needs Chrome and ffmpeg. That's fine in Docker on Linux. Pin the Node and Remotion versions.
- **Cheapest start:** this Mac (or a Mac mini) with a scheduled job (`launchd`) and the existing job queue. Move to the cloud only once the pipeline runs a week without a person fixing things.
- **Festival dates:** Drik Panchang has no API, so a person verifies `data/festivals/<month>.json` once a month (about 30 min). Planet positions stay fully automatic.

## 7. Publishing APIs: limits to plan for (check the current docs before building)

- **YouTube Data API:**
  - An upload uses a large share of the default daily quota (about 1,600 of 10,000 units), so 5–6 uploads a day is near the limit. Request a quota increase early.
  - Projects that haven't passed Google's API audit can upload **only as private**, so apply for the audit.
  - Use `publishAt` for scheduling. Set the altered/synthetic-content disclosure field.
- **Instagram:** Reels publishing needs a Business/Creator account linked to a Facebook Page, plus Meta app review. There is a daily posting limit through the API. The "AI info" label may need to be set by hand, so check this.
- Until the APIs are approved: the pipeline prepares everything, and a person uploads with the ready kit (as today).

## 8. Order of work

| Phase | What | Output |
|---|---|---|
| 0 | Decide the channel name, icon, accounts and server choice; create the API projects (approvals take time) | config/channel.yaml |
| 1 | New repo, copy the deps, `STANDARDS.md`, data JSONs, rebrand the kit and covers | repo that renders the golden sample |
| 2 | Build the 5 format templates + gates + `rashi make <ID>`; re-make the वृषभ video as the golden sample | one-command builds |
| 3 | Run 1 week by hand: 5 a day, a person reviews each one; fix what the gates miss | proven standard |
| 4 | Approval page (or extend Video Studio) + scheduler + uploaders | automated daily run |
| 5 | Optional: move to a cloud server (Docker, GPU for voice) | hands-off |
