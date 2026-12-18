# 2026-12-24_rashi_vs_western · राशि vs सूर्य-राशि (Western): 24° का फ़र्क़ · fact check

Checked: 2026-12-18/19. Publish 2026-12-24 20:15 IST. "आज सूर्य पश्चिमी गिनती में मकर में, भारतीय गिनती में धनु में" is true at publish (sidereal धनु 2026-12-16 → 2027-01-14; tropical Capricorn 2026-12-22 → 2027-01-20).

Framing: neither system is called wrong. The plan hook "ग़लत क्यों?" was softened to "अलग क्यों?"; the voice says "ये दो अलग तरीके हैं, बस गिनती अलग है" and FAQ 5 says "नहीं, ये गिनने के दो अलग तरीके हैं". No house, no result (फल) is spoken.

## The two systems

| # | Claim | Source 1 | Source 2 | Status |
|---|---|---|---|---|
| 1 | पश्चिमी (आम) राशि = जन्म के दिन सूर्य की जगह (voice, plaque 1, FAQ 1, explain, caption) | Wikipedia "Sun sign astrology": "a modern simplified system of Western astrology … which considers only the position of the Sun at birth"; "the form of astrology most commonly found in many newspaper and magazine columns" | `work/2026-12-13_chandra_rashi_explainer/fact_check.md` (जन्म-तारीख़ वाली राशि = सूर्य राशि) | ✔ |
| 2 | पश्चिमी राशिचक्र ऋतुओं से गिना जाता है (वसंत विषुव से; tropical) (plaque 1 "ऋतुओं वाली गिनती", FAQ 1, explain, caption) | Wikipedia "Sidereal and tropical astrology": "tropical systems consider 0 degrees of Aries as always coinciding with the March equinox" | Ephemeris check: tropical Sun → मेष (Aries) `2027-03-21 01:54 IST` = timeanddate.com March equinox 2027 "March 21, 1:54 am IST" (New Delhi) | ✔ |
| 3 | भारतीय राशि = जन्म के समय चंद्रमा की राशि; तारों वाली (sidereal) गिनती (voice, plaque 2, FAQ 1, FAQ 6, explain, caption) | BS 104.4: gochar "from the sign occupied by the Moon at the time of birth" (gochar file); PD 26.17 "reckoned from the Janma Rasi" | Wikipedia "Sidereal and tropical astrology": "Sidereal systems … calculate twelve zodiac signs based on the observable sky"; ayanamsa systems "used in Hindu astrology (also known as Vedic astrology)"; Drik Panchang / this channel use sidereal Lahiri (STANDARDS §2) | ✔ |
| 4 | Card बृहत्संहिता 104.4 "गोचर की गिनती: जन्म-चंद्र की राशि से"; voice "गोचर के लिए बृहत्संहिता, जन्म के चंद्रमा की राशि से ही गिनती है" (FAQ 5, explain) | BS 104.4 (row 3) | – | ✔ (same card as `work/2026-12-21_ghar_kaise_ginen`) |

## The 24° (two sources)

| # | Claim | Source 1 | Source 2 | Status |
|---|---|---|---|---|
| 5 | दोनों राशिचक्रों की शुरुआत में अभी लगभग चौबीस डिग्री का अंतर (voice ×2, banner "24° का फ़र्क़", plaque 3 "लगभग 24° का अंतर · लाहिड़ी अयनांश, 2026", thumb, FAQ 2, explain, caption) | Swiss Ephemeris (`tools/astro_venv`, `swe.SIDM_LAHIRI`, `get_ayanamsa_ut`): 2026-12-01 = 24.2331° (24°13′59″), 2026-12-24 = 24.2340° (24°14′02″), 2027-01-01 = 24.2343° | Wikipedia "Ayanamsa": Lahiri "23.84° (J2000), 24.2° by 2026"; Jagannatha Hora table (also Swiss Ephemeris based): 1 Jan 2026 24°13′19″, 1 Jan 2027 24°14′14″ | ✔ spoken as "लगभग चौबीस डिग्री"; explain/FAQ "लगभग 24°14′" (Swiss Ephemeris) |

## Worked example: where the Sun is (two sources each)

| # | Claim | Swiss Ephemeris (IST) | Second source | Status |
|---|---|---|---|---|
| 6 | आज (24 दिसंबर) सूर्य भारतीय गिनती में धनु में; 16 दिसंबर 2026 से 14 जनवरी 2027 तक (voice, screen "आज सूर्य धनु में", dial pointer "सूर्य यहाँ" on धनु, FAQ 3, explain, caption) | sidereal Lahiri: `2026-12-16 10:25 सूर्य → धनु`, `2027-01-14 21:10 सूर्य → मकर`; `rashi_sky.py 2026-12-24 20:15` → सूर्य धनु | Drik Panchang: "Dec 16, 2026 at 10:29 AM" (`work/2026-12-15_surya_dhanu_12_rashis/fact_check.md` row 1); Surya transit 2027 (New Delhi): "Makara: January 14, 2027, Thursday at 09:14 PM" | ✔ |
| 7 | आज सूर्य पश्चिमी गिनती में मकर (Capricorn) में; 22 दिसंबर 2026 से (voice, screen "पश्चिमी गिनती में: मकर", FAQ 3, explain, caption) | tropical (no ayanamsa): Sun → मकर `2026-12-22 02:20 IST`, → कुंभ `2027-01-20 12:59` | timeanddate.com seasons 2026 (New Delhi): "December solstice 2026: December 22, 2:20 am IST" (tropical Capricorn starts at the December solstice) | ✔ |
| 8 | FAQ 4: 2027 में पश्चिमी मेष 21 मार्च (रात 01:54 IST) से; भारतीय गिनती में सूर्य मेष में 14 अप्रैल 2027 (Swiss Ephemeris 15:28 IST, Drik 03:32 PM); लगभग 24 दिन बाद | tropical Sun → मेष `2027-03-21 01:54`; sidereal Sun → मेष `2027-04-14 15:28` (difference 24.6 days) | timeanddate.com: March equinox 2027 "March 21, 1:54 am IST" (the page's yearly table shows 11:54 am; the card and the ephemeris agree on 1:54 am); Drik Surya transit 2027 (New Delhi): "Mesha: April 14, 2027, Wednesday at 03:32 PM" | ✔ |
| 9 | Dial coins | `sky.json` from `rashi_sky.py` at `2026-12-24 20:15` | not needed (drawing only) | ✔ |

## Standard line

| # | Claim | Status |
|---|---|---|
| 10 | FAQ 6 / caption: "जन्म-कुंडली देखकर ही पक्का कहा जा सकता है"; FAQ 6 "जन्म-तिथि, जन्म-समय और जन्म-स्थान से चंद्र राशि" | ✔ channel rule; same as `work/2026-12-13_chandra_rashi_explainer` FAQ |
