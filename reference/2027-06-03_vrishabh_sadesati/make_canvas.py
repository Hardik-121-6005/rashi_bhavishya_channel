"""राशि-भविष्य · 2027-06-03_vrishabh_sadesati · वृषभ: साढ़ेसाती की तारीख़. Canvas-tour props, theme "jyotish" (portrait short).

    python3 -I make_canvas.py short [stills|render|cover]

Reference look: @rashidecoded reels (strategy/00_reference_analysis.md). Dark green-black with
gold, one hero planet, a North-Indian चंद्र कुंडली with the viewer's rashi in house 1, a date timeline, book notes.
Every date and house is in fact_check.md (Swiss Ephemeris + Drik Panchang; houses from tools/scripts/rashi_house.py).
To make another rashi: change RASHI, the house numbers come from rashi_house.house().
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "tools", "scripts"))
import canvas_kit as ck
from rashi_house import R, house

cut = ck.Cut(__file__, "short")
F, A, E = cut.line_f, cut.start, cut.end
nodes, edges, shapes, texts = [], [], [], []
GOLD, CREAM, DIM = "#e8c77e", "#f4ead2", "#8fa597"
RASHI = "वृषभ"
H_NOW, H_NEXT = house(RASHI, "मीन"), house(RASHI, "मेष")       # 11, 12
assert (H_NOW, H_NEXT) == (11, 12)


def txt(x, y, t, at, fs=40, color=CREAM, font="yatra", **kw):
    texts.append(dict(x=x, y=y, t=t, at=at, fs=fs, color=color, font=font, **kw))


def poly(pts, close=True):
    return "M" + " L".join(f"{x:.0f},{y:.0f}" for x, y in pts) + (" Z" if close else "")


# ---------- hero: Shani ----------
nodes.append(dict(id="shani_hero", x=0, y=0, at=0, kind="planet", ring=True, tone="#c9a46a", size=150, fx="fade",
                  until=A("chaal") + 20))
txt(0, 340, "3 जून 2027", F("intro", 1), fs=96, color=GOLD, until=A("chaal") + 10)
txt(0, 440, "डरना, या तैयारी?", F("intro", 2), fs=52, color=CREAM, font="kalam", until=A("chaal") + 10)

# ---------- चंद्र कुंडली (North-Indian), RASHI in house 1 ----------
KX, KY, S = 0, 1800, 420
corner = lambda sx, sy: (KX + sx * S, KY + sy * S)
mid = lambda sx, sy: (KX + sx * S / 2, KY + sy * S / 2)
HP = {
    1: [(KX, KY - S), mid(1, -1), (KX, KY), mid(-1, -1)], 4: [(KX - S, KY), mid(-1, -1), (KX, KY), mid(-1, 1)],
    7: [(KX, KY + S), mid(1, 1), (KX, KY), mid(-1, 1)], 10: [(KX + S, KY), mid(1, -1), (KX, KY), mid(1, 1)],
    2: [corner(-1, -1), (KX, KY - S), mid(-1, -1)], 3: [corner(-1, -1), (KX - S, KY), mid(-1, -1)],
    5: [(KX - S, KY), corner(-1, 1), mid(-1, 1)], 6: [corner(-1, 1), (KX, KY + S), mid(-1, 1)],
    8: [(KX, KY + S), corner(1, 1), mid(1, 1)], 9: [corner(1, 1), (KX + S, KY), mid(1, 1)],
    11: [(KX + S, KY), corner(1, -1), mid(1, -1)], 12: [corner(1, -1), (KX, KY - S), mid(1, -1)],
}
HC = {h: (sum(p[0] for p in v) / len(v), sum(p[1] for p in v) / len(v)) for h, v in HP.items()}
k0 = A("chaal") + 4
frame = poly([corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)])
diag = f"M{KX - S},{KY - S} L{KX + S},{KY + S} M{KX + S},{KY - S} L{KX - S},{KY + S}"
diamond = poly([(KX, KY - S), (KX + S, KY), (KX, KY + S), (KX - S, KY)])
for d in (frame, diag, diamond):
    shapes.append(dict(d=d, at=k0, dur=40, stroke=GOLD, w=3))
r0 = R.index(RASHI)
for h in range(1, 13):
    cx, cy = HC[h]
    rn = (r0 + h - 1) % 12
    txt(cx, cy + (24 if h in (1, 4, 7, 10) else 14), str(rn + 1), k0 + 30 + 3 * h, fs=34, color=DIM)
for h, nm in ((1, RASHI + " (आप)"), (H_NOW, "मीन"), (H_NEXT, "मेष"), (2, "मिथुन")):
    cx, cy = HC[h]
    txt(cx, cy - (34 if h in (1, 4, 7, 10) else 30), nm, k0 + 40, fs=34 if h == 1 else 30, color=GOLD if h == 1 else CREAM, font="kalam")
txt(KX, KY - S - 60, "चंद्र कुंडली · " + RASHI + " राशि", k0 + 20, fs=44, color=GOLD)

# Shani token in the chart: 11th now → 12th on 3 June → back to the 11th for "अभी" (the present)
f1, f2 = F("chaal", 1), F("chaal", 2)
xa, ya = HC[H_NOW]
xb, yb = HC[H_NEXT]
nodes.append(dict(id="shani", x=xa, y=ya, at=f1, kind="planet", ring=True, tone="#c9a46a", size=40, label="शनि", lab="b", fs=32, fx="pop",
                  track=[[f1, xa, ya + 20], [f2 + 20, xa, ya + 20], [f2 + 70, xb, yb + 20], [A("abhi"), xb, yb + 20], [A("abhi") + 50, xa, ya + 20]]))


def lit(h, at, until, color="rgba(232,199,126,0.22)"):
    shapes.append(dict(d=poly(HP[h]), at=at, dur=1, stroke=GOLD, fill=color, fillAt=at, w=4, until=until))


lit(H_NEXT, F("chaal", 3), E("sadesati"))
fs1 = F("sadesati", 1)
for i, h in enumerate((12, 1, 2)):
    lit(h, fs1 + 40 * i, E("sadesati"))
    cx, cy = HC[h]
    txt(cx, cy + (95 if h == 1 else 72), "ढाई साल", fs1 + 40 * i + 10, fs=28, color=GOLD, font="kalam", until=E("sadesati"))
txt(KX, KY + S + 90, "12 · 1 · 2 = लगभग साढ़े सात साल", F("sadesati", 2), fs=46, color=GOLD, until=E("sadesati") + 10)
txt(KX, KY + S + 150, "परंपरा: साढ़ेसाती", F("sadesati", 2) + 20, fs=34, color=DIM, font="kalam", until=E("sadesati") + 10)

# ---------- timeline (vertical) ----------
TX, T0 = -330, 2700
TL = [("t1", 2760, "3 जून 2027", "शनि मेष में · साढ़ेसाती शुरू", F("mod", 0)),
      ("t2", 3000, "20 अक्टूबर 2027", "वक्री शनि, मीन में वापस", F("mod", 1)),
      ("t3", 3240, "23 फ़रवरी 2028", "फिर मेष में", F("mod", 2)),
      ("t4", 3620, "2034", "साढ़ेसाती का अंत", F("mod", 3))]
for i, (tid, y, lab, sub, at) in enumerate(TL):
    nodes.append(dict(id=tid, x=TX, y=y, at=at, kind="dot", color=GOLD, size=30, label=lab, sub=sub, lab="r", fs=46, fx="pop", until=E("mod") + 30))
    if i:
        py, pat = TL[i - 1][1], TL[i - 1][4]
        shapes.append(dict(d=f"M{TX},{py} L{TX},{y}", at=at - 20, dur=20, until=E("mod") + 20, stroke=GOLD if i != 2 else "rgba(232,199,126,0.6)", w=5,
                           **({"dash": "10 14"} if i == 2 else {})))
txt(TX + 40, 3120, "(रुकावट)", F("mod", 2), fs=30, color=DIM, font="kalam", anchor="start", until=E("mod") + 20)

# ---------- the two books ----------
nodes.append(dict(id="bs", x=0, y=4260, at=F("shastra", 1), kind="note", label="बृहत्संहिता 104.45", sub="बारहवाँ शनि: \"बहुत दुख\"",
                  color="#f3e6c4", fs=46, size=18, fx="drop"))
nodes.append(dict(id="pd", x=0, y=4640, at=F("shastra", 2), kind="note", label="फलदीपिका 26.23", sub="\"ऐसे काम में थकान, जिसका फल न मिले\"",
                  color="#f3e6c4", fs=46, size=18, fx="drop"))
txt(0, 4020, "शास्त्र क्या कहते हैं?", A("shastra") + 6, fs=56, color=GOLD)

# ---------- अभी: Shani in the 11th, good in both texts ----------
fa = F("abhi", 1)
lit(H_NOW, fa, E("abhi"), "rgba(120,200,140,0.25)")
cx, cy = HC[H_NOW]
txt(cx + 200, cy + 30, "अभी · शुभ", fa + 20, fs=40, color="#9fe0b0", until=E("abhi") + 10)

# ---------- पहला कदम ----------
KY2 = 5500
txt(0, KY2 - 260, "पहला कदम", A("kadam") + 6, fs=64, color=GOLD)
steps_ = [("c1", "3 जून से पहले", "अधूरे काम पूरे", F("kadam", 1)), ("c2", "नया काम", "दो बार सोचकर", F("kadam", 2)),
          ("c3", "हनुमान भक्ति", "मान्यता है: सहारा", F("kadam", 3))]
for i, (cid, lab, sub, at) in enumerate(steps_):
    nodes.append(dict(id=cid, x=0, y=KY2 - 60 + 220 * i, at=at, kind="note", label=lab, sub=sub, color="#f3e6c4", fs=46, size=18, fx="drop"))
nodes.append(dict(id="diya", x=0, y=KY2 + 580, at=F("kadam", 3) + 20, kind="item", icon="🪔", size=44, fx="pop"))
txt(0, KY2 + 760, "किसी वृषभ राशि वाले को भेजिए", F("kadam", 4), fs=50, color=GOLD)

# ---------- steps ----------
K = "राशि-भविष्य"
cut.step("intro", 0, 120, 0.82, banner=dict(kicker=K, title="वृषभ राशि", sub="साढ़ेसाती की तारीख़ तय"))
cut.step("chaal", 0, KY, 0.8, focus=["shani"], banner=dict(kicker="शनि की चाल", title="मीन से मेष", sub="3 जून 2027, सुबह"))
cut.step("sadesati", 0, KY, 0.8, banner=dict(kicker="परंपरा", title="साढ़ेसाती क्या है?", sub="चंद्र राशि से 12, 1, 2"))
cut.step("mod", 60, 3190, 0.82, focus=["t1", "t2", "t3", "t4"], banner=dict(kicker="एक मोड़", title="रुककर, फिर शुरू", sub="वक्री शनि का खेल"))
cut.step("shastra", 0, 4450, 0.82, focus=["bs", "pd"], banner=dict(kicker="शास्त्र", title="बारहवाँ शनि", sub="वराहमिहिर · मंत्रेश्वर"))
cut.step("abhi", 0, KY, 0.74, focus=["shani"], banner=dict(kicker="अच्छी ख़बर", title="अभी: ग्यारहवाँ शनि", sub="3 जून तक"),
         card=dict(icon="✨", title="ग्यारहवाँ शनि", lines=["फलदीपिका 26.23: सुख और धन", "बृहत्संहिता 104.4: 11वें में", "हर ग्रह शुभ"], at=F("abhi", 2) - 16))
cut.step("kadam", 0, KY2 + 180, 0.8, focus=["c1", "c2", "c3"], banner=dict(kicker="तैयारी", title="आपका पहला कदम", sub="3 जून से पहले"))
for s in cut.steps:
    s.pop("n", None)
props = dict(theme="jyotish", nodes=nodes, edges=edges, shapes=shapes, texts=texts, zref=0.8, hideProgress=True)
cut.finish(props, cover_marks=[f"chart={(E('sadesati') - 20) / 30:.2f}", f"hero={(E('intro') - 10) / 30:.2f}"])
