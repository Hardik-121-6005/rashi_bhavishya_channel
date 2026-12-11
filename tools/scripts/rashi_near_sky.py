"""Usage: tools/astro_venv/bin/python -I tools/scripts/rashi_near_sky.py  (edit j0/j1). Near-term sky, 2026-12-11 .. 2027-02-01 IST: all planet ingresses (incl. Mercury), stations, amavasya/purnima, ekadashi tithi starts."""
import swisseph as swe, datetime as dt
swe.set_sid_mode(swe.SIDM_LAHIRI)
R = ["मेष","वृषभ","मिथुन","कर्क","सिंह","कन्या","तुला","वृश्चिक","धनु","मकर","कुंभ","मीन"]
P = {"सूर्य": swe.SUN, "मंगल": swe.MARS, "बुध": swe.MERCURY, "गुरु": swe.JUPITER, "शुक्र": swe.VENUS, "शनि": swe.SATURN, "राहु": swe.MEAN_NODE}
FL = swe.FLG_SIDEREAL | swe.FLG_SPEED
j0 = swe.julday(2026, 12, 11, 0); j1 = swe.julday(2027, 2, 1, 0)
ist = lambda jd: (lambda y, m, d, h: dt.datetime(y, m, d) + dt.timedelta(hours=h))(*swe.revjul(jd + 5.5 / 24)).strftime("%a %d %b %Y %H:%M")
lon = lambda jd, p: swe.calc_ut(jd, p, FL)[0]
ev = []
def bis(f, a, b):
    fa = f(a)
    for _ in range(45):
        m = (a + b) / 2
        if f(m) == fa: a = m
        else: b = m
    return b
for name, p in P.items():
    jd = j0
    while jd < j1:
        jn = jd + 0.05
        a, b = lon(jd, p), lon(jn, p)
        if int(a[0] // 30) != int(b[0] // 30):
            t = bis(lambda x: int(lon(x, p)[0] // 30), jd, jn)
            ev.append((t, f"{name} → {R[int(lon(t + 0.01, p)[0] // 30)]}" + (" (वक्री)" if b[3] < 0 and p != swe.MEAN_NODE else "")))
        if p != swe.MEAN_NODE and (a[3] < 0) != (b[3] < 0):
            t = bis(lambda x: lon(x, p)[3] < 0, jd, jn)
            ev.append((t, f"{name} {'वक्री' if b[3] < 0 else 'मार्गी'} ({R[int(b[0] // 30)]} {b[0] % 30:.1f}°)"))
        jd = jn
# tithi: elongation Moon - Sun (tropical difference is fine), tithi = floor(el / 12) + 1
el = lambda jd: (swe.calc_ut(jd, swe.MOON)[0][0] - swe.calc_ut(jd, swe.SUN)[0][0]) % 360
NAMES = {15: "पूर्णिमा तिथि शुरू", 30: "अमावस्या तिथि शुरू", 11: "शुक्ल एकादशी तिथि शुरू", 26: "कृष्ण एकादशी तिथि शुरू", 4: "शुक्ल चतुर्थी तिथि शुरू", 19: "कृष्ण चतुर्थी (संकष्टी) तिथि शुरू", 5: "शुक्ल पंचमी शुरू", 13: "शुक्ल त्रयोदशी (प्रदोष) शुरू", 28: "कृष्ण त्रयोदशी (प्रदोष) शुरू", 29: "कृष्ण चतुर्दशी (मासिक शिवरात्रि) शुरू", 8: "शुक्ल अष्टमी शुरू", 23: "कृष्ण अष्टमी शुरू"}
jd = j0
while jd < j1:
    jn = jd + 0.02
    ta, tb = int(el(jd) // 12) + 1, int(el(jn) // 12) + 1
    if ta != tb and tb in NAMES:
        t = bis(lambda x: int(el(x) // 12), jd, jn)
        moon = R[int(lon(t, swe.MOON)[0] // 30)]
        ev.append((t, f"{NAMES[tb]} (चंद्र {moon})"))
    jd = jn
for t, e in sorted(ev):
    print(ist(t), "·", e)
