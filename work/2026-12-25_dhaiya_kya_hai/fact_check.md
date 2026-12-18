# 2026-12-25_dhaiya_kya_hai · ढैया क्या है: चौथा और आठवाँ शनि · fact check

Checked: 2026-12-19. Publish 2026-12-25 16:45 IST; "अभी शनि मीन में हैं" is true on 25 Dec 2026 (in मीन 2025-03-29 → 2027-06-03).

Verse map used (Saturn, from `yantra_template.py` VERSE_HOUSE, checked on wisdomlib 2026-12-18): BS 104.39 = H1, 40 = H2, 41 = H3, 42 = H4, 43 = H5–6, 44 = H7–9, 45 = H10–12; BS 104.4 = general rule (Saturn good in 3rd and 6th; all planets good in 11th). PD 26.22 = H1–8, PD 26.23 = H9–12. Cited here: **PD 26.22** (covers H4 and H8) and **BS 104.4** (good houses 3, 6, 11).

## Dates and positions (two sources each; rows 1–4 reuse `work/2026-12-23_sadesati_kya_hai/fact_check.md`)

| # | Claim | Swiss Ephemeris (Lahiri, IST) | Second source | Status |
|---|---|---|---|---|
| 1 | अभी शनि मीन में हैं (voice, screen, dial, FAQ 3, explain, caption); "29 मार्च 2025 से मीन में" (explain, FAQ 3) | `rashi_saturn_ingress.py` → `2025-03-29 21:44 शनि → मीन`, next change `2027-06-03 05:28`; `rashi_sky.py 2026-12-25 16:45` (sky.json) → शनि मीन 13.9° | Drik (sadesati fact check row 1; reference fact check row 1): no Saturn sign change in 2026, Saturn in मीन | ✔ |
| 2 | 3 जून 2027 की सुबह शनि मेष में (FAQ 4) | `2027-06-03 05:28` | Drik: "June 3, 2027, Thursday at 06:23 AM" (sadesati row 2) | ✔ |
| 3 | 20 अक्टूबर 2027 से 23 फ़रवरी 2028 तक शनि फिर मीन में (FAQ 4) | `2027-10-20 07:12 शनि → मीन`, `2028-02-23 19:24 शनि → मेष` | Drik: "October 20, 2027 … 06:05 AM"; "February 23, 2028 … 08:00 PM" (sadesati row 3) | ✔ |
| 4 | शनि एक राशि में लगभग ढाई साल (voice, plaque 3, thumb "ढाई साल", FAQ 2, explain, caption); "सूर्य की एक परिक्रमा लगभग 29.5 साल" (FAQ 2) | Ingress list 2022–2036: 6 signs in 14.3 years ≈ 2.4 years per sign (sadesati row 4) | NASA Saturn Fact Sheet: sidereal orbit period 10,755.699 days = 29.45 years; ÷ 12 ≈ 2.45 years (sadesati row 4) | ✔ said as "लगभग" |

## Houses (only from `tools/scripts/rashi_house.py`)

| # | Claim | Check |
|---|---|---|
| 5 | शनि मीन में: धनु से चौथा घर, सिंह से आठवाँ घर (voice, screen "धनु से चौथा · सिंह से आठवाँ घर", FAQ 3, explain, caption) | `rashi_house.py मीन` → धनु: 4, सिंह: 8 ✔ (no other rashi has 4 or 8) |
| 6 | 3 जून 2027 से (शनि मेष में): मकर से चौथा, कन्या से आठवाँ (FAQ 4) | `rashi_house.py मेष` → मकर: 4, कन्या: 8 ✔ |
| 7 | साढ़ेसाती = चंद्र राशि से 12वाँ, पहला, दूसरा घर (FAQ 6) | tradition, as `work/2026-12-23_sadesati_kya_hai/fact_check.md` row 7 ✔ |

## Tradition (spoken as परंपरा / मान्यता)

| # | Line | Status |
|---|---|---|
| 8 | परंपरा के अनुसार चंद्र राशि से चौथे घर के शनि को ढैया कहते हैं; आठवें घर के शनि को भी ढैया माना जाता है (voice, plaques 1–2, banner, FAQ 1, explain, caption) | ✔ said as "परंपरा के अनुसार" / "माना जाता है"; folk tradition (STANDARDS §2: no source needed) |
| 9 | "ढाई साल का शनि, और एक साथ दो राशियाँ!" (voice intro) | ✔ row 4 (ढाई साल) + row 5 (one sign = 4th from one rashi, 8th from another), inside the परंपरा frame of row 8 |
| 10 | "कई जगह इसे 'कंटक' शनि भी कहा जाता है" (explain, FAQ 1, title 2, tag) | ✔ said as a regional name ("कई जगह"), not tied to one house; folk tradition |
| 11 | "ढैया शब्द बृहत्संहिता 104 और फलदीपिका 26 में नहीं है" (explain) | ✔ neither chapter uses it; the gochar file lists only house-by-house results (as sadesati row 9) |
| 12 | मान्यता है कि धीरज, मेहनत और हनुमान जी की भक्ति शनि के समय में सहारा देती है (step text only) | ✔ said as "मान्यता है कि" |

No fear wording: no death/illness line. PD 26.33 ("danger to life", 8th) and BS 104.44's 8th-house wording are not used. The PD 26.22 losses are spoken only as "धन और अपनों के मामले में सावधानी".

## Classical results (only from `strategy/gochar_results_BS104_PD26.md`)

| # | Line (screen + voice + FAQ) | Source (verbatim, wisdomlib) | Status |
|---|---|---|---|
| 13 | Card फलदीपिका 26.22 "चौथे, आठवें शनि: धन और अपनों में सावधानी"; voice "फलदीपिका के हिसाब से, चौथे और आठवें शनि में, धन और अपनों के मामले में सावधानी का समय है"; FAQ 5 "चौथे शनि में पत्नी, रिश्तेदारों और धन की हानि, आठवें में बच्चों, मित्रों और धन की हानि"; explain, caption | PD 26.22 (Saturn H1–8): H4 "loss of wife, relation and wealth"; H8 "loss in children, cattle, friends and wealth" | ✔ verse covers H4 and H8; care wording per gochar file ("Bad houses get care wording") |
| 14 | Card बृहत्संहिता 104.4 "शनि तीसरे, छठे, ग्यारहवें घर में शुभ फल देते हैं"; voice; FAQ 5; explain; caption | BS 104.4: "… when Mars and Saturn pass through the 6th and 3rd signs … the effects will be benefic"; "All the planets (graha) produce benefic effects when they pass through the 11th house from the Moon." | ✔ |
| 15 | Standard line (FAQ 6, caption): जन्म-कुंडली देखकर ही पक्का कहा जा सकता है | channel rule | ✔ |
