# Usage: tools/astro_venv/bin/python -I tools/scripts/rashi_saturn_ingress.py 2022 2037   (sidereal Lahiri, IST)
import swisseph as swe, datetime as dt
swe.set_sid_mode(swe.SIDM_LAHIRI)
R = ["मेष","वृषभ","मिथुन","कर्क","सिंह","कन्या","तुला","वृश्चिक","धनु","मकर","कुंभ","मीन"]
FL = swe.FLG_SIDEREAL
def ist(jd):
    y, m, d, h = swe.revjul(jd + 5.5 / 24); return (dt.datetime(y, m, d) + dt.timedelta(hours=h)).strftime("%Y-%m-%d %H:%M")
def sg(jd): return int(swe.calc_ut(jd, swe.SATURN, FL)[0][0] // 30)
import sys; y0, y1 = (int(a) for a in (sys.argv[1:3] or ["2022", "2037"])); jd = swe.julday(y0, 1, 1); end = swe.julday(y1, 1, 1); s0 = sg(jd)
while jd < end:
    jn = jd + 0.5; s1 = sg(jn)
    if s1 != s0:
        a, b = jd, jn
        for _ in range(40):
            m = (a + b) / 2
            if sg(m) == s0: a = m
            else: b = m
        print(ist(b), "शनि →", R[s1])
    jd, s0 = jn, s1
