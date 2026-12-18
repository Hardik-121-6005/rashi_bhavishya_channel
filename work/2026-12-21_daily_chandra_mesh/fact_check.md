# 2026-12-21_daily_chandra_mesh · चंद्र मेष में (21 दिसंबर) · fact check

Checked: 2026-12-18.

Verses (confirmed on wisdomlib 2026-12-18): BS 104.4 = favourable houses of every planet from the Moon (Moon: 3, 6, 10, 7, 1) + "All the planets produce benefic effects when they pass through the 11th house from the Moon"; BS 104.8 = Moon H1–4, 104.9 = H5–8, 104.10 = H9–12. PD 26.12 = Moon H1–12 one-word list ((7) happiness, (11) joy).

| # | Claim | Swiss Ephemeris (Lahiri, IST) | Drik Panchang (New Delhi) | Status |
|---|---|---|---|---|
| 1 | 21 दिसंबर 2026 को शाम 6:36 तक चंद्र मेष में, फिर वृषभ में | `rashi_sky.py 2026-12-21 06:00` → मेष 22.33°; sign change मेष → वृषभ 2026-12-21 18:36:15 (swisseph bisection) | Drik day page 21/12/2026: "Moonsign: Mesha upto 06:36 PM" | ✔ |
| 2 | 21 दिसंबर 2026 = सोमवार | calendar: `datetime.date(2026,12,21)` → Monday | Drik day page 21/12/2026: "Somawara" | ✔ |
| 3 | शुभ (घर 1, 3, 6, 7, 10, 11): मेष (1), मिथुन (11), कर्क (10), तुला (7), वृश्चिक (6), कुंभ (3) | `rashi_house.py मेष` | BS 104.4 (Moon 1, 3, 6, 7, 10 + all planets 11) | ✔ |
| 4 | संयम: वृषभ (12), सिंह (9), कन्या (8), धनु (5), मकर (4), मीन (2) | `rashi_house.py मेष` | remaining houses | ✔ |
| 5 | बृहत्संहिता 104.4: चंद्र 1, 3, 6, 7, 10, 11 में शुभ | BS 104.4 (wisdomlib) | `gochar_results_BS104_PD26.md` (favourable-houses table) | ✔ |
| 6 | फलदीपिका 26.12: सातवें चंद्र सुख (happiness), ग्यारहवें आनंद (joy) | PD 26.12 (wisdomlib: "(7) happiness … (11) joy") | `gochar_results_BS104_PD26.md` | ✔ |
| 7 | Dial coins (all planets) | `sky.json` from `rashi_sky.py` at `2026-12-21 06:00` | not needed (drawing only) | ✔ |
