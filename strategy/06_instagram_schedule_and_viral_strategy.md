# Instagram (`@grah_rashi`) Upload, Timing & Viral Caption Strategy

## 1. Account & Credentials
- **Handle:** `@grah_rashi` (`Grah Rashi Future`)
- **IG User ID:** `17841458074982751`
- **Credentials file:** `config/instagram.json` (gitignored; never commit)
- **CLI helper:** `tools/scripts/ig_tool.py`

## 2. Daily Date-Wise Upload Timing Plan
- **Plan file:** `strategy/month_01_2026-12-12_to_2027-01-14/daily_timings_plan.md`
- **Rule on generation:**
  1. When generating the **first** video for a target date (`YYYY-MM-DD`), read **all** planned videos for that date from `daily_plan.md`, research each topic's best audience window, and **reorder/assign** them to the IST slots that fit each topic best (never assign slots blindly in the list order of `daily_plan.md` — e.g., a video listed at the bottom may belong in `07:30` or `09:00` IST if its topic is morning/devotional/daily-alignment). Run `python3 tools/scripts/ig_tool.py plan-day <YYYY-MM-DD> <slug1> <slug2> ...` in that researched slot order.
  2. When generating subsequent videos for the **same** date, `plan-day` detects the date header already exists and skips re-adding.
  3. When asked for "next generation", check `videos/` and `daily_timings_plan.md` to see where generation stopped, and generate the next date's videos in order.
  4. **Mark generated videos:** Whenever a video is generated, mark it as `generated` in `daily_plan.md` (and update its status in `daily_timings_plan.md`).

### Optimal IST Slots & Content Lifecycle Matrix (India Astrology Niche)
**Hard rule:** Never schedule any video after **21:00 IST** (Indian family/astrology viewership drops sharply after 9:30 PM). Route every video by **expiration / lifecycle category**, never blindly in list order:

| Lifecycle Category | Formats | IST Window | Why |
|---|---|---|---|
| **`daily`** (same-day expiring) | `D` (Daily Chandra Rashifal) | **06:45 IST** | Morning planning mindset (tea/commute); posting at night wastes it. |
| **`festival_same_day`** | `F` (today's fast/festival) | **08:30 IST** | Morning devotional/puja check. |
| **`festival_next_day`** | `F` (tomorrow's festival/muhurat) | **After 10:30 IST** (`11:00`, `14:30`, `17:15`) | People search & save next day's muhurat/vidhi the day before from late morning through evening. |
| **`weekly`** (7-day span) | `W` (Weekly Sky) | **18:45 IST** | Broad 12-rashi appeal in the primary evening wind-down peak. |
| **`multi_month`** (long-term Gochar) | `S` / `D` (Shani, Guru, Rahu) | **13:00**, **16:45**, **19:45**, **20:15**, **21:00 IST** | Does not expire in 1 day; lunch break & post-work/dinner relaxation yield high watch-time. |
| **`evergreen`** (conceptual) | `K` (Explainers) | **20:00 – 21:00 IST** | Viewers are relaxed and watch deeper explanations all the way through. |

## 2B. Format Selection Strategy (Matching Visuals to Content Type)
Every topic uses its dedicated format in `tools/scripts/yantra_template.py` — never force a rashi-kundali layout onto a festival or explainer:
- **`D` (`canvas_D`):** Daily Moon or 12-rashi transit overview (rashi dial lights up `शुभ` vs `संयम` groups).
- **`S` (`canvas_S`):** Single-rashi multi-month Gochar (dial → चंद्र कुंडली house count → mod timeline → बृहत्संहिता/फलदीपिका cards → 3 steps).
- **`F` (`canvas_F`):** Festival / Muhurat / Kharmas (`intro` → `tithi` panchang timeline → `arth` → `parampara` belief plaques).
- **`W` (`canvas_W`):** Weekly Sky (`intro` → `hafta` multi-day dial movement across planets & vrats → `kadam`).
- **`K` (`canvas_K`):** Panchang / Jyotish Explainer (`intro` → `samjh` step-by-step plaques → optional `shastra` rule → `kadam`).

*Note:* `S` and `D` are in `READY` in `yantra_template.py`; `F`, `W`, and `K` are already drafted in `yantra_template.py` (`canvas_F`, `canvas_W`, `canvas_K`) and should be verified with `stills` before enabling in `READY`.

*Periodic tuning:* Run `python3 tools/scripts/ig_tool.py insights` to inspect `@grah_rashi` media timestamps and likes/views once posts accumulate, and adjust slots toward the highest-performing hours.

## 3. Viral Caption & Hashtag Formula (Instagram Reels)
Must follow `STANDARDS.md` §7 (≤ 2200 chars, aim 900–1500, **exactly 5 hashtags**, **never ask for comments**, include the required AI line):
1. **3-Second Hook (Line 1–2):** Curiosity or urgency naming the rashi, planet, and date (e.g., *"मेष राशि वालों, 13 दिसंबर से शनि की चाल बदल रही है..."*).
2. **Value / Context:** 2–3 short lines summarizing the transit + house from Moon + classical text reference (Brihat Samhita 104 / Phaladeepika 26) without promising outcomes.
3. **Save / Share CTA:** *"इस रील को सेव करें और अपने [राशि] मित्रों के साथ शेयर करें।"* (No comment-bait).
4. **AI Line:** `(आवाज़ और चित्र AI की मदद से बनाए गए हैं)`
5. **5 Hashtags:** Mix of 2 broad Hindi astrology (`#rashifal #jyotish`), 1 rashi-specific (`#meshrashi`), 1 transit/topic (`#shanigochar`), 1 discovery (`#vedicastrology`).

## 4. Pre-Schedule Research Rule ("Schedule any video")
Whenever the owner asks to **schedule** a video for a given date:
1. **Topic & Timing Research First:** Analyze the video's topic (planet, rashi, transit/event, and target date/day-of-week), check `@grah_rashi` past performance (`python3 tools/scripts/ig_tool.py insights`), and pick the best IST slot for that specific topic and day.
2. **Viral Caption & Hashtag Check:** Research/refine the Instagram caption, hook, keywords, and 5 hashtags for that topic (following §3 and `STANDARDS.md` §7).
3. **Update Plan & Schedule:** Ensure the date's slot is recorded in `daily_timings_plan.md` via `plan-day`, then schedule the Reel for the requested date and chosen IST time.

## 5. Scheduling Reels & Stories via API
Instagram Graph API requires publicly accessible HTTPS URLs for `video_url` and `cover_url` (thumbnail):
- **Reel (with caption, thumbnail, and schedule):**
```bash
python3 tools/scripts/ig_tool.py upload-reel \
  --video-url "https://<public-host>/video.mp4" \
  --cover-url "https://<public-host>/thumbnail.jpg" \
  --caption-file "videos/<date>_<slug>/content.txt" \
  --schedule-iso "<YYYY-MM-DD>T18:45:00+05:30"
```
- **Story upload:**
```bash
python3 tools/scripts/ig_tool.py upload-story \
  --video-url "https://<public-host>/video.mp4"
```
- **AI-generated label:** Always include `(आवाज़ और चित्र AI की मदद से बनाए गए हैं)` in the caption, and toggle **"AI info / Made with AI"** ON in Instagram / Meta Business Suite when reviewing scheduled posts (Instagram's Graph API does not expose a public `is_ai_generated` parameter on `/media` yet).
