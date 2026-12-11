# Usage: tools/astro_venv/bin/python -I tools/scripts/rashi_transits.py   (ingresses, stations, eclipses; edit j0/j1 for the window)
"""Sidereal (Lahiri) sign ingresses, retro/direct stations, eclipses, 2026-12-11 .. 2028-01-01, times IST."""
import swisseph as swe, datetime as dt
swe.set_sid_mode(swe.SIDM_LAHIRI)
RASHI = ["मेष","वृषभ","मिथुन","कर्क","सिंह","कन्या","तुला","वृश्चिक","धनु","मकर","कुंभ","मीन"]
P = {"सूर्य": swe.SUN, "मंगल": swe.MARS, "बुध": swe.MERCURY, "गुरु": swe.JUPITER, "शुक्र": swe.VENUS, "शनि": swe.SATURN, "राहु": swe.MEAN_NODE}
FL = swe.FLG_SIDEREAL | swe.FLG_SPEED
j0 = swe.julday(2026, 12, 11, 0); j1 = swe.julday(2028, 1, 1, 0)
def ist(jd):
    y, m, d, h = swe.revjul(jd + 5.5 / 24)
    return dt.datetime(y, m, d) + dt.timedelta(hours=h)
def lon(jd, p): r = swe.calc_ut(jd, p, FL)[0]; return r[0], r[3]
ev = []
for name, p in P.items():
    step = 0.05 if p in (swe.SUN, swe.MERCURY, swe.VENUS, swe.MARS) else 0.25
    jd = j0; l0, s0 = lon(jd, p)
    while jd < j1:
        jn = jd + step; l1, s1 = lon(jn, p)
        if int(l1 // 30) != int(l0 // 30):
            a, b = jd, jn
            for _ in range(40):
                m = (a + b) / 2; lm, _ = lon(m, p)
                if int(lm // 30) == int(l0 // 30): a = m
                else: b = m
            ev.append((b, f"{name} → {RASHI[int(l1 // 30)]}" + (" (वक्री)" if s1 < 0 and p != swe.MEAN_NODE else "")))
        if p != swe.MEAN_NODE and (s0 < 0) != (s1 < 0):
            a, b = jd, jn
            for _ in range(40):
                m = (a + b) / 2; _, sm = lon(m, p)
                if (sm < 0) == (s0 < 0): a = m
                else: b = m
            lm, _ = lon(b, p)
            ev.append((b, f"{name} {'वक्री' if s1 < 0 else 'मार्गी'} in {RASHI[int(lm // 30)]} {lm % 30:.1f}°"))
        jd, l0, s0 = jn, l1, s1
# eclipses
jd = j0
while jd < j1:
    r = swe.sol_eclipse_when_glob(jd, swe.FLG_SWIEPH, 0); t = r[1][0]
    if t > j1: break
    ev.append((t, f"सूर्य ग्रहण (type {r[0]})")); jd = t + 10
jd = j0
while jd < j1:
    r = swe.lun_eclipse_when(jd, swe.FLG_SWIEPH, 0); t = r[1][0]
    if t > j1: break
    ev.append((t, f"चंद्र ग्रहण (type {r[0]})")); jd = t + 10
for t, e in sorted(ev):
    if any(k in e for k in ("बुध",)) : continue
    print(ist(t).strftime("%Y-%m-%d %H:%M"), e)
