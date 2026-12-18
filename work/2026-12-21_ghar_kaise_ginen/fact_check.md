# 2026-12-21_ghar_kaise_ginen · घर कैसे गिनें: अपनी राशि से 1, 2, 3… · fact check

Checked: 2026-12-18. Publish 2026-12-21 20:00 IST; "जैसे, बाईस दिसंबर की सुबह, बुध धनु राशि में आएँगे" (intro) is future tense, true on 21 Dec.

Verse map used (confirmed on the wisdomlib pages linked in `strategy/gochar_results_BS104_PD26.md`, 2026-12-18):
- BS 104.4 = the general rule: "When the Sun passes through the 6th, 3rd and 10th signs from the sign occupied by the Moon at the time of birth of a person …"; also lists Mercury good in 6, 2, 4, 10, 8 and "All the planets … 11th house from the Moon".
- PD 26.17 = Mercury, all 12 houses in one sloka: "Mercury in his transit through the 12 houses reckoned from the Janma Rasi will cause in their order the following respective effects: (1) loss of wealth … (6) success … (9) impediments …".
- (PD 26.1 "calculate … from the Moon's place" says the same, but the template only accepts PD 26.2/26.6/26.17 for बुध, so 26.17 is cited.)

## The counting rule

| # | Claim | Source 1 | Source 2 | Status |
|---|---|---|---|---|
| 1 | गोचर का घर अपनी चंद्र राशि (जन्म के चंद्रमा की राशि) से गिना जाता है; चंद्र राशि = पहला घर (voice, plaques, FAQ) | BS 104.4: "from the sign occupied by the Moon at the time of birth of a person" | PD 26.17: "reckoned from the Janma Rasi"; PD 26.1: "calculate and predict from the Moon's place" | ✔ |
| 2 | फिर राशियों के क्रम में आगे गिनिए; ग्रह की राशि तक की संख्या = घर | `tools/scripts/rashi_house.py`: `house = (R.index(planet) - R.index(moon)) % 12 + 1`, R = मेष … मीन | the same count in every fact check on this channel (e.g. `rashi_house.py धनु` below) | ✔ |
| 3 | Quote card BS 104.4 "गोचर की गिनती: जन्म-चंद्र की राशि से" | BS 104.4 (row 1) | – | ✔ |
| 4 | Quote card PD 26.17 "बुध के 12 फल, जन्म-राशि से गिनकर"; voice "फलदीपिका भी बुध के बारह फल, जन्म-राशि से ही गिनती है" | PD 26.17 (row 1) | – | ✔ |

## Worked example: dates (two sources)

| # | Claim | Swiss Ephemeris (Lahiri, IST) | Drik Panchang (New Delhi) | Status |
|---|---|---|---|---|
| 5 | 22 दिसंबर 2026 की सुबह बुध धनु में (voice, intro screen "22 दिसंबर · सुबह", samjh sub-line, FAQ) | `rashi_near_sky.py` → `Tue 22 Dec 2026 07:39 · बुध → धनु` | Drik Budha transit 2026 page: "December 22, 2026, Tuesday at 07:42 AM" (Dhanu) | ✔ |
| 6 | Dial coins (pointer "बुध यहाँ" on धनु) | `sky.json` from `rashi_sky.py` at `2026-12-22 08:00` (after the ingress) | not needed (drawing only) | ✔ |

## Worked example: houses (only from `tools/scripts/rashi_house.py`)

| # | Claim | Check |
|---|---|---|
| 7 | मेष से धनु = नौवाँ घर (मेष 1 … धनु 9) | `rashi_house.py धनु` → मेष: 9 ✔ |
| 8 | कर्क से धनु = छठा घर (कर्क 1 … धनु 6) | `rashi_house.py धनु` → कर्क: 6 ✔ |

No result (फल) for these houses is spoken or written; the example only shows the count.

## Standard line

| # | Claim | Status |
|---|---|---|
| 9 | FAQ: "ये चंद्र राशि से सामान्य गोचर है; जन्म-कुंडली देखकर ही पक्का कहा जा सकता है" | ✔ channel rule (STANDARDS §2 rule 5); no claim |
