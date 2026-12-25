# 2026-12-26_vrishabh_2027_teen_mod · वृषभ राशि 2027: तीन बड़े मोड़ · fact check

Checked: 2026-12-25. Publish: 2026-12-26 10:30 IST. Format: S (शनि, मीन → मेष 3 जून 2027; साथ में गुरु के 2027 मोड़).

Verse numbers checked against `strategy/gochar_results_BS104_PD26.md` and `VERSE_HOUSE` in `tools/scripts/yantra_template.py`: शनि H11 & H12 → BS 104.45, PD 26.23.

## Dates (two sources each)

| # | Claim | Swiss Ephemeris (Lahiri, IST) | Drik Panchang (New Delhi) | Status |
|---|---|---|---|---|
| 1 | 25 जनवरी 2027 गुरु वक्री होकर सिंह → कर्क | `2027-01-25 01:31 गुरु → कर्क (वक्री)` (`transits_2026-12_to_2027.txt`) | Drik 2027 Guru Gochar (https://www.drikpanchang.com/planet/transit/guru-transit-date-time.html?year=2027): `January 25, 2027, Monday at 12:52 AM↺` | ✔ |
| 2 | 3 जून 2027 सुबह शनि मीन → मेष | `2027-06-03 05:28 शनि → मेष` (`rashi_saturn_ingress.py`) | Drik 2027 Shani Gochar (https://www.drikpanchang.com/planet/transit/shani-transit-date-time.html?year=2027): `June 3, 2027, Thursday at 06:23 AM` | ✔ |
| 3 | 26 जून 2027 सुबह गुरु कर्क → सिंह | `2027-06-26 05:18 गुरु → सिंह` | Drik 2027 Guru Gochar: `June 26, 2027, Saturday at 05:43 AM` | ✔ |
| 4 | 20 अक्टूबर 2027 सुबह शनि वक्री → मीन | `2027-10-20 07:12 शनि → मीन` | Drik 2027 Shani Gochar: `October 20, 2027, Wednesday at 06:05 AM↺` | ✔ |
| 5 | 26 नवंबर 2027 गुरु → कन्या (explain only) | `2027-11-26 18:45 गुरु → कन्या` | Drik 2027 Guru Gochar: `November 26, 2027, Friday at 07:17 PM` | ✔ |
| 6 | Dial coins (all planets) | `sky.json` from `rashi_sky.py` at `2026-12-26 06:00` | drawing only | ✔ |

## Houses (only from `tools/scripts/rashi_house.py`)

| # | Claim | Check |
|---|---|---|
| 7 | मीन = ग्यारहवाँ घर from वृषभ | `rashi_house.py मीन` → वृषभ: 11 ✔ |
| 8 | मेष = बारहवाँ घर from वृषभ (`also_houses`) | `rashi_house.py मेष` → वृषभ: 12 ✔ |
| 9 | सिंह = चौथा घर from वृषभ (`also_houses`) | `rashi_house.py सिंह` → वृषभ: 4 ✔ |
| 10 | कर्क = तीसरा घर from वृषभ (`also_houses`) | `rashi_house.py कर्क` → वृषभ: 3 ✔ |
| 11 | कन्या = पाँचवाँ घर from वृषभ (explain only) | `rashi_house.py कन्या` → वृषभ: 5 ✔ |

## Classical results (only from `strategy/gochar_results_BS104_PD26.md`)

| # | Line (screen + voice + FAQ) | Source (verbatim) | Status |
|---|---|---|---|
| 12 | बृहत्संहिता 104.45: 11वें शनि में धन और स्त्री-सुख; 12वें में बहुत दुख का समय | BS 104.45 (Saturn H11): "cruel and will get women and wealth"; (Saturn H12): "suffer much grief" | ✔ |
| 13 | फलदीपिका 26.23: 11वें में सुख-धन; 12वें में निष्फल काम से थकान | PD 26.23 (Saturn H11): "confers all kinds of happiness and wealth"; (Saturn H12): "wearied by … a worthless and fruitless business" | ✔ |
| 14 | 11वाँ घर शनि के लिए शुभ | BS 104.4 / PD 26.2: Saturn good in 3, 6, 11 | ✔ |

## Tradition and care advice

| # | Line | Status |
|---|---|---|
| 15 | मान्यता है कि चंद्र राशि से बारहवें शनि के साथ साढ़ेसाती का पहला चरण शुरू होता है | ✔ said as "मान्यता है कि" / "परंपरा में" |
| 16 | मान्यता है कि शनिवार को हनुमान जी का स्मरण मन में स्थिरता देता है | ✔ said as "मान्यता है कि" |
| 17 | बड़े काम पहले पूरा करना, ख़र्च पर नियंत्रण | ✔ practical advice, no promise |
| 18 | Standard line: जन्म-कुंडली देखकर ही पक्का कहा जा सकता है | channel rule | ✔ |

No retrograde-specific result, no death/illness wording, no promise.
