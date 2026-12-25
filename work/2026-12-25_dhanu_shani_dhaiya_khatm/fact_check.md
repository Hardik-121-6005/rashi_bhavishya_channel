# 2026-12-25_dhanu_shani_dhaiya_khatm · धनु राशि: 3 जून 2027 को ढैया से राहत · fact check

Checked: 2026-12-25. Publish: 2026-12-25 19:45 IST. Format: S (शनि, मीन → मेष 3 जून 2027).

Verse numbers checked against `strategy/gochar_results_BS104_PD26.md` and `VERSE_HOUSE` in `tools/scripts/yantra_template.py`: शनि H4 → BS 104.42, PD 26.22.

## Dates (two sources each)

| # | Claim | Swiss Ephemeris (Lahiri, IST) | Drik Panchang (New Delhi) | Status |
|---|---|---|---|---|
| 1 | अभी शनि मीन राशि में हैं (25 Dec 2026 से 3 Jun 2027 तक) | `rashi_saturn_ingress.py`: `2025-03-29 21:44 शनि → मीन`, next change `2027-06-03 05:28` | Drik 2027 Shani Gochar (https://www.drikpanchang.com/planet/transit/shani-transit-date-time.html?year=2027): next ingress Mesha Jun 3, 2027 | ✔ |
| 2 | 3 जून 2027 सुबह शनि मीन → मेष (voice में मिनट नहीं, क्योंकि 55 मिनट अंतर) | `2027-06-03 05:28 शनि → मेष` | Drik 2027 Shani Gochar: `June 3, 2027, Thursday at 06:23 AM` | ✔ (दोनों सुबह, इसलिए आवाज में सिर्फ "तीन जून की सुबह") |
| 3 | 20 अक्टूबर 2027 सुबह शनि वक्री होकर फिर मीन में | `2027-10-20 07:12 शनि → मीन` | Drik 2027 Shani Gochar: `October 20, 2027, Wednesday at 06:05 AM↺` | ✔ |
| 4 | 23 फ़रवरी 2028 को शनि फिर मेष में | `2028-02-23 19:24 शनि → मेष` | Drik 2028 Shani Gochar (https://www.drikpanchang.com/planet/transit/shani-transit-date-time.html?year=2028): `February 23, 2028, Wednesday at 08:00 PM` | ✔ |
| 5 | Dial coins (all planets) | `sky.json` from `rashi_sky.py` at `2026-12-25 06:00` | drawing only | ✔ |

## Houses (only from `tools/scripts/rashi_house.py`)

| # | Claim | Check |
|---|---|---|
| 6 | मीन = चौथा घर from धनु | `rashi_house.py मीन` → धनु: 4 ✔ |
| 7 | मेष = पाँचवाँ घर from धनु (`also_houses: [5]`) | `rashi_house.py मेष` → धनु: 5 ✔ |

## Classical results (only from `strategy/gochar_results_BS104_PD26.md`)

| # | Line (screen + voice + FAQ) | Source (verbatim) | Status |
|---|---|---|---|
| 8 | बृहत्संहिता 104.42: चौथे शनि में मित्रों, धन और जीवनसाथी से जुड़ी दूरी/दबाव | BS 104.42 (Saturn, H4): "separated from his friends, wealth and wife" | ✔ |
| 9 | फलदीपिका 26.22: चौथे शनि में संबंधों और धन के प्रति सावधानी | PD 26.22 (Saturn, H4): "loss of wife, relation and wealth" | ✔ care wording |
| 10 | शनि के शुभ घर केवल 3, 6, 11 हैं; पाँचवाँ घर इनमें नहीं है (FAQ 6) | BS 104.4 / PD 26.2 (gochar file table): Saturn good 3, 6, 11 | ✔ |

## Tradition and care advice

| # | Line | Status |
|---|---|---|
| 11 | परंपरा में चंद्र राशि से चौथे शनि को कंटक ढैया कहते हैं | ✔ said as "परंपरा में" |
| 12 | मान्यता है कि शनिवार को हनुमान जी का स्मरण मन को धैर्य देता है | ✔ said as "मान्यता है कि" |
| 13 | परिवार और धन के फ़ैसले सोचकर लेना / 20 अक्टूबर याद रखना | ✔ practical advice, no promise |
| 14 | Standard line: जन्म-कुंडली देखकर ही पक्का कहा जा सकता है | channel rule | ✔ |

No promise, no retrograde-specific result, no death/illness wording.
