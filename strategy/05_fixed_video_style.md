# 05 · The fixed video style (one look, every video)

**Owner decision, 2026-12-11:** this channel does not try a new style, theme or design per video.
- Every video has the **same look, the same scene order, the same thumbnail layout and the same upload-text layout**.
- Only the facts and the words change.
- A final video folder holds **only 3 files**.

The look is not described here for a person or an AI to redraw each time. It is **code**: `tools/scripts/yantra_template.py`. Every video goes through it.
- A video folder never has its own layout code. No `make_canvas.py`, no `build_script.py`, no `covers.json`.
- So the style cannot drift, whichever tool makes the video (Antigravity, Claude, a person).

If this file and `03_channel_style.md` disagree, **this file wins**. `03` is the design idea; this file and the template are what ships.

---

## 1. Folders: what goes where

| Folder | Holds | Who writes it |
|---|---|---|
| `videos/<date>_<slug>/` | **Exactly 3 files:** `video.mp4`, `thumbnail.jpg`, `content.txt`. Nothing else, ever | Only the `finish` step |
| `work/<date>_<slug>/` | `brief.json` + `fact_check.md` (hand-written), plus everything the steps make: script, voice, stills, props, kit | You write the 2 files; the steps write the rest |
| `templates/` | `brief_S.example.json`, `fact_check_S.example.md`: copy these to start a video | Owner only |
| `videos/2027-06-03_vrishabh_sadesati/` | **Reference video**: the first video as a finished 3-file folder (Kathagyan name removed, old look, 96 s) | done |
| `reference/2027-06-03_vrishabh_sadesati/` | Its source files. For reading only. Never copy its look | – |

- `<date>` = the publish date (`YYYY-MM-DD`). `<slug>` = lowercase latin, e.g. `2026-12-13_mesh_shani_margi`.
- `finish` refuses to write into a `videos/` folder that holds any other file.
- After the owner approves (or posts) a video, `./make_video.sh work/<…> clean` deletes the build files. It keeps `brief.json` and `fact_check.md`, so the video can be rebuilt.

### `content.txt` (one file to copy from)

Sections, in this order, each under a `====` heading:
1. **TITLE (paste this)**
2. **OTHER TITLE OPTIONS** (4 more)
3. **DESCRIPTION** (paste as-is; the hashtags are already at its end)
4. **HASHTAGS** (YouTube)
5. **KEYWORDS / TAGS** (for the YouTube Tags box)
6. **INSTAGRAM CAPTION** (with exactly 5 hashtags)
7. **WHEN POSTING** (turn on the AI label)

The subtitle file is not uploaded (the channel's videos have no subtitles). It stays in `work/`.

---

## 2. What is locked (the same in every video)

These all live in `yantra_template.py` (and in the renderer `studio/src/engine/canvas/CanvasTour.tsx`, `ShortCover.tsx`). Changing any of them changes the whole channel, so only the owner may approve it.

| Part | Locked value |
|---|---|
| Format | Portrait 1080×1920, 30 fps, Shorts / Reels |
| Look | theme + look `yantra`: night-blue sky with stars, brass `#d6a756`, text `#f6ead0`, highlight `#e9bf6a`, 12 rashi colours |
| Fonts | Rozha One (titles, dates, numbers), Kalam bold (kickers, sub-lines, card lines) |
| Voice | `hi_katha_normal`, katha style, speed 0.98, R9 pacing (gap_scale 3.6, gaps 0.26 / 0.6 / 0.9, scene gap 1.5) |
| Music | `desi_tanpura_yaman`, −24 LUFS, **steady** (`duck: none`); final mix about −16 LUFS |
| Subtitles | none burned in |
| Scene order | intro → chaal → ghar → (mod) → shastra → kadam (§3) |
| Stage labels (spoken) | "{ग्रह} की चाल।" · "आपकी कुंडली में।" · "पर एक मोड़ है।" · "शास्त्र क्या कहते हैं?" · "आपका पहला कदम।" |
| Closing lines (spoken) | "याद रखिए, जन्म-कुंडली देखकर ही पक्का कहा जा सकता है।" then "जिस {राशि} राशि वाले को, ये जानना चाहिए, उसे ये वीडियो ज़रूर भेजिए।" |
| Planet coins on the dial | Computed from the Swiss Ephemeris at `sky_at` (`tools/scripts/rashi_sky.py`), never typed by hand |
| House numbers | From `rashi_house.py`. The template refuses a script that speaks any other house number |
| Thumbnail | One image (§5) |
| Upload text | Fixed order and fixed lines (§6) |
| Length | 45–75 s (`finish` refuses anything else) |

The template adds the stage labels and the two closing lines. **Do not write them in the brief.**

---

## 3. Format S (single rashi): scene by scene

| Scene | Voice (from the brief) | Picture (fixed, made by the template) |
|---|---|---|
| `intro` | 2–3 lines: hook with rashi + date + a question | The **dial spins** until the viewer's rashi is under the pointer. Brass banner: kicker "राशि-भविष्य", title "{राशि} राशि", sub = `intro_sub`. Under the dial: `event.date` (Rozha, brass) + `event.what` (Kalam) |
| `chaal` | label + 2 lines: where the planet is / goes, and the house | The same dial. The topic planet's coin glows; if it changes sign, the coin moves to the new sign on the line set by `move_line`. Under the dial: "{ग्रह}: {from} → {to}" + "चंद्र राशि से घर: N" |
| `ghar` | label + 2 lines: the house, as tradition | North-Indian **चंद्र कुंडली**, the viewer's rashi in house 1 "(आप)". A brass planet coin sits in the house; that house fills with brass. `also_houses` fill lightly. Caption "{ग्रह}: आपसे घर N" |
| `mod` (optional) | label + 2–4 lines: later dates | Vertical brass timeline, one row per `timeline` entry |
| `shastra` | label + **exactly one line per quote** (1–2 quotes) | The camera pulls back. A **palm-leaf card** (ताड़पत्र) opens above the dial: title = verse ("बृहत्संहिता 104.45"), at most 2 short lines. The second quote swaps the card on the second line |
| `kadam` | label + 3 lines: one step each (+ the fixed closing lines) | 3 **brass plaques** (`steps`), then "जन्म-कुंडली से ही पक्का" and "किसी {राशि} राशि वाले को भेजिए" |

Reference frames: `style/sheet.jpg` (dial, banner, card).

---

## 4. The brief (`work/<date>_<slug>/brief.json`)

Start from `templates/brief_S.example.json`. Every field below is checked by `build`, which stops on any mistake.

| Field | Rule |
|---|---|
| `format` | `"S"`. Other formats (D, F, W, A, K) have **no template yet**: do not make them, ask the owner |
| `id` | The plan ID from `strategy/month_…/daily_plan.md` (e.g. `S0-01`) |
| `publish` | Must equal the folder date |
| `rashi`, `from`, `to` | Rashi names exactly as in `rashi_house.R` (मेष … मीन). `from` = `to` for a station (मार्गी/वक्री) |
| `planet` | सूर्य चंद्र मंगल बुध गुरु शुक्र शनि राहु (no केतु: the texts give no Ketu list) |
| `sky_at` | `"YYYY-MM-DD HH:MM"` IST for the dial. Default: publish date 06:00. The ephemeris must put `planet` in `from` or `to` then |
| `event` | `{"date": "11 दिसंबर 2026", "what": "शनि मार्गी · मीन में"}`: screen text, digits allowed |
| `intro_sub` | Banner sub-line, ≤ 36 characters |
| `also_houses` | Any house number the script speaks besides `from`/`to` (e.g. `[1]`). Must be in the fact check |
| `lines` | `intro`, `chaal`, `ghar`, `shastra`, `kadam` (+ `mod`). Each line `[text, mood, pause]`. R1–R9 writing rules (STANDARDS §3). No labels, no closing lines |
| `move_line` | Optional: which `chaal` line (0-based) moves the coin. Default 1 |
| `timeline` | Needed with `mod`: 2–4 `{date, text}` rows. `mod_title` = banner title |
| `quotes` | 1–2 `{src, lines}`. `src` = "बृहत्संहिता 104.N" / "फलदीपिका 26.N" with N a verse **about that planet** in `gochar_results_BS104_PD26.md` (checked). `lines`: 1–2, each ≤ 34 characters |
| `steps` | Exactly 3 `{title, sub}` (plaques) |
| `kadam_sub` | Banner sub-line in `kadam` (default: the event date) |
| `thumb` | `{hook, date}`: 1–2 hook words + a short date. Never शुभ/अशुभ/लाभ/नुकसान |
| `upload` | `titles` (exactly 5, ≤ 100 chars, `[Hindi hook + rashi + date] \| [English search]`), `hook` (2 lines), `explain`, `faq` (5–7 `{q, a}`, every answer in the fact check), `step`, `english_keywords`, `hashtags` (≤ 14; `#Shorts` is added), `tags` (≤ 500 chars in all), `instagram` `{caption, hashtags: exactly 5}` |

**Forbidden anywhere in the brief** (the build stops): मृत्यु, मौत, प्राण, होगा ही, पक्का मिलेगा/होगा, गारंटी है, कमेंट/comment, Kathagyan/कथाज्ञान.

---

## 5. Thumbnail (one per video)

- Brass "yantra" palette.
- The picture is the landed dial with today's coins.
- Kicker pill: "राशि-भविष्य" (+ " · {channel name}" once `config/channel.json` has it).
- Big white Rozha line: "{राशि} राशि". Brass box: the `thumb.hook`. Brass pill at the bottom: `thumb.date`.
- Never the result (शुभ/अशुभ).

## 6. Upload text (fixed order, built from the brief)

The description is built in this order:
1. `hook`
2. 📖 `explain`
3. ❓ FAQ
4. 💡 `step`
5. 🔔 Subscribe (+ handle once set)
6. 🙏 share line
7. **AI line**
8. 📚 sources line (Swiss Ephemeris, Drik Panchang, BS 104, PD 26, "कोई गारंटी नहीं")
9. `english_keywords`
10. hashtags

The Instagram caption is your `caption`, then Save line, share line, (follow line), AI line, then the 5 hashtags.

The kit step stops on any limit warning (title > 100, description > 5000, tags > 500, > 15 hashtags, caption > 2200, ≠ 5 IG hashtags).

---

## 7. What no tool may do

- Write layout, cover or kit code inside a video folder, or copy `reference/…/make_canvas.py`.
- Edit `yantra_template.py`, `CanvasTour.tsx`, `ShortCover.tsx`, the voice or the music to make **one** video look different.
- Put any file in `videos/<date>_<slug>/` by hand.
- Make a format that has no template. Stop and ask the owner. A new format gets its own template first, in the same look.

If a story needs a picture the template cannot show, change the words, not the look. If it still does not fit, stop and ask the owner.

## 8. Status

- **Format S:** template done and tested on 2026-12-11 (stills, thumbnail, kit, finish gates, clean). The first real video will be the first full voice + render.
- **Formats D (sky event, all 12), A (daily dial), F (festival), W (weekly), K (explainer):** not built yet. They will reuse the same dial, banner, card, plaques and thumbnail.
- **Format T (trio, approved by the owner on 2026-12-19 after the trial `work/2026-12-22_budh_dhanu_agni/`):** one sky event for the 3 rashis of one element (अग्नि मेष·सिंह·धनु, पृथ्वी वृषभ·कन्या·मकर, वायु मिथुन·तुला·कुंभ, जल कर्क·वृश्चिक·मीन), so 4 videos cover all 12 instead of 12. Scenes: `intro` → `chaal` → `r1` → `r2` → `r3` → `ant`. Each `rN` has exactly 3 lines (the house, the shastra line, the step); the template adds "पहले / अब / और आख़िर में, <rashi> राशि।" before them. The dial turns to that rashi, the palm-leaf card shows `quotes[N]` on the 2nd line, `steps[N]` is screen text on the 3rd. Brief: `rashis` (3), `quotes` (3) and `steps` (3) in the same order; `steps[].title` ≤ 18, `sub` ≤ 30. Length 50–80 s. Thumbnail top line = the three names. Share line: "जिस मेष, सिंह या धनु राशि वाले को…". Example: `templates/brief_T.example.json`. Use it instead of 12 single-rashi (S) videos when one sky event touches every rashi: 4 videos cover all 12.
