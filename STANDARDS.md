# STANDARDS: राशि-भविष्य channel

**This file is the rulebook.** Any AI tool or person making a video for this channel reads it first, all the way through.
`AGENTS.md`, `CLAUDE.md` and `GEMINI.md` are links to this file, so every tool finds it.

If this file and another doc disagree, this file wins. If you need to break a rule, stop and ask the owner.

- **One fixed style (owner, 2026-12-11).** Every video has the same look, scene order, thumbnail and upload-text layout. They come from **one template**, `tools/scripts/yantra_template.py`. Full spec: `strategy/05_fixed_video_style.md`.
- **A video = 2 hand-written files.** Write `work/<date>_<slug>/brief.json` (from `templates/brief_S.example.json`) and `fact_check.md` (from `templates/fact_check_S.example.md`). The steps make everything else.
- **A final video folder = 3 files.** `videos/<date>_<slug>/` holds exactly `video.mp4`, `thumbnail.jpg`, `content.txt` (title, description, hashtags, keywords, Instagram caption). Nothing else.
- **Folder map and setup:** `README.md`.
- **Order of work (stages S0–S7):** `workflow/README.md`: S1–S2 in the AI chat, S3–S7 automatic (GitHub). It adds stages and checks around this rulebook and changes no rule. **Replies while making a video:** `workflow/RESPONSE_FORMAT.md`.
- **Short mobile commands (always follow `workflow/MOBILE_COMMANDS.md`):**
  - **`continue generation`** → sync `main`, **first** check/start GitHub Actions for any already-pending future briefs (never run voice/render in Antigravity), **then** prepare the next 3 days of unmade topics/facts/scripts/`publish_at`, validate (`plan_times.py`, `build`, `lint`), push to `main`, and start workflow if scope exists.
  - **`only finish workflow`** → do **not** create new topics/scripts; only audit pending briefs (ready / expired / failed) and trigger GitHub Actions up to max safe parallelism.

---

## 1. What this channel is

- A **separate** channel from Kathagyan. It shares no name, handle or hashtag with Kathagyan.
- The channel name is **not chosen yet**. Until it is, write `{CHANNEL}` / `{HANDLE}` in kits and covers. Never write "Kathagyan", "कथाज्ञान" or "@kathagyan".
- Topic: राशि-भविष्य from real planet movement (गोचर). Every claim comes from ephemeris data plus two classical texts.
- Language: **Hindi only.** Write in Devanagari. English appears only in the keyword parts of titles and tags.
- Cadence: **at least 5 videos a day**, more on big sky days. The plan is in `strategy/month_01_2026-12-12_to_2027-01-14/daily_plan.md`.

## 2. Facts: the rules that never bend

| Claim type | Allowed source | How |
|---|---|---|
| Date / time of a planet's sign change, retrograde or direct station | Swiss Ephemeris (sidereal **Lahiri**, **IST**) **and** Drik Panchang (New Delhi) | `tools/astro_venv/bin/python -I tools/scripts/rashi_transits.py`, `rashi_saturn_ingress.py`, `rashi_near_sky.py`; then check Drik by hand |
| House of a planet for a rashi | Counted from the **चंद्र राशि** (Moon sign) | `tools/scripts/rashi_house.py` **only**. Never count by hand: the sample's first draft got a house wrong this way |
| Result of a planet in a house | **Brihat Samhita ch. 104** and **Phaladeepika ch. 26** only | `strategy/gochar_results_BS104_PD26.md` (verbatim quotes and verse numbers). Nothing else |
| Festival date / muhurat | Drik Panchang + one second source | A person checks it each month |
| Folk belief (remedy, deity, tradition) | none needed | Say it as a belief: **"मान्यता है कि…"** or **"परंपरा में…"** |

Hard rules:
1. **Two sources** for every date. If only one source exists, write that in the fact check and speak the claim loosely (the sample says "2034 तक", not an exact day).
2. **Never** claim a retrograde-specific result. Neither text has one.
3. **Never** put "danger to life" (PD 26 sl. 33) or any death/illness prediction on screen or in the voice.
4. **Never promise.** No "होगा ही", no "पक्का मिलेगा". Results are what a named text says.
5. Every video says (spoken): **"जन्म-कुंडली देखकर ही पक्का कहा जा सकता है"** (or a close variant).
6. Favourable houses (from the Moon), used for "शुभ" groups:
   Sun 3 6 10 11 · Moon 1 3 6 7 10 11 · Mars 3 6 11 · Mercury 2 4 6 8 10 11 · Jupiter 2 5 7 9 11 ·
   Venus all except 6 7 10 · Saturn 3 6 11 · Rahu 3 6 10 11. Conflicts between the texts (Mars H10, Venus H12) are listed in the gochar file; say "ग्रंथों में मतभेद है" there.
7. Every video folder has a `fact_check.md` with one row per claim: the claim, source 1, source 2, status. Copy the sample's table layout.

## 3. Script (the `lines` of brief.json)

You write the spoken lines in `brief.json` → `lines`, one list per scene. One line = one voice take: `[text, mood, pause]`.
The template turns them into `script_short.json`. It adds the stage labels (R9) and the two closing lines (the जन्म-कुंडली line, the share line) itself: **do not write those**.

**Structure of a single-rashi video (format S), fixed:**

| Scene | Job | Example line |
|---|---|---|
| `intro` | Hook: name the rashi, the date, a question | "मेष राशि वालों, // शनि अब सीधे चल रहे हैं।" |
| `chaal` | Where the planet is now → where it goes, with the house | "और मीन, // मेष से बारहवाँ घर है।" |
| `ghar` | The house in the चंद्र कुंडली, as tradition | "मान्यता है कि यहीं से, // साढ़ेसाती शुरू होती है।" |
| `mod` (optional) | The twist: a later date | "तीन जून, दो हज़ार सत्ताईस को, // शनि मेष में आएँगे।" |
| `shastra` | What the two books say, by name: one line per quote | "वराहमिहिर की बृहत्संहिता, // बारहवें शनि को, दुख का समय बताती है।" |
| `kadam` | 3 practical steps / beliefs (the closing lines are added) | "मान्यता है कि हनुमान जी की भक्ति, // शनि के समय में सहारा देती है।" |

**Writing rules** (full text: `strategy/inherited_rules/06_script_and_voice_rules.md`):
- **R1** Open on the hook, never on an attribution.
- **R2** An attribution is a full clause with "कि": "मान्यता है कि…" ✓, "मान्यता है, …" ✗.
- **R3** Transitions ("चलिए", "आइए") start their own line, after a long pause (≈0.9 s).
- **R4** At most 40 % of lines in mood `narrate`. Moods: narrate, warm, soft, suspense, dramatic, surprise, reflect, cta…
- **R5** Punctuation is acting: `?` on real questions, `!` on the wonder line, ` // ` for one held beat inside a line.
- **R6** Vary pauses: ≈0.3 flowing, ≈0.6 after a reveal, ≈0.9 before a new stage.
- **R9** Every new stage starts with a short label line (mood suspense, pause 0.5): "शनि की चाल।", "शास्त्र क्या कहते हैं?". One idea per line.
- Numbers and dates are **spoken in words**: "तीन जून, दो हज़ार सत्ताईस". Screen text uses digits ("3 जून 2027").
- Ordinals: पहला/दूसरा/तीसरा… बारहवाँ; oblique पहले/दूसरे… बारहवें. Never "3वाँ".
- **Never ask viewers to comment.** Share / Save / Subscribe / Follow are fine.
- End with the share line ("जिसे … जानना चाहिए, उसे ये वीडियो ज़रूर भेजिए").

**Fixed voice and timing settings.** The template writes these into every script; never change them for one video. These are the approved R9 values:

```json
"tts_engine": "omnivoice", "voice_id": "hi_katha_normal", "style": "katha", "lang": "hi",
"speed": 0.98, "guidance": 2.0, "gap_scale": 3.6, "polish": "clean",
"humanize": {"speed_jitter": 0.02, "pause_jitter": 0.05},
"gap_line": 0.26, "gap_chapter": 0.6, "gap_scene": 0.9, "beat": 0.55, "lead_in_sec": 0.5, "tail_sec": 2.0,
"music": {"file": "music/generated/desi_tanpura_yaman.mp3", "lufs": -24, "duck": "none"},
"captions": {"style": "none"}, "storytelling": "canvas_tour", "format": "portrait",
"renders": [{"format": "portrait", "res": "1080p"}], "audio_dir": "audio_short"
```
Scene `gap_before`: 0.3 for the first scene, **1.5** for every new stage.

**Music is steady** (owner 2026-12-11): `"duck": "none"` keeps the music at one fixed low level. It must never rise and fall with the voice.

- **Voice:** `hi_katha_normal` is an original designed voice, **not a clone of any person**. It is the only voice in `voice_samples/voices.json`. Do not add a cloned voice.
- **Lint:** `tools/scripts/lint_katha_script.py` runs inside the voice step and stops on any ERROR. Fix every error, and read every WARN.

## 4. Look (theme "yantra"): FIXED, drawn by `tools/scripts/yantra_template.py`

The look is code, not a description to redraw. Never write layout code for a video, and never change the template for one video. Design idea: `strategy/03_channel_style.md`. What ships: `strategy/05_fixed_video_style.md`.

- **Brass astrolabe at night.** Background `#05071a → #0e1236 → #1a1b48`; brass `#d6a756`; text `#f6ead0`, highlight `#e9bf6a`.
- **12 rashi colours** (मेष→मीन): `#d9483b #3f9a5b #e0b23a #c9d6e3 #e8892f #6dbf8a #5b8fd6 #a8355a #d4a017 #7d8296 #2fa3b5 #8d6cc9`.
- **Signature move:** every video opens on the **rashi dial**, which spins until the viewer's rashi is under the pointer. Planets are brass coins (सू चं मं बु गु शु श रा के); the topic planet's coin glows (`hot`).
- **Fonts:** Rozha One for titles and numbers; Kalam bold for kickers and card lines.
- **Pieces:** brass plaque banner (top); palm-leaf card (ताड़पत्र) for **every** scripture quote, titled with the verse ("बृहत्संहिता 104.45"), max 2 lines; North-Indian चंद्र कुंडली for house counts; brass plaques for the steps.
- **Planet coins** come from the ephemeris at `sky_at` (`tools/scripts/rashi_sky.py`), never by hand.
- **Screen text** never overlaps the dial or another text. Check the stills (§6).
- **No burned subtitles.** The `.srt` goes to YouTube as a separate file.
- Style frames: `style/` (`sheet.jpg`, made by `style/style_props.py`).

## 5. Thumbnail (1 per video)

- Made by the `thumb` step from the brief's `thumb` field: the landed dial, "{राशि} राशि", the hook word(s) in a brass box, the date in a brass pill, brass "yantra" palette.
- **Never put the result (शुभ/अशुभ/लाभ/नुकसान) on it** (the build refuses).
- Kicker: "राशि-भविष्य" (+ " · {channel name}" once chosen). Never "कथाज्ञान".
- Output: `work/<…>/upload/short/thumbnail.jpg` → `videos/<…>/thumbnail.jpg`.

## 6. Checks before a video counts as done

Most checks are automatic: the step stops with `STOP: …` and the reason. Rows marked **look** need a person or the AI to open the images.

| # | Check | Where | Pass |
|---|---|---|---|
| 1 | Brief | `build` | All fields valid; house numbers spoken = rashi_house.py; quote verses are about that planet **and cover that rashi's house** (map `VERSE_HOUSE` in the template: Sun, Jupiter, Saturn; others still by hand); ephemeris agrees with from/to; no forbidden word |
| 2 | `fact_check.md` | you + `finish` | Every spoken and on-screen claim and every FAQ answer has a row; dates have 2 sources; no TODO / (check) / `<placeholder>` left |
| 3 | Lint | `lint` (and inside `voice`) | 0 errors; read every WARN |
| 4 | Voice words | inside `voice` (`check_voice_lines.py`) | No missing or changed words |
| 5 | Stills (**look**) | `stills` → `work/<…>/check/short/*.png` | Open every still: nothing cut off, no overlap, the dial fully visible under a card |
| 6 | Thumbnail (**look**) | `thumb` → `work/<…>/upload/short/thumbnail.jpg` | Readable, nothing covers the rashi name, no result word |
| 7 | Kit | `kit` | No WARNING (limits in §7) |
| 8 | Length | `finish` | Format S 45–75 s |
| 9 | Loudness | `finish` | Final mix −16 ± 2 LUFS |
| 10 | Brand + standard lines | `finish` | No Kathagyan / comment ask; the जन्म-कुंडली line is spoken; the AI line is in the description and caption |

## 7. Upload text (brief.json → `upload`, built into `content.txt`): full playbook in `strategy/inherited_rules/07_upload_text_playbook.md`

You write the parts in `brief.json` → `upload`. The template adds the fixed parts in a fixed order: Subscribe, share, AI line, sources, `#Shorts`, and the caption's Save/share/AI lines. Order and fields: `strategy/05_fixed_video_style.md` §6.

| Field | Limit |
|---|---|
| Title | ≤ 100 chars, hook in the first 40–50. Formula: `[Hindi hook + rashi + date] \| [English search phrase]`. Write 5 options |
| Description | ≤ 5000, aim 3000–4000. Order: hook (2 lines) → 📖 explanation → ❓ FAQ (5–7 questions in search words) → 💡 step → 🔔 Subscribe → 🙏 share → **AI line** → 📚 sources → English keyword line → hashtags |
| YouTube hashtags | ≤ 15, aim 8–10; the main 3 first; `#Shorts` for shorts |
| Tags | ≤ 500 chars, aim 450–490 |
| Instagram caption | ≤ 2200, aim 900–1500; **exactly 5 hashtags** |

- **AI line (required):** `इस वीडियो की आवाज़ और चित्र AI की मदद से बनाए गए हैं (AI narration)।` Caption: `(आवाज़ और चित्र AI की मदद से बनाए गए हैं)`. Turn on the platform AI label when posting.
- Every FAQ answer must be in `fact_check.md`. Cite verses as "बृहत्संहिता 104.4", "फलदीपिका 26.23", exactly as in the gochar file. Unverified citations are not allowed.
- **The verse must be the one for that house.** BS v.5–7, 25–31, 39–45 and PD sl.9–11, 18–20, 22–23 each cover only some houses (example: Jupiter BS 104.27 = 5th house only). Five posted videos (12–15 Dec 2026) cited the wrong verse of the right planet; `build` now stops on this for Sun, Jupiter and Saturn.
- 📚 Sources block names: Swiss Ephemeris (Lahiri), Drik Panchang, Brihat Samhita 104, Phaladeepika 26.

## 8. Making a new video (the recipe)

1. **Pick the item** from `strategy/month_01_…/daily_plan.md` (or the next month's plan). Only format **S** has a template today; for any other format, stop and ask the owner.
2. **Make the work folder:** `work/<publish-date>_<slug>/`, e.g. `work/2026-12-13_mesh_shani_margi/`. No idea numbers in the name.
3. **Facts first:** run the sky scripts, check Drik Panchang, compute houses with `rashi_house.py`, pick quotes from the gochar file. Then write `fact_check.md` (copy `templates/fact_check_S.example.md`).
4. **Brief:** copy `templates/brief_S.example.json` to `brief.json` and change every value. Use only facts from the fact check. Field rules: `strategy/05_fixed_video_style.md` §4.
   **The post date and time are final here** (same as the other channels: fixed at the script stage). Choose them from the slot pools in
   `tools/scripts/ig_tool.py` (`CATEGORY_SLOTS_IST`: daily 06:45, festival next day 11:00/14:30/17:15, weekly 18:45, …; never after 21:00),
   write `brief.json → publish_at`, then run `python3 -I tools/scripts/plan_times.py`: the plan row gets that time and moves to that day.
   The generate workflow schedules exactly `publish_at` and runs `plan_times.py` again, so `daily_plan.md` always shows the real post time.
   (`daily_timings_plan.md` is the old timing table: no longer the source of any time.)
5. **Build and look, before the voice:** `./make_video.sh work/<…> build`, then `lint`, then `stills`. Open every still and fix the brief until `build` and `lint` are clean and the stills look right.
6. **The rest:** `./make_video.sh work/<…> voice`, then `render`, `thumb`, `kit`, `finish`. Or run everything with `all`.
7. **Fix and re-run** only the step that stopped.
8. **Hand over:** `videos/<date>_<slug>/` (`video.mp4`, `thumbnail.jpg`, `content.txt`). No person approves before publishing (owner, 2026-12-19): the automatic checks are the gate and the video is scheduled at its `publish_at`. Only a video the owner asks to check waits for the owner. Then: `./make_video.sh work/<…> clean`.

## 9. Machine rules

- **One heavy job at a time** (voice or render). Use the queue: `tools/queue/job_runner.py` reads `tools/queue/jobs.txt` and waits while any other voice or render job runs on the machine, including Kathagyan jobs.
- Temp files go in `$TMPDIR` (`/Volumes/ExtremeSSD/HardikChitroda/.tmp_render` on the owner's Mac).
- Never kill other people's processes (the owner builds Flutter/Gradle on the same Mac).
- Never delete files without the owner's OK. (The `clean` step deletes only rebuildable build files, and only for a finished video.)
- Never put anything in `videos/` by hand: only `finish` writes there.
- Git: commit only when the owner asks. Commits use the owner's identity, with no AI co-author line.

## 10. The reference video (`videos/2027-06-03_vrishabh_sadesati/` + sources in `reference/2027-06-03_vrishabh_sadesati/`)

The first video (वृषभ: साढ़ेसाती 3 जून 2027, 96 s, made 2026-12-11) was made **before** the fixed template, in the old look with the Kathagyan brand.
- **Finished files:** `videos/2027-06-03_vrishabh_sadesati/` (`video.mp4`, `thumbnail.jpg`, `content.txt`). The Kathagyan name was removed from the banner, thumbnail and upload text on 2026-12-11 (video re-rendered with the same voice). It shows what a finished folder looks like.
- **Sources:** `reference/…/` (`fact_check.md`, script, voice). They show the standard of facts and pacing.
- It is still the old look (theme `jyotish`) and 96 s, longer than the 45–75 s rule. The owner decides whether to post it or re-make it in the yantra look.
- **Do not** copy its `make_canvas.py`, `build_script.py` or covers. **Do not** upload it.
- To make that video for real: write a format-S brief for it (publish date in May 2027) and run the template.
