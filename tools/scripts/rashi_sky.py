"""Where every planet is at one moment (IST), sidereal Lahiri, Swiss Ephemeris. Prints JSON.
The template (yantra_template.py) runs this to place the brass coins on the dial, so the dial is never drawn by hand.

    tools/astro_venv/bin/python -I tools/scripts/rashi_sky.py 2026-12-13 [06:00]
"""
import json, sys
import swisseph as swe

swe.set_sid_mode(swe.SIDM_LAHIRI)
R = ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"]
P = [("सू", "सूर्य", swe.SUN), ("चं", "चंद्र", swe.MOON), ("मं", "मंगल", swe.MARS), ("बु", "बुध", swe.MERCURY),
     ("गु", "गुरु", swe.JUPITER), ("शु", "शुक्र", swe.VENUS), ("श", "शनि", swe.SATURN), ("रा", "राहु", swe.MEAN_NODE)]

date = sys.argv[1]
hm = sys.argv[2] if len(sys.argv) > 2 else "06:00"
y, m, d = map(int, date.split("-"))
hh, mm = map(int, hm.split(":"))
jd = swe.julday(y, m, d, hh + mm / 60 - 5.5)
out = []
for t, name, p in P:
    lon, _, _, speed = swe.calc_ut(jd, p, swe.FLG_SIDEREAL | swe.FLG_SPEED)[0][:4]
    out.append(dict(t=t, name=name, sign=int(lon // 30), rashi=R[int(lon // 30)], deg=round(lon % 30, 2),
                    retro=bool(speed < 0 and p not in (swe.SUN, swe.MOON, swe.MEAN_NODE))))
    if p == swe.MEAN_NODE:
        k = (lon + 180) % 360
        out.append(dict(t="के", name="केतु", sign=int(k // 30), rashi=R[int(k // 30)], deg=round(k % 30, 2), retro=False))
print(json.dumps(dict(when=f"{date} {hm} IST", zodiac="sidereal Lahiri", source="Swiss Ephemeris", planets=out), ensure_ascii=False, indent=1))
