# 2026-12-13_mesh_shani_margi · मेष: शनि मार्गी, बारहवाँ घर · fact check (EXAMPLE)

Copy to `work/<date>_<slug>/fact_check.md` and write one row per claim: every spoken line, every screen text, every FAQ answer.
`finish` refuses the video while this file has no table or still has open to-do marks (the words TO-DO or "check" in brackets).

Checked: <date>.

## Dates (two sources each)

| # | Claim | Swiss Ephemeris (Lahiri, IST) | Drik Panchang (New Delhi) | Status |
|---|---|---|---|---|
| 1 | 11 दिसंबर 2026 की सुबह शनि मार्गी, मीन में | 2026-12-11 05:59, मीन 13.7° (`rashi_near_sky.py`) | <Drik page text> | ✔ |
| 2 | शनि 3 जून 2027 तक मीन में | next sign change 2027-06-03 05:28 (`rashi_transits.py`) | "June 3, 2027 … 06:23 AM" | ✔ |
| 3 | 3 जून 2027 को शनि मेष में | 2027-06-03 05:28 | "June 3, 2027 … 06:23 AM" | ✔ |
| 4 | Dial coins (all planets) | `sky.json` from `rashi_sky.py` at `sky_at` | not needed (drawing only) | ✔ |

## Houses (only from `tools/scripts/rashi_house.py`; the template refuses any other house number)

| # | Claim | Check |
|---|---|---|
| 5 | मीन = 12th from मेष | `rashi_house.py मीन` → मेष: 12 ✔ |
| 6 | मेष = 1st from मेष | `rashi_house.py मेष` → मेष: 1 ✔ |

## Classical results (only from `strategy/gochar_results_BS104_PD26.md`)

| # | Line | Source (verbatim) | Status |
|---|---|---|---|
| 7 | बृहत्संहिता: बारहवें शनि को दुख का समय | BS 104.45: "the person will suffer much grief." | ✔ |
| 8 | फलदीपिका: मन ऐसे काम में थकता है, जिसका फल न मिले | PD 26.23: "wearied by being engaged in a worthless and fruitless business" | ✔ |

## Beliefs (spoken as मान्यता / परंपरा, no source needed)

| # | Line | Status |
|---|---|---|
| 9 | मान्यता है कि यहीं से साढ़ेसाती शुरू होती है | ✔ said as "मान्यता है कि" |
| 10 | मान्यता है कि हनुमान जी की भक्ति सहारा देती है | ✔ said as "मान्यता है कि" |
