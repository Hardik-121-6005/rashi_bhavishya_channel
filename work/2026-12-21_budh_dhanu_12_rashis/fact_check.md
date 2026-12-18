# 2026-12-21_budh_dhanu_12_rashis · कल सुबह बुध धनु में: 12 राशियों पर · fact check

Checked: 2026-12-18. Publish: 21 दिसंबर 2026, 18:45 IST (the evening before the change, so "कल सुबह" = 22 दिसंबर सुबह is true on the publish date).

## Verse → house map (confirmed on wisdomlib 2026-12-18)

- **BS 104** (<https://www.wisdomlib.org/hinduism/book/brihat-samhita/d/doc229368.html>): v.4 = favourable houses of every planet from the Moon (Mercury: "6th, 2nd, 4th, 10th and 8th signs from the Moon") + "All the planets produce benefic effects when they pass through the 11th house from the Moon". Mercury: **v.19 = H1 · v.20 = H2, H3 · v.21 = H4, H5 · v.22 = H6, H7, H8 · v.23 = H9, H10 · v.24 = H11, H12**.
- **PD 26** (<https://www.wisdomlib.org/hinduism/book/phaladeepika-by-mantreswara-text-and-translation/d/doc1621598.html>): sl.2 = favourable houses (Mercury: "6th, 2nd, 4th, 10th and 8th"); sl.6 = Mercury vedha; **sl.17 = Mercury H1–H12** (one list: (1) loss of wealth (2) financial gain (3) fear from enemies (4) influx of money (5) quarrel with one's wife and children (6) success (7) misunderstandings (8) acquisition of children, wealth, etc. (9) impediments (10) happiness all round (11) prosperity (12) fear of humiliation). Sl.16 = Mars, sl.18 = Jupiter (not Mercury). Page note: not proofread; the Sanskrit under sl.17 ends "candrih", the English prose names Mercury.

## Dates (two sources each)

| # | Claim | Swiss Ephemeris (Lahiri, IST) | Drik Panchang (New Delhi) | Status |
|---|---|---|---|---|
| 1 | 22 दिसंबर 2026 सुबह (लगभग पौने आठ बजे) बुध वृश्चिक से धनु में | `rashi_near_sky.py`: "Tue 22 Dec 2026 07:39 · बुध → धनु"; `rashi_transits.py` algorithm (its print filter hides बुध; run unfiltered copy): `2026-12-22 07:39 बुध → धनु`; bisection 07:39:43 | Drik Budha transit page 2026 (New Delhi, NCT): "December 22, 2026, Tuesday at 07:42 AM" Dhanu | ✔ (voice "लगभग पौने आठ बजे"; screen 07:39 IST = ephemeris, as in the सूर्य model) |
| 2 | बुध 10 जनवरी 2027 तक धनु में (फिर मकर) | `rashi_near_sky.py`: "Sun 10 Jan 2027 00:37 · बुध → मकर"; unfiltered `rashi_transits.py`: `2027-01-10 00:37 बुध → मकर` | Drik Budha transit page 2027 (New Delhi): "January 10, 2027, Sunday at 12:39 AM" Makara | ✔ |
| 3 | 22 दिसंबर – 10 जनवरी में बुध वक्री नहीं (no retrograde talk in the video) | unfiltered `rashi_transits.py`: next station `2027-02-09 23:06 बुध वक्री in कुंभ` | not spoken; no claim made | ✔ |
| 4 | Dial coins (all planets), बुध coin moves वृश्चिक → धनु on chaal line 0 | `sky.json` from `rashi_sky.py` at `2026-12-21 19:00` (बुध वृश्चिक 28.x°, चंद्र वृषभ, i.e. the sky at publish time) | not needed (drawing only) | ✔ |

## Houses (only from `tools/scripts/rashi_house.py`)

| # | Claim | Check |
|---|---|---|
| 5 | बुध धनु में, शुभ घर (2, 4, 6, 8, 10, 11) = वृश्चिक (2), कन्या (4), कर्क (6), वृषभ (8), मीन (10), कुंभ (11) | `rashi_house.py धनु` ✔ |
| 6 | शेष 6 राशियाँ = मेष (9), मिथुन (7), सिंह (5), तुला (3), धनु (1), मकर (12) | `rashi_house.py धनु` ✔ |
| 7 | वृषभ राशि वालों के लिए बुध आठवें घर में | `rashi_house.py धनु` → वृषभ: 8 ✔ |
| 8 | "ज़्यादातर ग्रहों के लिए आठवाँ घर शुभ नहीं, पर बुध के लिए शुभ है" (voice; hook/caption: "शुभ नहीं गिना जाता") | favourable-houses table (`gochar_results_BS104_PD26.md`, STANDARDS §2.6): 8th is good only for बुध and शुक्र; not for सूर्य, चंद्र, मंगल, गुरु, शनि, राहु (6 of 8). BS 104.4 + PD 26.2 both list 8 for Mercury ✔ |

## Classical results (only from `strategy/gochar_results_BS104_PD26.md`)

| # | Line | Source (verbatim) | Status |
|---|---|---|---|
| 9 | बृहत्संहिता 104.4: बुध 2, 4, 6, 8, 10, 11वें घर में शुभ (card + voice + FAQ) | BS 104.4: Mercury good in "6th, 2nd, 4th, 10th and 8th" + all planets good in 11th | ✔ |
| 10 | फलदीपिका 26.17: आठवें बुध संतान और धन आदि की प्राप्ति (card + voice + FAQ) | PD 26.17 (8) "acquisition of children, wealth, etc." | ✔ |
| 11 | FAQ: बृहत्संहिता 104.22: आठवें बुध पुत्र, सफलता, वस्त्र, धन | BS 104.22 covers H6–H8; H8: "sons, success, clothes, wealth, … happy and powerful" | ✔ |
| 12 | FAQ: फलदीपिका 26.17: धन-लाभ (2), धन का आगमन (4), सफलता (6), संतान व धन (8), चारों ओर सुख (10), समृद्धि (11) | PD 26.17: (2) financial gain (4) influx of money (6) success (8) acquisition of children, wealth (10) happiness all round (11) prosperity | ✔ |
| 13 | संयम: "मेष … मकर राशि वाले, संयम रखें" + "बातचीत में ग़लतफ़हमी, और काम में रुकावट से बचकर चलें" (care wording) | PD 26.17: (7) misunderstandings (मिथुन), (9) impediments (मेष); BS 104.23 H9 "obstacles to his work" | ✔ |

## Beliefs and practical steps (spoken as मान्यता / advice, no source needed)

| # | Line | Status |
|---|---|---|
| 14 | बात और हिसाब-किताब में जल्दबाज़ी न करें; कुछ भेजने से पहले दोबारा पढ़ें | ✔ general advice, no promise |
| 15 | मान्यता है कि गणेश जी की पूजा बुद्धि को बल देती है | ✔ said as "मान्यता है कि" |
