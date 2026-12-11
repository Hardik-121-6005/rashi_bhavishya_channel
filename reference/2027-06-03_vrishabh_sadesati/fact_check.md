# राशि-भविष्य · 2027-06-03_vrishabh_sadesati: वृषभ, साढ़ेसाती शुरू: fact check (short)

Checked 2026-12-11.

**Two kinds of claim:**
- **Dates and positions** must match two independent sources:
  - Swiss Ephemeris (pyswisseph, sidereal Lahiri, IST), via tools/scripts/rashi_transits.py and rashi_saturn_ingress.py (venv tools/astro_venv)
  - Drik Panchang, New Delhi
- **Results:** spoken only as what a named classical text says, or as परंपरा/मान्यता. Texts:
  - Brihat Samhita ch. 104 (Varahamihira; tr. N. Chidambaram Iyer, 1884; wisdomlib doc229368)
  - Phaladeepika ch. 26 (Mantreswara; tr. V. Subrahmanya Sastri; wisdomlib doc1621598)

## Dates

| # | Script claim | Swiss Ephemeris | Drik Panchang | Status |
|---|---|---|---|---|
| 1 | शनि अभी मीन में | Saturn → मीन 2025-03-29 21:44; no sign change in 2026 | 2026 page: no sign change in 2026 | ✔ |
| 2 | 3 जून 2027 की सुबह शनि → मेष | 2027-06-03 05:28 | "June 3, 2027, Thursday at 06:23 AM" | ✔ (both morning) |
| 3 | 20 अक्टूबर, वक्री शनि मीन में लौटेंगे | 2027-10-20 07:12, retrograde (वक्री from 2027-08-09) | "October 20, 2027, Wednesday at 06:05 AM" (retro symbol); retro Aug 9 – Dec 24, 2027 | ✔ |
| 4 | 23 फ़रवरी 2028 से फिर मेष में | 2028-02-23 19:24 | "February 23, 2028, Wednesday at 08:00 PM" | ✔ |
| 5 | साढ़ेसाती 2034 तक | Saturn leaves मिथुन (2nd from वृषभ) 2034-07-13 04:23 | Drik 2034 page 404 (not checked) | ✔ (one source; the ephemeris is validated on कर्क 2004-09-06, कन्या 2009-09-10, तुला 2011-11-15). Said only as "2034 तक" |
| 6 | तीन जून तक शनि आपके ग्यारहवें घर में (मीन) | in मीन from 2025-03-29 till 2027-06-03 05:28 | same as rows 1–2 | ✔ |

## Houses (counted from the Moon sign, computed with tools/scripts/rashi_house.py, never by hand)

| # | Claim | Check |
|---|---|---|
| 7 | मीन = 11th from वृषभ | rashi_house.py मीन → वृषभ: 11 ✔ |
| 8 | मेष = 12th from वृषभ | rashi_house.py मेष → वृषभ: 12 ✔ |
| 9 | (removed) The first draft said "25 जनवरी से गुरु आपके ग्यारहवें घर में". That was wrong: कर्क is the **3rd** from वृषभ (counted backwards by hand). The beat was replaced on 2026-12-11, before any render, by row 6 + row 14. | fixed |

## Classical results quoted

| # | Script line | Source (verbatim, wisdomlib) | Status |
|---|---|---|---|
| 10 | बृहत्संहिता, बारहवें शनि को दुख का समय बताती है | BS 104.45 (Saturn, 12th house): "the person will suffer much grief." | ✔ |
| 11 | फलदीपिका: मन ऐसे काम में थकता है, जिसका फल न मिले | PD 26.23: "When Saturn is in the 12th house, the native will be wearied by being engaged in a worthless and fruitless business" | ✔ |
| 12 | साढ़ेसाती = चंद्र से 12, 1, 2 में शनि, ढाई-ढाई साल (परंपरा) | Not a term in BS/PD; a widely held tradition. PD 26.33 groups Saturn in the 12th and 1st with danger. | ✔ spoken as "परंपरा में" |
| 14 | ग्यारहवें शनि को दोनों ग्रंथ शुभ मानते हैं | PD 26.23: "Saturn in the 11th house confers all kinds of happiness and wealth on the native"; BS 104.4: "All the planets (graha) produce benefic effects when they pass through the 11th house from the Moon" | ✔ |
| 13 | मान्यता है कि हनुमान जी की भक्ति साढ़ेसाती में सहारा देती है | Folk tradition, no scripture claimed | ✔ spoken as "मान्यता है कि" |
