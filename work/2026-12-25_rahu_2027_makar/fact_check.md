# 2026-12-25_rahu_2027_makar · राहु 2027 पूरे साल मकर में · fact check

Checked: 2026-12-25. Publish: 2026-12-25 21:00 IST. Format: D (राहु, मकर में पूरा साल 2027).

Verses checked against `strategy/gochar_results_BS104_PD26.md`: राहु केवल फलदीपिका 26.2 व 26.24 में है (BS ch.104 राहु को कवर नहीं करता)।

## Dates (two sources each)

| # | Claim | Swiss Ephemeris (Lahiri, IST) | Drik Panchang / Second source | Status |
|---|---|---|---|---|
| 1 | राहु 5 दिसंबर 2026 को मकर राशि में आए (औसत राहु) | MEAN_NODE: `2026-12-05 22:32 कुंभ → मकर` | Drik 2026 Rahu Gochar (https://www.drikpanchang.com/planet/transit/rahu-transit-date-time.html): `December 5, 2026, Saturday at 07:28 PM` | ✔ (दोनों 5 दिसंबर 2026; आवाज में मिनट नहीं) |
| 2 | पूरा साल 2027 राहु मकर में रहेंगे (कोई राशि परिवर्तन नहीं) | MEAN_NODE: `2027-01-01` व `2027-12-31` दोनों मकर; TRUE_NODE भी पूरा साल 2027 मकर | Drik 2027 Rahu Gochar (https://www.drikpanchang.com/planet/transit/rahu-transit-date-time.html?year=2027): no sign change in 2027 ("Check Rahu Transit Timing for 2028"); AstroMedha/JupiterWise confirm Makara all of 2027 | ✔ |
| 3 | अगला राशि परिवर्तन जून 2028 में (मकर → धनु) | MEAN_NODE: `2028-06-24 01:29 मकर → धनु` | JupiterWise (compared with Drik Panchang New Delhi & AstroSage): `23 June 2028` (True Node differs by ~1 month, so spoken loosely as "जून, दो हज़ार अट्ठाईस") | ✔ |
| 4 | Dial coins (all planets) | `sky.json` from `rashi_sky.py` at `2026-12-25 06:00` (राहु मकर) | drawing only | ✔ |

## Houses (only from `tools/scripts/rashi_house.py मकर`)

| # | Claim | Check |
|---|---|---|
| 5 | शुभ (घर 3, 6, 10, 11): मेष (10), सिंह (6), वृश्चिक (3), मीन (11) | `rashi_house.py मकर` + `GOOD["राहु"] = {3, 6, 10, 11}` ✔ |
| 6 | संयम (शेष 8 राशियाँ): वृषभ (9), मिथुन (8), कर्क (7), कन्या (5), तुला (4), धनु (2), मकर (1), कुंभ (12) | `rashi_house.py मकर` ✔ |

## Classical results (only from `strategy/gochar_results_BS104_PD26.md`)

| # | Line (screen + voice + FAQ) | Source (verbatim) | Status |
|---|---|---|---|
| 7 | फलदीपिका 26.2: राहु सूर्य की तरह 3, 6, 10, 11वें घर में शुभ फल देते हैं | PD 26.2: "Rahu and Ketu are similar to the Sun" (Sun good: 3, 6, 10, 11) | ✔ |
| 8 | फलदीपिका 26.24: 3, 6, 11 में सुख, 10 में लाभ; बाक़ी घरों में संयम | PD 26.24: `3 happiness · 6 happiness · 10 gain · 11 happiness`; H2/5/9 loss, H4 sorrow, H7 loss, H12 expenditure, H1/H8 care wording only | ✔ H1 व H8 की कठोर शब्दावली हटाकर केवल "सेहत और सुरक्षा का विशेष ध्यान" / "संयम" रखा गया |
| 9 | BS ch.104 राहु को कवर नहीं करता (FAQ 5) | gochar file: `(BS: not covered)` | ✔ |
| 10 | केतु की अलग सूची नहीं है, इसलिए अलग दावा नहीं (FAQ 6) | gochar file: `Ketu: no own list, so do not make Ketu claims` | ✔ |
| 11 | Standard line: जन्म-कुंडली देखकर ही पक्का कहा जा सकता है | channel rule | ✔ |

No forbidden danger wording, no promise, no retrograde-specific claims.
