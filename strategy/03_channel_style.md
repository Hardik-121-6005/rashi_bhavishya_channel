# राशि-भविष्य channel: style ("ग्रह-यंत्र" look)

> This is the design idea. What every video actually uses is fixed in `05_fixed_video_style.md` and `tools/scripts/yantra_template.py`; where they differ (one thumbnail, music −24 LUFS steady), 05 wins.

A separate channel from Kathagyan. Kathagyan has a warm parchment look (maps, diyas). This channel looks like a **brass astrolabe at night**. Viewers should recognise it from one frame, before they read anything.

Preview: `style/sheet.jpg`. The frames are `turn.png`, `dial.png` and `card.png`, built from `_style/style_props.py`.

## 1. Signature move: the rashi dial

- Every video opens on the **dial**: 12 coloured sectors in an engraved brass ring, with a pointer at the top.
- The dial **spins until the viewer's rashi is under the pointer**: "आपकी राशि: सिंह".
  - This is the moment that makes it personal. It replaces the plain title card that most rashi pages use.
- Planets sit outside the ring as **brass coins** with a kundli letter (सू चं मं बु गु शु श रा के).
  - Coins in the same sign fan out side by side.
  - A coin with `hot` glows; this is the planet the video is about.
- Coins can arrive (`at`) and leave (`until`). A planet changing sign = its coin slides to the new sector.
- Code: CanvasTour node `kind: "dial"` with `hiTrack: [[frame, rashiIdx], …]` and `planets: [{t, sign, at?, until?, hot?}]`.

## 2. Colour

| Use | Value |
|---|---|
| Background | `#05071a` → `#0e1236` → `#1a1b48`, faint milky-way band, slow stars (theme `yantra`) |
| Brass (frames, coins, ticks) | `#d6a756` |
| Text on dark | `#f6ead0`; highlight `#e9bf6a` |
| 12 rashi colours (मेष → मीन) | `#d9483b #3f9a5b #e0b23a #c9d6e3 #e8892f #6dbf8a #5b8fd6 #a8355a #d4a017 #7d8296 #2fa3b5 #8d6cc9` |

A video about one rashi uses that rashi's colour for:
- the hub name
- the cover accent
- the thumbnail stripe

## 3. Type

- **Rozha One**: titles, rashi names, numbers on covers.
- **Kalam** (bold): kicker, sub-lines, card lines. This is the handwritten "पंडित जी की पर्ची" feel.

## 4. Pieces (look: "yantra")

- **Brass plaque banner** (top):
  - dark glass, brass frame with 4 rivets
  - Kalam kicker (राशि-भविष्य / शास्त्र / तारीख़)
  - Rozha title, Kalam sub-line with the date range
- **Palm-leaf card** (ताड़पत्र): for **every scripture quote**.
  - Title = source + chapter (बृहत्संहिता 104 / फलदीपिका 26).
  - At most 2 lines.
  - Opens above the dial; the camera pulls back (z 0.72) so the dial stays fully visible.
- **Screen text** under the dial: the exact date + time (Rozha, brass) and one Kalam line.
- **Kundli** (North Indian चंद्र कुंडली): used in single-rashi videos to show the house count. Drawn by `tools/scripts/yantra_template.py` (fixed; see `05_fixed_video_style.md`).

## 5. Sound

- Music: `desi_tanpura_yaman` at −20 LUFS under the voice, final mix around −16 LUFS.
- Voice: `hi_katha_normal` with R9 pacing (calm, not a news-reader voice).
- One soft bell when the pointer lands on the rashi.

## 6. Formats

| Code | What | Length | Dial use |
|---|---|---|---|
| **D** | Sky event, all 12 rashis ("गुरु वक्री: आपकी राशि पर") | 60–90 s | spins through the rashis in groups: favourable houses first, then "ध्यान रखें" |
| **S** | Single rashi ("सिंह राशि वालों…") | 45–75 s | lands on one rashi → kundli → book card → 3-point checklist |
| **F** | Festival clarity ("14 या 15?") | 30–60 s | small dial in a corner; date and muhurat cards up front |
| **W** | Weekly sky, every Sunday | 60–75 s | coins move day by day across the week |
| **A** (daily dial) | "आज चंद्र ___ में": 6 शुभ rashis light up | 30–45 s | Moon coin glows; favourable sectors brighten one by one |
| **K** | Explainer (चंद्र राशि कैसे जानें, वक्री क्या है…) | 45–60 s | dial as teaching board |

## 7. Covers and thumbnails

- Use a frame where the pointer has landed on the rashi and the rashi's colour fills the hub.
- Big Rozha line: the rashi name + one hook word (e.g. "सिंह · गुरु वक्री").
- The date goes in a brass pill.
- Never put the result (शुभ/अशुभ) on the cover. The viewer has to watch to find out.

## 8. Rules that do not change

- Dates come from the Swiss Ephemeris (Lahiri, IST) **and** Drik Panchang.
- Houses come from `tools/scripts/rashi_house.py` only, counted from the चंद्र राशि.
- Results are quoted only from BS 104 / PD 26. Say "मान्यता है"; never promise anything.
- Every video says: "जन्म-कुंडली देखकर ही पक्का कहा जा सकता है".
- No burned subtitles (canvas format). The AI disclosure line goes in every kit.
- Never ask viewers to comment. Share / Save / Subscribe lines are fine.

## 9. Channel name: owner to choose

| Option | Why |
|---|---|
| **ग्रह-चाल** (Grah-Chaal) | short; says "planet movement"; good handle `@grahchaal` |
| **राशि-यंत्र** (Rashi-Yantra) | matches the dial look |
| **आपकी राशि आज** | very searchable, but sounds generic |
| **आकाश-पत्र** | "letter from the sky"; poetic, matches the palm-leaf card |

Check the handle on YouTube and Instagram before deciding.
