# 2027-01-03_daily_chandra_tula · चंद्र तुला में (3 जनवरी) · fact check

Checked: 2027-01-01. Publish: 2027-01-03 06:45 IST. Format: D.

| # | Claim | Source 1 (Swiss Ephemeris, Lahiri, IST / text) | Source 2 (Drik Panchang, New Delhi / other) | Status |
|---|---|---|---|---|
| 1 | 3 जनवरी 2027 = रविवार | `datetime.date(2027,1,3)` → Sunday | Drik day page https://www.drikpanchang.com/panchang/day-panchang.html?date=03/01/2027: `Sunday` | ✔ |
| 2 | चंद्र तुला में, दोपहर 3 बजे तक | swisseph: `2027-01-01 04:47 कन्या → तुला`, `2027-01-03 15:00 तुला → वृश्चिक` | Drik: `Moonsign: Tula upto 03:00 PM` (3 Jan) | ✔ the plan row said the whole day: corrected in voice, screen and text |
| 3 | शुभ (1, 3, 6, 7, 10, 11): मेष (7), वृषभ (6), सिंह (3), तुला (1), धनु (11), मकर (10) | `rashi_house.py तुला` | BS 104.4 · PD 26.2 | ✔ |
| 4 | संयम: मिथुन (5), कर्क (4), कन्या (2), वृश्चिक (12), कुंभ (9), मीन (8) | `rashi_house.py तुला` | remaining houses | ✔ |
| 5 | बृहत्संहिता 104.4: चंद्र 1, 3, 6, 7, 10, 11 में शुभ | BS 104.4 | `strategy/gochar_results_BS104_PD26.md` | ✔ |
| 6 | फलदीपिका 26.12: सातवें में सुख, ग्यारहवें में आनंद | PD 26.12: `(7) happiness`, `(11) joy` | `strategy/gochar_results_BS104_PD26.md` | ✔ |
| 7 | एकादशी तिथि 2 Jan 2:24 PM – 3 Jan 4:08 PM, सफला एकादशी व्रत 3 जनवरी (upload text) | swisseph: `01-02 14:24`, `01-03 16:08` | Drik Ekadashi dates 2027 (https://www.drikpanchang.com/vrats/ekadashidates.html?year=2027): `Begins - 02:24 PM, Jan 02`, `Ends - 04:08 PM, Jan 03` | ✔ |
| 8 | चंद्र लगभग सवा दो दिन में राशि बदलते हैं (explain) | sidereal month 27.3 days / 12 ≈ 2.28 days | ephemeris: 1 Jan 04:47 → 3 Jan 15:00 | ✔ |
| 9 | चंद्र राशि / सूर्य राशि का अर्थ और घर गिनने का तरीक़ा (explain, FAQ) | definition; the count is the one in `rashi_house.py` | STANDARDS.md §2 (count from the चंद्र राशि) | ✔ |
| 10 | Standard line: जन्म-कुंडली देखकर ही पक्का कहा जा सकता है | channel rule | — | ✔ |
| 11 | Dial coins (all planets) | `sky.json` from `rashi_sky.py` at `2027-01-03 06:00` | drawing only | ✔ |

No promise, no death/illness wording.
