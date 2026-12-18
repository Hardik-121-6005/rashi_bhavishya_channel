# 2026-12-24_gyarahvan_ghar · 11वाँ घर: हर ग्रह यहाँ शुभ · fact check

Checked: 2026-12-18. Publish 2026-12-24 13:00 IST. "अभी गुरु और मंगल, दोनों सिंह राशि में हैं" is true at publish: गुरु in सिंह 2026-10-31 → 2027-01-25, मंगल in सिंह 2026-11-12 → 2027-03-10 (rows 4–5).

Verse map used (gochar file + Jupiter map in `yantra_template.py` VERSE_HOUSE): BS 104.4 = general rule (good houses of each planet; "All the planets … 11th house from the Moon"). PD 26.2 = general list of good houses. Jupiter PD 26.18 = H1–4, 26.19 = H5–8, **26.20 = H9–12** (cited for the 11th). Vedha: PD 26.5 (Mars, Saturn: 11→5), PD 26.7 (Jupiter: 11→8).

## The rule

| # | Claim | Source 1 | Source 2 | Status |
|---|---|---|---|---|
| 1 | चंद्र राशि से ग्यारहवें घर में सभी / हर ग्रह शुभ फल देते हैं (voice intro + samjh + shastra, plaque 2, card, FAQ 1, explain, caption) | BS 104.4: "All the planets (graha) produce benefic effects when they pass through the 11th house from the Moon." (`gochar_results_BS104_PD26.md`, favourable-houses table, row "All planets 11") | Gochar file favourable-houses table: every planet's good list contains 11 (Sun 3 6 10 11, Moon 1 3 6 7 10 11, Mars 3 6 11, Mercury 2 4 6 8 10 11, Jupiter 2 5 7 9 11, Venus all but 6 7 10, Saturn 3 6 11, Rahu 3 6 10 11; BS v.4 · PD sl.2) | ✔ |
| 2 | शनि और मंगल भी (11वें में शुभ); बाक़ी घरों में शनि और मंगल केवल 3, 6, 11 में शुभ (voice samjh, plaque 2, FAQ 2, explain) | BS 104.4: "… when Mars and Saturn pass through the 6th and 3rd signs … the effects will be benefic" + the 11th rule | PD 26.2 (gochar file table: Mars 3, 6, 11 · Saturn 3, 6, 11) | ✔ |
| 3 | गोचर का घर चंद्र राशि से गिना जाता है; अपनी राशि = पहला घर (plaque 1, FAQ 6, explain, caption) | BS 104.4: "from the sign occupied by the Moon at the time of birth" | PD 26.17 / 26.1: "reckoned from the Janma Rasi" (as `work/2026-12-21_ghar_kaise_ginen/fact_check.md` row 1) | ✔ |

## Worked example: positions (two sources each)

| # | Claim | Swiss Ephemeris (Lahiri, IST) | Drik Panchang (New Delhi) | Status |
|---|---|---|---|---|
| 4 | 24 दिसंबर 2026 को गुरु सिंह में (voice, screen, plaque 3, FAQ 3, explain, caption) | `rashi_sky.py 2026-12-24 13:00` → गुरु सिंह 2.58° (वक्री); ingress गुरु → सिंह 2026-10-31 ≈12:00 (bisected); next change `rashi_transits.py` 2027-01-25 01:31 गुरु → कर्क (वक्री) | Guru transit 2026 page: "Simha: October 31, 2026, Saturday at 12:50 PM", "Jupiter is transiting in Simha Rashi"; 25 Jan 2027 00:52 (`02_next_7_weeks.md`, `work/2026-12-12_guru_vakri_12_rashis/fact_check.md` row 2) | ✔ |
| 5 | 24 दिसंबर 2026 को मंगल सिंह में (voice, screen, plaque 3, FAQ 3, explain, caption) | `rashi_sky.py 2026-12-24 13:00` → मंगल सिंह 14.44°; ingress मंगल → सिंह 2026-11-12 20:18 (bisected); next sign change `rashi_transits.py` 2027-03-10 00:13 मंगल → कर्क | Mangal transit 2026 page (New Delhi): "Simha: November 12, 2026, Thursday at 08:30 PM"; "Mars is transiting in Simha Rashi"; 2027 page: "Karka: March 9, 2027, Tuesday at 11:53 PM" | ✔ |
| 6 | Dial coins, pointer "गुरु यहाँ" on सिंह | `sky.json` from `rashi_sky.py` at `2026-12-24 13:00` | not needed (drawing only) | ✔ |

गुरु is वक्री on 24 Dec (since 13 Dec 2026). No retrograde-specific result is spoken or written; only the house rule and the house result from the gochar file (gochar file, "Retrograde" note).

## Worked example: house (only from `tools/scripts/rashi_house.py`)

| # | Claim | Check |
|---|---|---|
| 7 | तुला से सिंह = ग्यारहवाँ घर (voice, plaque 3 "सिंह: तुला से ग्यारहवाँ घर", FAQ 3, explain, caption) | `rashi_house.py सिंह` → तुला: 11 ✔ |

## Classical results (only from `strategy/gochar_results_BS104_PD26.md`)

| # | Line (screen + voice + FAQ) | Source (verbatim, wisdomlib) | Status |
|---|---|---|---|
| 8 | Card बृहत्संहिता 104.4 "चंद्र से ग्यारहवें घर में सभी ग्रह शुभ फल देते हैं"; voice "बृहत्संहिता कहती है कि ग्यारहवें घर में, सभी ग्रह शुभ फल देते हैं" | BS 104.4 (row 1) | ✔ |
| 9 | Card फलदीपिका 26.20 "ग्यारहवें गुरु: नया पद और सम्मान"; voice "फलदीपिका, ग्यारहवें गुरु से, नया पद और सम्मान बताती है" (FAQ 4, explain, caption) | PD 26.20 (Jupiter H9–12), 11th: "Acquisition of children, new position, honour" | ✔ (said as what the text says, no promise) |
| 10 | FAQ 5 / explain: वेध: ग्यारहवें गुरु का शुभ फल आठवें घर में कोई ग्रह हो तो, ग्यारहवें मंगल या शनि का फल पाँचवें घर में कोई ग्रह हो तो रुक सकता है | Gochar file vedha table: Jupiter "vedha PD sl.7 (… 11→8 …)"; Mars "11→5" (sl.5); Saturn "same as Mars: … 11→5" (sl.5) | ✔ ("रुक सकता है", PD only) |

## Standard line

| # | Claim | Status |
|---|---|---|
| 11 | FAQ 6 / caption: "जन्म-कुंडली देखकर ही पक्का कहा जा सकता है"; explain "ये चंद्र राशि से सामान्य गोचर है" | ✔ channel rule (STANDARDS §2 rule 5) |
