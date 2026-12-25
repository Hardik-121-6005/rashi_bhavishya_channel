# 2026-12-26_barah_sankranti · 12 संक्रांतियाँ: सूर्य हर महीने राशि बदलता है · fact check

Checked: 2026-12-18. Publish 2026-12-26 13:00 IST. Time words: "सोलह दिसंबर को सूर्य धनु में आए, ये धनु संक्रांति थी" (past, true on 26 Dec); "चौदह जनवरी की रात, सूर्य मकर में आएँगे" (future, true on 26 Dec). No आज/कल. Dial: `sky.json` from `rashi_sky.py` at `2026-12-26 06:00` (सूर्य धनु 10.0°).

Not used on purpose: the "उत्तरायण 22 दिसंबर" question (not verified from two sources), the मकर संक्रांति पुण्य काल / 14-or-15 question (its own F video), any festival date other than the Sankranti moments below.

## What a Sankranti is

| # | Claim | Source 1 | Source 2 | Status |
|---|---|---|---|---|
| 1 | सूर्य जिस पल नई राशि में आते हैं, उसे संक्रांति कहते हैं; नाम नई राशि पर (voice, plaque 1, explain, FAQ 1) | Drik Panchang Sankranti 2027 page (<https://www.drikpanchang.com/sankranti/sankranti.html?year=2027>, New Delhi): "The transit of Sun into Mesha Rashi is called Mesha Sankranti."; each entry is named after the sign entered (Makara, Kumbha, … Dhanu) and has a "Sankranti moment" | Swiss Ephemeris: every Sankranti moment on that page matches a `rashi_transits.py` "सूर्य → (नई राशि)" ingress within 5 minutes (rows 6–12) | ✔ |
| 2 | साल में बारह संक्रांतियाँ (voice, thumb "साल में 12", screen, FAQ 2, caption) | Drik same page: "In Hindu calendar, there are total twelve Sankranti in a year." (12 entries listed for 2027) | `rashi_transits.py`: 12 Sun ingresses from 2027-01-14 (मकर) to 2027-12-16 (धनु) | ✔ |
| 3 | सूर्य एक राशि में लगभग एक महीना रहते हैं (voice, explain, FAQ 2, caption) | `rashi_transits.py` Sun ingresses: gaps 29.4–31.5 days (16 Dec 2026 → 14 Jan 2027 = 29.5 d; 15 Jun → 17 Jul 2027 = 31.5 d) | Drik 2027 list: one Sankranti in each month, 13–18th of the month | ✔ said as "लगभग" |
| 4 | हर संक्रांति पर सूर्य आपकी (चंद्र) राशि से अगले घर में आते हैं (voice, explain, FAQ 7, caption) | `rashi_house.py`: house = (sign − moon) % 12 + 1, so the next sign is always the next house (e.g. `rashi_house.py धनु` → मेष 9; `rashi_house.py मकर` → मेष 10) | the counting rule, as in `work/2026-12-21_ghar_kaise_ginen/fact_check.md` rows 1–2 | ✔ |

## Dates (two sources each)

| # | Claim | Swiss Ephemeris (Lahiri, IST) | Drik Panchang (New Delhi) | Status |
|---|---|---|---|---|
| 5 | 16 दिसंबर 2026 सुबह सूर्य धनु में = धनु संक्रांति (voice, plaque, FAQ 3, explain, caption) | 2026-12-16 10:25 (`rashi_transits.py`, `rashi_near_sky.py`) | Drik Dhanu Sankranti 2026: "Dhanu Sankranti Moment - 10:29 AM"; day page 16/12/2026 "Vrishchika upto 10:29 AM" (reused from `work/2026-12-21_makar_surya_dhanu/fact_check.md` row 1) | ✔ |
| 6 | 14 जनवरी 2027 रात सूर्य मकर में (voice, plaque "14 जनवरी, रात", FAQ 4, step, caption) | 2027-01-14 21:10 | Drik: "Jan 14, 2027 at 09:14 PM" (reused, `work/2026-12-21_makar_surya_dhanu/fact_check.md` row 2); Drik 2027 Sankranti list: "Makara Sankranti … 09:14 PM, Jan 14" | ✔ |
| 7 | कुंभ संक्रांति 13 फ़रवरी 2027 सुबह (FAQ 5) | 2027-02-13 10:09 | Drik 2027 list: "Kumbha Sankranti, February 13, 2027 (Saturday), 10:13 AM" | ✔ |
| 8 | मीन संक्रांति 15 मार्च 2027 सुबह (FAQ 5) | 2027-03-15 07:00 | Drik 2027 list: "Meena Sankranti, March 15, 2027 (Monday), 07:04 AM" | ✔ |
| 9 | मेष संक्रांति 14 अप्रैल 2027 दोपहर (FAQ 6) | 2027-04-14 15:28 | Drik 2027 list: "Mesha Sankranti, April 14, 2027 (Wednesday), 03:33 PM" | ✔ |
| 10 | (check only, not named) the other 2027 Sankrantis | वृषभ 05-15 12:19 · मिथुन 06-15 18:55 · कर्क 07-17 05:48 · सिंह 08-17 14:13 · कन्या 09-17 14:10 · तुला 10-18 02:08 · वृश्चिक 11-17 01:58 · धनु 12-16 16:38 | Drik 2027 list: 12:24 PM · 07:00 PM · 05:52 AM · 02:16 PM · 02:14 PM · 02:12 AM · 02:02 AM · 04:42 PM (same dates) | ✔ (supports rows 2–3) |

## Tradition (spoken / written as परंपरा)

| # | Line | Status |
|---|---|---|
| 11 | परंपरा में धनु संक्रांति से मकर संक्रांति तक के समय को खरमास कहते हैं (explain only) | ✔ "परंपरा में"; same wording as `work/2026-12-21_makar_surya_dhanu/fact_check.md` row 11 |
| 12 | परंपरा में मेष संक्रांति को सौर नववर्ष भी माना जाता है (FAQ 6) | ✔ "परंपरा में"; Drik 2027 Sankranti page lists "Solar New Year (April 14, 2027)" with Mesha Sankranti |

## Classical result (only from `strategy/gochar_results_BS104_PD26.md`)

| # | Line (voice + card + upload) | Source (verbatim, wisdomlib) | Status |
|---|---|---|---|
| 13 | बृहत्संहिता 104.4: चंद्र राशि से तीसरे, छठे, दसवें और ग्यारहवें घर का सूर्य शुभ फल देता है | BS 104.4: "When the Sun passes through the 6th, 3rd and 10th signs from the sign occupied by the Moon at the time of birth …" (benefic) + "All the planets (graha) produce benefic effects when they pass through the 11th house from the Moon." Gochar file: Sun good 3, 6, 10, 11 | ✔ general rule (not a house-result verse) |
| 14 | Standard line (FAQ 7, caption): जन्म-कुंडली देखकर ही पक्का कहा जा सकता है | channel rule | ✔ |

No promise, no death/illness wording.
