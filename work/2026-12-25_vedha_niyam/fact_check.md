# 2026-12-25_vedha_niyam · वेध: शुभ गोचर भी रुक सकता है · fact check

Checked: 2026-12-18. Publish 2026-12-25 20:15 IST. Time words: "जैसे आज, शनि मीन में हैं" and "धनु में … बुध / सूर्य" are present tense, true on 25 Dec 2026 (rows 5–7). Dial: `sky.json` from `rashi_sky.py` at `2026-12-25 20:00`.

## The vedha slokas (confirmed on wisdomlib, 2026-12-18)

Page: PD ch.26 (Subrahmanya Sastri tr.), <https://www.wisdomlib.org/hinduism/book/phaladeepika-by-mantreswara-text-and-translation/d/doc1621598.html> (the link at the top of `strategy/gochar_results_BS104_PD26.md`). Which planet each sloka is about:

| Sloka | Planet | Pairs (good house → vedha house), as on the page | Exception on the page | Same as the gochar file? |
|---|---|---|---|---|
| 26.3 | सूर्य | 11→5, 3→9, 10→4, 6→12 | "planets other than Saturn" | ✔ |
| 26.4 | चंद्र | 7→2, 1→5, 6→12, 11→8, 10→4, 3→9 | "planets other than Mercury" | ✔ |
| 26.5 | मंगल **and शनि** | Mars: "3rd, 11th and 6th … if the 12th, 5th and 9th places respectively are free from the transit of other planets"; then "The same remark applies to Saturn, but in this case the effect will not be marred if the Sun should transit at the time the corresponding (Vedha) places." | Saturn: the Sun does not block | ✔ (gochar file: Saturn "vedha PD sl.5 (same as Mars: 3→12, 11→5, 6→9; the Sun does not block)") |
| 26.6 | बुध | 2→5, 4→3, 6→9, 8→1, 10→8, 11→12 | "planets other than the Moon" | ✔ |
| 26.7 | गुरु | 2→12, 11→8, 9→10, 5→4, 7→3 ("void of planets") | none | ✔ (gochar file, Jupiter section) |
| 26.8 | शुक्र | not used in this video | – | ⚠ see note |

Note (not used anywhere in this video): for Venus the wisdomlib English pairs the lists as "… 12th and 11th" → "… 6th and 3rd", i.e. 12→6 and 11→3, while the gochar file's table has 11→6 and 12→3. Venus is left out until the owner settles it.

Note: the page explains the Sun–Saturn exception as "there is no Vedha between the father and son"; not used.

## Rule (voice, plaques, cards, upload)

| # | Claim | Source 1 | Source 2 | Status |
|---|---|---|---|---|
| 1 | हर शुभ घर का एक वेध-स्थान होता है; वहाँ कोई (दूसरा) ग्रह हो, तो शुभ फल रुक सकता है (voice, plaques 1–2, explain, FAQ 1, caption) | PD 26.3–26.8 (table above): "auspicious … if … the corresponding vedha places … are not marred by any of the planets" | gochar file, "वेध (vedha): a good transit can be blocked (PD only)" | ✔ said as "रुक सकता है" (no promise) |
| 2 | वेध का नियम फलदीपिका 26, श्लोक 3–8 में; श्लोक 3 सूर्य, 4 चंद्र, 5 मंगल और शनि, 6 बुध, 7 गुरु, 8 शुक्र (screen "फलदीपिका 26.3–8", explain, FAQ 2) | wisdomlib PD 26 page (table above) | gochar file vedha table + Jupiter/Saturn sections (sl.3–8) | ✔ |
| 3 | शनि: तीसरे का वेध बारहवाँ, ग्यारहवें का पाँचवाँ, छठे का नौवाँ; सूर्य से शनि का वेध नहीं (voice, card PD 26.5, explain, FAQ 3) | PD 26.5 (table above) | gochar file, Saturn section | ✔ (the page gives Saturn's pairs as "the same remark" as Mars) |
| 4 | सूर्य-शनि और चंद्र-बुध एक-दूसरे का वेध नहीं करते (FAQ 6, caption) | PD 26.3 (Sun: "other than Saturn"), 26.5 (Saturn: not the Sun) | PD 26.4 (Moon: "other than Mercury"), 26.6 (Mercury: "other than the Moon"); gochar file exceptions column | ✔ |
| 4b | गुरु: 2→12, 11→8, 9→10, 5→4, 7→3 (FAQ 5) | PD 26.7 (table above) | gochar file, Jupiter section | ✔ |

## Worked example: the sky on 25 Dec 2026 (two sources each)

| # | Claim | Swiss Ephemeris (Lahiri, IST) | Drik Panchang (New Delhi) | Status |
|---|---|---|---|---|
| 5 | आज (25 दिसंबर) शनि मीन में | `rashi_sky.py 2026-12-25 06:00` and `20:15`: शनि मीन 13.9°; `rashi_saturn_ingress.py`: मीन 2025-03-29 21:44 → मेष 2027-06-03 05:28 | as `work/2026-12-23_sadesati_kya_hai/fact_check.md` row 1 (Drik 2026 page: no Saturn sign change in 2026; Saturn → Mesha June 3, 2027 06:23 AM) | ✔ |
| 6 | 25 दिसंबर को बुध धनु में | `rashi_sky.py` 25 Dec: बुध धनु 4.6°–5.5°; `rashi_transits.py`: बुध → धनु 2026-12-22 07:39, → मकर 2027-01-10 00:37 | Drik Budha transit pages: "22 Dec 2026 at 07:42 AM" (Dhanu); "January 10, 2027, Sunday at 12:39 AM" (Makara) (as `work/2026-12-22_budh_dhanu_agni/fact_check.md` rows 1–2) | ✔ |
| 7 | 25 दिसंबर को सूर्य भी धनु में | `rashi_sky.py` 25 Dec: सूर्य धनु 9.0°–9.6°; `rashi_transits.py`: सूर्य → धनु 2026-12-16 10:25, → मकर 2027-01-14 21:10 | Drik: Dhanu Sankranti 16 Dec 2026 10:29 AM; Makara Sankranti moment 14 Jan 2027 09:14 PM (as `work/2026-12-21_makar_surya_dhanu/fact_check.md` rows 1–2) | ✔ |
| 8 | No other planet in धनु that night that would change the example | `rashi_sky.py 2026-12-25 20:15`: चंद्र कर्क, मंगल सिंह, गुरु सिंह, शुक्र तुला, राहु मकर, केतु कर्क | – (drawing/check only) | ✔ (Mercury alone makes the point; Rahu/Ketu not needed) |

## Houses (only from `tools/scripts/rashi_house.py`)

| # | Claim | Check |
|---|---|---|
| 9 | मीन = मकर से तीसरा घर (voice "मकर राशि से तीसरे घर", plaque, FAQ 4, caption) | `rashi_house.py मीन` → मकर: 3 ✔ |
| 10 | धनु = मकर से बारहवाँ घर (voice "मकर से बारहवें घर, धनु में", plaque "वेध-स्थान बारहवाँ: धनु") | `rashi_house.py धनु` → मकर: 12 ✔ |

## Classical results (only from `strategy/gochar_results_BS104_PD26.md`)

| # | Line (voice + card + upload) | Source (verbatim, wisdomlib) | Status |
|---|---|---|---|
| 11 | बृहत्संहिता 104.4: तीसरे (और छठे) घर का शनि शुभ फल देता है (voice, card, explain) | BS 104.4: "… or when Mars and Saturn pass through the 6th and 3rd signs … the effects will be benefic" (the general rule; covers house 3) | ✔ |
| 12 | फलदीपिका 26.5: तीसरे शनि का वेध बारहवाँ घर; सूर्य से शनि का वेध नहीं (voice "बारहवें घर का ग्रह, ये फल रोक सकता है", card) | PD 26.5, rows 3 above | ✔ vedha verse (general, not a house-result verse) |
| 13 | "ये चंद्र राशि से, सामान्य नियम है" (voice); "जन्म-कुंडली देखकर ही पक्का कहा जा सकता है" (closing line added by the template; explain, FAQ 4, step, caption) | channel rule (STANDARDS §2 rule 5); gochar file "Wording rules" | ✔ |

No result for मकर beyond "शुभ फल रुक सकता है" is spoken. No death/illness wording, no retrograde claim, no promise.
