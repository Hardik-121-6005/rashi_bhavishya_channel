# Instagram (`@grah_rashi`) Upload, Timing & Viral Caption Strategy

## 1. Account & Credentials
- **Handle:** `@grah_rashi` (`Grah Rashi Future`)
- **IG User ID:** `17841458074982751`
- **Credentials file:** `config/instagram.json` (gitignored; never commit)
- **CLI helper:** `tools/scripts/ig_tool.py`

## 2. Daily Date-Wise Upload Timing Plan
- **Plan file:** `strategy/month_01_2026-12-12_to_2027-01-14/daily_timings_plan.md`
- **Rule on generation:**
  1. When generating the **first** video for a target date (`YYYY-MM-DD`), run:
     `python3 tools/scripts/ig_tool.py plan-day <YYYY-MM-DD> <slug1> <slug2> ...`
     This adds all planned videos for that date with their IST upload slots.
  2. When generating subsequent videos for the **same** date, `plan-day` detects the date header already exists and skips re-adding.
  3. When asked for "next generation", check `videos/` and `daily_timings_plan.md` to see where generation stopped, and generate the next date's videos in order.
  4. **Mark generated videos:** Whenever a video is generated, mark it as `generated` in `daily_plan.md` (and update its status in `daily_timings_plan.md`).

### Optimal IST Slots (India Astrology / Rashifal Niche)
Based on Indian audience behavior for spiritual/astrology Reels and competitor benchmarks:
- **Slot 1 — 07:30 IST:** Morning alignment (horoscope/transit check before work/commute)
- **Slot 2 — 09:00 IST:** Late morning routine
- **Slot 3 — 13:00 IST:** Midday lunch-break scroll
- **Slot 4 — 18:45 IST:** Primary evening wind-down peak (6:30–9:30 PM IST is highest engagement for astrology)
- **Slot 5 — 20:30 IST:** Prime night reflective window
- **Slot 6 — 21:45 IST:** Overflow slot on big sky days (6+ videos)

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
