"""Style frame for the राशि-भविष्य channel ("yantra" look). Sky of 12 Dec 2026 (Swiss Ephemeris, Lahiri)."""
import json, os
H = os.path.dirname(os.path.abspath(__file__))
pl = [dict(t="सू", sign=7), dict(t="बु", sign=7), dict(t="मं", sign=4), dict(t="गु", sign=4, hot=True), dict(t="शु", sign=6),
      dict(t="श", sign=11), dict(t="रा", sign=9), dict(t="के", sign=3), dict(t="चं", sign=9)]
props = dict(size=[1080, 1920], theme="yantra", look="yantra", total=300, hideProgress=True, zref=1,
             nodes=[dict(id="dial", x=0, y=0, at=0, kind="dial", size=430, fx="fade", hiTrack=[[0, 0], [40, 0], [110, 4]], planets=pl)],
             texts=[dict(x=540, y=1640, t="13 दिसंबर, सुबह 6:25", at=120, fs=58, color="#e9bf6a", screen=True),
                    dict(x=540, y=1715, t="गुरु वक्री · सिंह में", at=130, fs=44, color="#f6ead0", font="kalam", screen=True)],
             steps=[dict(id="a", ta=0, a=0, x=0, y=-20, z=1, banner=dict(kicker="राशि-भविष्य", title="गुरु उल्टे चलेंगे", sub="13 दिसंबर से 13 अप्रैल")),
                    dict(id="b", ta=170, a=200, x=0, y=-20, z=0.72, banner=dict(kicker="शास्त्र", title="सिंह राशि वालों", sub="गुरु आपकी ही राशि में"),
                         card=dict(icon="📜", title="फलदीपिका 26", lines=["गुरु शुभ: 2, 5, 7, 9, 11", "चंद्र राशि से गिनें"], at=200))])
json.dump(props, open(os.path.join(H, "style_props.json"), "w"), ensure_ascii=False)
