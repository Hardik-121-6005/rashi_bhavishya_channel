"""Builds ideas.md + daily_plan.md for month 01 (12 Dec 2026 → 14 Jan 2027).
Run:  tools/astro_venv/bin/python -I strategy/month_01_2026-12-12_to_2027-01-14/build.py
Sky data = Swiss Ephemeris (Lahiri, IST); houses = tools/scripts/rashi_house.py; results = ../gochar_results_BS104_PD26.md.
Edit the N/F/W/K lists or SERIES windows below and re-run; never hand-edit the md files."""
import os, sys, datetime as dt
import swisseph as swe
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "scripts"))
from rashi_house import R, house  # noqa: E402

swe.set_sid_mode(swe.SIDM_LAHIRI)
FL = swe.FLG_SIDEREAL | swe.FLG_SPEED
D0, D1 = dt.date(2026, 12, 12), dt.date(2027, 1, 14)
DAYS = [D0 + dt.timedelta(i) for i in range((D1 - D0).days + 1)]
MIN_PER_DAY = 5
TIMES = ["05:30", "08:30", "12:30", "17:30", "20:00", "21:30", "22:30", "23:15"]
WD = ["सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि", "रवि"]
MON = {12: "दिसंबर", 1: "जनवरी"}
hd = lambda d: f"{d.day} {MON[d.month]}"

ORD = ["पहला", "दूसरा", "तीसरा", "चौथा", "पाँचवाँ", "छठा", "सातवाँ", "आठवाँ", "नौवाँ", "दसवाँ", "ग्यारहवाँ", "बारहवाँ"]
O = lambda h: ORD[h - 1]                                  # "छठा घर"
OBL = ["पहले", "दूसरे", "तीसरे", "चौथे", "पाँचवें", "छठे", "सातवें", "आठवें", "नौवें", "दसवें", "ग्यारहवें", "बारहवें"]
Ob = lambda h: OBL[h - 1]                                 # "छठे घर में"

# ---- favourable houses (gochar_results_BS104_PD26.md) ----
GOOD = {"सूर्य": {3, 6, 10, 11}, "चंद्र": {1, 3, 6, 7, 10, 11}, "मंगल": {3, 6, 11}, "बुध": {2, 4, 6, 8, 10, 11},
        "गुरु": {2, 5, 7, 9, 11}, "शुक्र": {1, 2, 3, 4, 5, 8, 9, 11, 12}, "शनि": {3, 6, 11}, "राहु": {3, 6, 10, 11}}
CONFLICT = {("मंगल", 10), ("शुक्र", 12)}
def lab(p, h):
    if (p, h) in CONFLICT: return "मतभेद"
    return "शुभ" if h in GOOD[p] else "सावधानी"

# ---- Moon for the daily dial ----
jd_ist = lambda d, h: swe.julday(d.year, d.month, d.day, h - 5.5)
sg = lambda jd, p: int(swe.calc_ut(jd, p, FL)[0][0] // 30)
def moon_day(d):
    a, chg = jd_ist(d, 6), None
    j = a
    while j < a + 1:
        n = j + 0.02
        if sg(j, swe.MOON) != sg(n, swe.MOON):
            lo, hi = j, n
            for _ in range(40):
                m = (lo + hi) / 2
                if sg(m, swe.MOON) == sg(j, swe.MOON): lo = m
                else: hi = m
            y, mo, dd, h = swe.revjul(hi + 5.5 / 24)
            t = dt.datetime(y, mo, dd) + dt.timedelta(hours=h)
            chg = (t, R[sg(hi + 0.001, swe.MOON)], R[sg(j, swe.MOON)])
        j = n
    main = R[sg(jd_ist(d, 12), swe.MOON)]  # sign in force at noon = the day's sign
    note = ""
    if chg:
        t, to, frm = chg
        tt = t.strftime("%H:%M") + ("" if t.date() == d else " (अगली सुबह)")
        note = f"{frm} → {to} {tt}"
    return main, note

# ---- items ----
ITEMS = {}   # id -> dict(cat, title, fmt, hook, src, data)
SLOTS = {d: [] for d in DAYS}
def add(i, day, cat, title, fmt, hook="", src="", data=""):
    ITEMS[i] = dict(cat=cat, title=title, fmt=fmt, hook=hook, src=src, data=data, day=day)
    if day is not None: SLOTS[day].append(i)

# A. daily dial (one per day, 05:30)
for d in DAYS:
    m, note = moon_day(d)
    good = [r for r in R if house(r, m) in GOOD["चंद्र"]]
    add(f"DL-{d:%m%d}", d, "A", f"{hd(d)} ({WD[d.weekday()]}): चंद्र {m} में, 12 राशियों का दिन", "D",
        f"आज चंद्रमा {m} में: {', '.join(good)} के लिए शुभ", "PD 26 sl.12 + BS 104 v.8–10",
        f"शुभ: {', '.join(good)}" + (f" · बदलाव: {note}" if note else ""))

def day(s): m, d = s.split("-"); return dt.date(2026 if int(m) == 12 else 2027, int(m), int(d))

# B. sky news (D = dial, all 12 rashis)
NEWS = [
    ("N01", "12-12", "शनि मार्गी हो गए (11 दिसंबर सुबह): 12 राशियों पर", "शनि अब सीधे: 3 जून तक मीन में, आपका कौन-सा घर?", "eph 11 Dec 05:59 · Drik 05:00"),
    ("N02", "12-12", "कल सुबह 6:25 से गुरु वक्री (13 दिसंबर – 13 अप्रैल)", "गुरु उल्टे चलेंगे: 25 जनवरी को वापस कर्क में", "eph 13 Dec 06:00 · Drik 06:25; → कर्क 25 Jan 01:31 / 00:52"),
    ("N03", "12-15", "कल सुबह सूर्य धनु में: खरमास शुरू, 12 राशियों पर", "16 दिसंबर 10:29 से 14 जनवरी: सूर्य आपके किस घर में", "eph 16 Dec 10:25 · Drik 10:29"),
    ("N04", "12-21", "कल सुबह बुध धनु में (22 दिसंबर 7:39)", "बुध का 8वाँ घर भी शुभ: शास्त्र की अनोखी बात", "eph 22 Dec 07:39 · Drik (check)"),
    ("N05", "12-28", "2027 में शनि बदलेंगे घर: 8 राशियों पर असर", "3 जून 2027: साढ़ेसाती किसकी शुरू, किसकी ख़त्म", "eph 3 Jun 05:28 · Drik 06:23"),
    ("N06", "12-29", "2027 के 10 बड़े ग्रह-दिन (कैलेंडर)", "ये तारीख़ें आज ही सेव कर लीजिए", "transits_2026-12_to_2027.txt"),
    ("N07", "12-30", "नए साल की रात शुक्र वृश्चिक में (1 जनवरी 11:22 PM)", "साल का पहला गोचर: 12 राशियों पर", "eph 1 Jan 23:22 · Drik (check)"),
    ("N08", "12-31", "2027 राशिफल: 12 राशियाँ, एक वीडियो में", "आपके 2027 के तीन बड़े मोड़", "Saturn/Jupiter/Rahu dates, Drik ✔"),
    ("N09", "01-08", "10 जनवरी शाम से मंगल वक्री (1 अप्रैल तक)", "80 दिन उल्टी चाल; 10 मार्च को वापस कर्क में", "eph 10 Jan 18:24; → कर्क 10 Mar 00:13; मार्गी 1 Apr"),
    ("N10", "01-09", "10 जनवरी: बुध मकर में", "पढ़ाई, बात, व्यापार: किसके लिए शुभ", "eph 10 Jan 00:37 · Drik (check)"),
    ("N11", "01-13", "कल रात 9:14 सूर्य मकर में: 12 राशियों पर", "उत्तरायण शुरू: सूर्य आपके किस घर में", "eph 14 Jan 21:10 · Drik 21:14"),
]
for i, d, t, h, s in NEWS: add(i, day(d), "B", t, "D", h, "rashi_house + gochar file", s)

# C. festival clarity (F); "(Drik check)" = verify before scripting
FEST = [
    ("F01", "12-13", "विवाह पंचमी 14 दिसंबर: राम-सीता विवाह का दिन", "पंचमी 13 Dec 4:47 PM – 14 Dec 7:15 PM", "Drik ✔"),
    ("F02", "12-14", "खरमास 16 दिसंबर – 14 जनवरी: परंपरा में क्या नहीं करते", "सूर्य गुरु की राशि में: इसलिए 'खर'मास (मान्यता)", "Drik (derived) ✔"),
    ("F03", "12-18", "मोक्षदा एकादशी + गीता जयंती 20 दिसंबर", "पारण 21 दिसंबर 7:10–9:13 सुबह", "Drik ✔"),
    ("F04", "12-21", "22 दिसंबर: साल की सबसे लंबी रात", "असली उत्तरायण आज, संक्रांति 14 जनवरी को क्यों?", "eph solstice 22 Dec 02:20 IST (tropical 270°)"),
    ("F05", "12-21", "प्रदोष व्रत 21/22 दिसंबर", "शुक्ल त्रयोदशी 21 Dec 17:36 से", "Drik (check)"),
    ("F06", "12-22", "मार्गशीर्ष पूर्णिमा + दत्तात्रेय जयंती 23 दिसंबर", "पूर्णिमा पर उच्च का चंद्रमा (वृषभ)", "Drik ✔ 23 Dec 10:47 AM – 24 Dec 6:57 AM"),
    ("F07", "12-25", "संकष्टी चतुर्थी 26/27 दिसंबर: चाँद कब?", "कृष्ण चतुर्थी 26 Dec 20:05 से", "Drik (check)"),
    ("F08", "01-01", "सफला एकादशी 3 जनवरी: साल की पहली एकादशी", "तिथि 2 Jan 2:24 PM – 3 Jan 4:08 PM", "Drik ✔"),
    ("F09", "01-04", "प्रदोष 4 जनवरी + मासिक शिवरात्रि 5 जनवरी", "दो व्रत, लगातार दो दिन", "Drik (check)"),
    ("F10", "01-05", "पौष अमावस्या: 6, 7 या 8 जनवरी?", "तिथि 6 Jan 11:13 PM – 8 Jan 1:53 AM", "Drik ✔"),
    ("F11", "01-11", "लोहड़ी 13 जनवरी", "आग, तिल, रेवड़ी: परंपरा", "second source needed (no Drik page)"),
    ("F12", "01-11", "मकर संक्रांति 14 या 15 जनवरी?", "संक्रांति 14 की रात, पुण्य काल 15 सुबह 7:15 – 5:46", "Drik ✔"),
    ("F13", "01-12", "संक्रांति का महापुण्य काल: सिर्फ़ 1 घंटा 45 मिनट", "15 जनवरी 7:15–9:00 सुबह", "Drik ✔"),
    ("F14", "01-13", "खरमास ख़त्म: शुभ काम कब से (15 जनवरी)", "विवाह-मुहूर्त फिर शुरू (परंपरा)", "Drik (derived) ✔"),
    ("F15", "01-14", "पोंगल 15 जनवरी", "दक्षिण की संक्रांति", "Drik ✔"),
]
for i, d, t, h, s in FEST: add(i, day(d), "C", t, "F", h, "Drik Panchang", s)

# D. weekly sky (Sundays)
for d in DAYS:
    if d.weekday() == 6:
        add(f"W-{d:%m%d}", d, "D", f"इस हफ़्ते का आकाश ({hd(d)} – {hd(d + dt.timedelta(6))})", "W",
            "हफ़्ते के ग्रह-बदलाव + व्रत, एक मिनट में", "near_term_sky.txt + Drik", "")

# E. per-rashi series: 12 singles each, spread evenly over the window, "शुभ" first
def spread(ids, a, b):
    ds = [day(a) + dt.timedelta(k) for k in range((day(b) - day(a)).days + 1)]
    n, out = len(ids), []
    for k, i in enumerate(ids): out.append((i, ds[min(len(ds) - 1, k * len(ds) // n)]))
    return out
ORDER = {"शुभ": 0, "मतभेद": 1, "सावधानी": 2}

def series(code, name, a, b, rows, src):
    rows = sorted(rows, key=lambda r: (ORDER[r["lab"]], R.index(r["r"])))
    for (r, d) in spread(rows, a, b):
        add(f"{code}-{R.index(r['r']) + 1:02d}", d, "E:" + code + ":" + name, r["title"], "S", r["hook"], src, r["data"])

# S0 Saturn margi (Saturn in मीन till 3 Jun 2027)
series("S0", "शनि मार्गी: आपकी राशि", "12-12", "12-17",
       [dict(r=r, lab=lab("शनि", h := house(r, "मीन")), title=f"{r} राशि: शनि मार्गी, आपका {O(h)} घर",
             hook=f"शनि अब सीधे: 3 जून तक आपके {Ob(h)} घर में ({lab('शनि', h)})", data=f"शनि मीन → घर {h} ({lab('शनि', h)})")
        for r in R], "BS 104 v.39–45 · PD 26 sl.22–23")
# S1 Jupiter retro: सिंह now → कर्क 25 Jan
series("S1", "गुरु वक्री: आपकी राशि", "12-13", "12-19",
       [dict(r=r, lab=lab("गुरु", h1 := house(r, "सिंह")), title=f"{r} राशि: गुरु वक्री, {O(h1)} घर → 25 जनवरी से {O(h2 := house(r, 'कर्क'))}",
             hook=f"6 हफ़्ते {O(h1)} घर ({lab('गुरु', h1)}), फिर {O(h2)} ({lab('गुरु', h2)})",
             data=f"सिंह {h1} {lab('गुरु', h1)} · कर्क {h2} {lab('गुरु', h2)}") for r in R],
       "BS 104 v.25–31 · PD 26 sl.18–20 (no retro-specific result)")
# S2 Sun in धनु (खरमास) 16 Dec – 14 Jan
series("S2", "खरमास में सूर्य: आपकी राशि", "12-15", "12-21",
       [dict(r=r, lab=lab("सूर्य", h := house(r, "धनु")), title=f"{r} राशि: खरमास के 30 दिन, सूर्य {Ob(h)} घर में",
             hook=f"16 दिसंबर – 14 जनवरी: सूर्य {Ob(h)} घर में ({lab('सूर्य', h)})", data=f"सूर्य धनु → घर {h} ({lab('सूर्य', h)})")
        for r in R], "BS 104 v.5–7 · PD 26 sl.9–11")
# S3 2027 yearly
def yr(r):
    s1, s2 = house(r, "मीन"), house(r, "मेष")
    g = [house(r, x) for x in ("सिंह", "कर्क", "सिंह", "कन्या")]
    ra = house(r, "मकर")
    good = sum(lab(p, h) == "शुभ" for p, h in [("शनि", s1), ("शनि", s2), ("राहु", ra)] + [("गुरु", x) for x in g])
    data = (f"शनि {s1}→{s2} (3 Jun; 20 Oct वापस {s1}) · गुरु सिंह {g[0]} → कर्क {g[1]} (25 Jan) → सिंह {g[2]} (26 Jun) → कन्या {g[3]} (26 Nov)"
            f" · राहु {ra} · शुभ गोचर-चरण {good}/7")
    return dict(r=r, lab="शुभ" if good >= 4 else ("मतभेद" if good == 3 else "सावधानी"),
                title=f"{r} राशि 2027: तीन बड़े मोड़, तीन तारीख़ें", hook="25 जनवरी, 3 जून, 26 जून: आपके घर कैसे बदलेंगे", data=data)
series("S3", "2027 वार्षिक राशिफल", "12-20", "12-31", [yr(r) for r in R], "BS 104 · PD 26 (Saturn, Jupiter); PD 26 sl.24 (Rahu)")
# S4 Saturn change 2027: साढ़ेसाती / ढैया, only rashis whose status changes
def sstat(h): return {12: "साढ़ेसाती चरण 1", 1: "साढ़ेसाती चरण 2", 2: "साढ़ेसाती चरण 3", 4: "ढैया (4)", 8: "ढैया (8)"}.get(h, "—")
rows4 = []
for r in R:
    a, b = sstat(house(r, "मीन")), sstat(house(r, "मेष"))
    if a != b:
        rows4.append(dict(r=r, lab="शुभ" if b == "—" else "सावधानी", title=f"{r} राशि: 3 जून 2027 से {('राहत: ' + a + ' ख़त्म') if b == '—' else b}",
                          hook=f"अभी: {a} → 3 जून से: {b} (20 अक्टूबर – 23 फ़रवरी 2028 शनि फिर मीन में)", data=f"{a} → {b}"))
series("S4", "2027 साढ़ेसाती / ढैया बदलाव", "12-24", "12-31", rows4, "tradition (साढ़ेसाती = 12/1/2 from Moon; ढैया = 4/8) + BS/PD house results")
# S5 Venus in वृश्चिक 1–29 Jan
series("S5", "शुक्र वृश्चिक में: आपकी राशि", "12-31", "01-05",
       [dict(r=r, lab=lab("शुक्र", h := house(r, "वृश्चिक")), title=f"{r} राशि: जनवरी में शुक्र आपके {Ob(h)} घर में",
             hook=f"1–29 जनवरी: शुक्र {Ob(h)} घर में ({lab('शुक्र', h)})", data=f"शुक्र वृश्चिक → घर {h} ({lab('शुक्र', h)})")
        for r in R], "BS 104 v.32–38 · PD 26 sl.21")
# S6 Mars retro in सिंह (10 Jan) → कर्क 10 Mar → मार्गी 1 Apr
series("S6", "मंगल वक्री: आपकी राशि", "01-05", "01-11",
       [dict(r=r, lab=lab("मंगल", h1 := house(r, "सिंह")), title=f"{r} राशि: मंगल वक्री, {O(h1)} घर → 10 मार्च से {O(h2 := house(r, 'कर्क'))}",
             hook=f"10 जनवरी – 10 मार्च {O(h1)} घर ({lab('मंगल', h1)}), फिर {O(h2)} ({lab('मंगल', h2)})",
             data=f"सिंह {h1} {lab('मंगल', h1)} · कर्क {h2} {lab('मंगल', h2)}") for r in R],
       "BS 104 v.11–18 · PD 26 sl.13–16 (no retro-specific result)")
# S7 Sun in मकर (संक्रांति) 14 Jan – 13 Feb
series("S7", "मकर संक्रांति: आपकी राशि", "01-10", "01-14",
       [dict(r=r, lab=lab("सूर्य", h := house(r, "मकर")), title=f"{r} राशि: संक्रांति से सूर्य आपके {Ob(h)} घर में",
             hook=f"14 जनवरी – 13 फ़रवरी: सूर्य {Ob(h)} घर में ({lab('सूर्य', h)})", data=f"सूर्य मकर → घर {h} ({lab('सूर्य', h)})")
        for r in R], "BS 104 v.5–7 · PD 26 sl.9–11")

# F. knowledge / explainers: fill any day below MIN_PER_DAY, in this order
KNOW = [
    ("K01", "अपनी चंद्र राशि कैसे जानें (जन्म-तारीख़ वाली राशि नहीं)", "आपकी असली राशि कौन-सी है?", "चंद्र राशि vs सूर्य राशि"),
    ("K02", "घर कैसे गिनें: अपनी राशि से 1, 2, 3…", "एक मिनट में अपना गोचर ख़ुद पढ़िए", "rashi_house rule"),
    ("K03", "वक्री का मतलब: ग्रह सच में उल्टा नहीं चलता", "धरती से देखने का भ्रम", "astronomy (apparent retrograde)"),
    ("K04", "साढ़ेसाती क्या है: 3 चरण, 7.5 साल", "12वाँ, पहला, दूसरा घर", "tradition + BS/PD"),
    ("K05", "ढैया क्या है: चौथा और आठवाँ शनि", "ढाई साल का 'कंटक'", "tradition + BS/PD"),
    ("K06", "वेध: शुभ गोचर भी रुक सकता है", "फलदीपिका का छुपा नियम", "PD 26 sl.3–8"),
    ("K07", "11वाँ घर: हर ग्रह यहाँ शुभ", "बृहत्संहिता का एक नियम", "BS 104 v.4"),
    ("K08", "राशि vs सूर्य-राशि (Western): 24° का फ़र्क़", "आपकी Instagram वाली राशि ग़लत क्यों?", "sidereal vs tropical, Lahiri"),
    ("K09", "राहु 2027 पूरे साल मकर में: आपकी राशि पर (D)", "फलदीपिका 26.24", "PD 26 sl.24"),
    ("K10", "12 संक्रांतियाँ: सूर्य हर महीने राशि बदलता है", "संक्रांति सिर्फ़ जनवरी में नहीं", "ephemeris"),
    ("K11", "स्मार्त और वैष्णव एकादशी: दो तारीख़ें क्यों", "पुत्रदा एकादशी 18/19 जनवरी से पहले", "Drik"),
    ("K12", "पारण क्या है, समय से क्यों", "व्रत खोलने का नियम", "Drik"),
    ("K13", "तिथि और तारीख़ अलग क्यों", "अमावस्या दो दिन क्यों दिखती है", "astronomy (Moon–Sun 12°)"),
    ("K14", "27 नक्षत्र: चंद्रमा का रोज़ का घर", "आपका जन्म-नक्षत्र", "tradition"),
    ("K15", "गुरु उच्च के कर्क में: 25 जनवरी से पहले", "उच्च ग्रह क्या होता है", "classical exaltation"),
    ("K16", "मंगल धरती के पास: 19 फ़रवरी 2027 विरोध (opposition)", "आसमान में लाल तारा", "eph opposition ~19 Feb"),
    ("K17", "6 फ़रवरी सूर्य ग्रहण: भारत में दिखेगा?", "मौनी अमावस्या पर ग्रहण, सूतक नहीं", "Drik ✔ not visible"),
    ("K18", "बुध का 8वाँ घर शुभ: शास्त्र की अनोखी बात", "जहाँ बाकी ग्रह डराते हैं", "BS 104 v.4"),
    ("K19", "ग्रंथों में मतभेद: मंगल 10वें घर में", "बृहत्संहिता हाँ, फलदीपिका ना", "BS v.17 vs PD sl.16"),
    ("K20", "भीष्म और उत्तरायण (महाभारत × ज्योतिष)", "बाण-शय्या पर इंतज़ार क्यों", "BORI verify count"),
    ("K21", "चंद्रमा हर ढाई दिन में राशि क्यों बदलता है", "इसलिए आपका 'आज' बदलता है", "astronomy (27.3-day orbit)"),
    ("K22", "कौन ग्रह एक राशि में कितना रुकता है", "सूर्य 1 महीना, गुरु 1 साल, शनि ढाई साल", "astronomy / ephemeris"),
    ("K23", "गोचर चंद्र राशि से ही क्यों", "बृहत्संहिता: 'from the Moon'", "BS 104 v.4"),
    ("K24", "शनि को 'मंद' क्यों कहते हैं", "29.5 साल में एक चक्कर", "astronomy"),
    ("K25", "कौन-सी राशि किस ग्रह की (स्वामी)", "आपकी राशि का स्वामी ग्रह", "BPHS (verify chapter)"),
    ("K26", "उच्च और नीच राशियाँ: 7 ग्रह", "गुरु कर्क में उच्च, मकर में नीच", "BPHS (verify chapter)"),
    ("K27", "खरमास में कौन-से काम परंपरा में चलते हैं", "सब कुछ बंद नहीं होता", "second source needed"),
    ("K28", "2027 के ग्रहण: कितने, भारत में कौन-सा", "तारीख़ें सेव करें", "eph + Drik (to compute)"),
    ("K29", "कुंडली के 12 घर: हर घर किस बात का", "पहला घर = आप", "BPHS (verify chapter)"),
    ("K30", "एक ही दिन में दो राशियों का 'आज' क्यों", "चंद्र दोपहर में राशि बदले तो", "ephemeris"),
]

# ---- schedule: fill days to MIN_PER_DAY with K items ----
kq = list(KNOW)
for d in DAYS:
    while len(SLOTS[d]) < MIN_PER_DAY and kq:
        i, t, h, s = kq.pop(0)
        add(i, d, "F", t, "K", h, s, "")
for i, t, h, s in kq:  # leftovers = reserve
    add(i, None, "F", t, "K", h, s, "reserve")

# ---- write ideas.md ----
CATS = [("A", "A. दैनिक चंद्र-राशिफल (daily dial, every day 05:30)"), ("B", "B. ग्रह-समाचार (sky news, dial with all 12 rashis)"),
        ("C", "C. व्रत-त्योहार clarity (F)"), ("D", "D. इस हफ़्ते का आकाश (every Sunday)")]
L = ["# Month 01 ideas · 12 Dec 2026 → 14 Jan 2027", "",
     "Generated by `build.py` (do not hand-edit). Dates come from the Swiss Ephemeris (Lahiri, IST) + Drik Panchang. Houses come from `rashi_house.py`. Results come from [gochar_results_BS104_PD26.md](../gochar_results_BS104_PD26.md).",
     "Labels: **शुभ** = favourable in both texts · **सावधानी** = not favourable · **मतभेद** = the texts disagree.", "",
     f"**Total ideas: {len(ITEMS)}** (scheduled {sum(1 for v in ITEMS.values() if v['day'])}, reserve {sum(1 for v in ITEMS.values() if not v['day'])}).", ""]
for c, name in CATS:
    rows = [(i, v) for i, v in ITEMS.items() if v["cat"] == c]
    L += [f"## {name}: {len(rows)}", "", "| ID | Publish | Title | Hook | Data / source check |", "|---|---|---|---|---|"]
    L += [f"| {i} | {hd(v['day'])} | {v['title']} | {v['hook']} | {v['data']} {('· ' + v['src']) if c != 'A' else ''} |" for i, v in rows]
    L.append("")
scodes = sorted({v["cat"] for v in ITEMS.values() if v["cat"].startswith("E:")}, key=lambda x: int(x.split(":")[1][1:]))
L += ["## E. Per-rashi series (S): one reel per rashi, the biggest share-driver", ""]
for sc in scodes:
    _, code, name = sc.split(":", 2)
    rows = sorted([(i, v) for i, v in ITEMS.items() if v["cat"] == sc], key=lambda x: x[1]["day"])
    L += [f"### {code} · {name} ({len(rows)}) · source: {rows[0][1]['src']}", "", "| ID | Publish | Title | Hook | Data |", "|---|---|---|---|---|"]
    L += [f"| {i} | {hd(v['day'])} | {v['title']} | {v['hook']} | {v['data']} |" for i, v in rows]
    L.append("")
rows = [(i, v) for i, v in ITEMS.items() if v["cat"] == "F"]
L += [f"## F. ज्ञान / explainers (K): {len(rows)} (fill quiet days; reserve ones are used for news-free gaps)", "", "| ID | Publish | Title | Hook | Source |", "|---|---|---|---|---|"]
L += [f"| {i} | {hd(v['day']) if v['day'] else 'reserve'} | {v['title']} | {v['hook']} | {v['src']} |" for i, v in rows]
L += ["", "## G. Related future items (beyond 14 Jan; plan them in month 02, build ahead when a slot is free)", "",
      "| ID | When | Idea | Why now |", "|---|---|---|---|",
      "| X01 | publish 18–24 Jan | गुरु → कर्क (उच्च, वक्री) 25 Jan: 12 singles + D | biggest Jupiter event of the season |",
      "| X02 | 16 Jan | पौष पुत्रदा एकादशी: 18 या 19? | स्मार्त/वैष्णव split |",
      "| X03 | 20 Jan | पौष पूर्णिमा: माघ स्नान शुरू (22 Jan) | Drik ✔ |",
      "| X04 | 23 Jan | सकट चौथ 25 Jan: चंद्रोदय 9:16 PM | Drik ✔ |",
      "| X05 | 26–27 Jan | बुध → कुंभ (28 Jan), शुक्र → धनु (29 Jan) | D videos |",
      "| X06 | 2 Feb | मौनी अमावस्या + सूर्य ग्रहण 6 Feb (भारत में सूतक नहीं) | Drik ✔ |",
      "| X07 | 7 Feb | वसंत पंचमी 11 Feb, मुहूर्त 7:03–12:36 | Drik ✔ |",
      "| X08 | 10–13 Feb | सूर्य → कुंभ 13 Feb 10:09: 12 singles | eph |",
      "| X09 | 3–8 Mar | मंगल वापस कर्क में (10 Mar) | eph |",
      "| X10 | May 2027 | शनि → मेष 3 Jun: 12 singles (वृषभ one built in the old look: `reference/2027-06-03_vrishabh_sadesati`) | eph + Drik ✔ |",
      "| X11 | Jun 2027 | गुरु → सिंह 26 Jun | eph + Drik ✔ |",
      "| X12 | Oct–Nov 2027 | शनि वापस मीन 20 Oct; गुरु → कन्या 26 Nov | eph |", "",
      "## H. New updates that come up daily", "",
      "Some news can't be listed today (a new ग्रह-योग, a news-driven question, a trending comment theme). Each day keeps **one flex slot (21:30)**:",
      "1. Add the item to `build.py` (category B or C) with its date.",
      "2. Verify it in 2 sources: ephemeris + Drik, and the gochar file for results.",
      "3. Re-run `build.py`. A K item moves to reserve automatically.", "More than 5 on a day is fine; the plan has no upper cap.", ""]
open(os.path.join(HERE, "ideas.md"), "w").write("\n".join(L))

# ---- write daily_plan.md ----
P = ["# Daily publishing plan · 12 Dec 2026 → 14 Jan 2027 (minimum 5 a day)", "",
     "Generated by `build.py` together with [ideas.md](ideas.md). The IDs link the two files.",
     "Format codes: **D** dial (all 12), **S** single rashi, **F** festival clarity, **W** weekly, **K** explainer.", "",
     "Suggested times (IST): 05:30 daily dial · 08:30 · 12:30 · 17:30 · 20:00 · 21:30 flex/news · 22:30+ extra.", ""]
tot = 0
for d in DAYS:
    ids = SLOTS[d]
    order = sorted(ids, key=lambda i: ("A B C D E F".split().index(ITEMS[i]["cat"][0]), i))
    tot += len(order)
    P += [f"## {hd(d)} {d.year} ({WD[d.weekday()]}): {len(order)} videos", "", "| Time | ID | Fmt | Video | Hook |", "|---|---|---|---|---|"]
    P += [f"| {TIMES[min(k, len(TIMES) - 1)]} | {i} | {ITEMS[i]['fmt']} | {ITEMS[i]['title']} | {ITEMS[i]['hook']} |" for k, i in enumerate(order)]
    P.append("")
P += ["## Production (how 5+ a day stays possible)", "",
      f"- **{tot} videos in {len(DAYS)} days** (avg {tot / len(DAYS):.1f}/day).",
      "- **Build ahead:** all daily dials (A) and all series singles (E) are pure data. They come from one template per format, so they can be rendered 3–5 days ahead.",
      "  - Only B/C news needs a same-day check.",
      "- **Templates to build once:**",
      "  1. `daily_dial` (A)",
      "  2. `sky_news_dial` (B)",
      "  3. `rashi_single` (E: kundli + leaf card + 3-point list)",
      "  4. `festival_clarity` (C)",
      "  5. `weekly_sky` (D)",
      "- **Machine time:** voice ≈ 10–15 min + render ≈ 4–5 min per 60 s short, about 2–2.5 h a day through the queue (one job at a time).",
      "- **Same day order:** news → today's dial → singles for 2 days ahead.",
      "- **Before any S item:** check its 'Data' column in ideas.md against `rashi_house.py` (already computed here) and quote the house line from the gochar file.", ""]
open(os.path.join(HERE, "daily_plan.md"), "w").write("\n".join(P))
print("ideas", len(ITEMS), "scheduled", tot, "days", len(DAYS))
for d in DAYS: print(d, len(SLOTS[d]), end=" | ")
print()
