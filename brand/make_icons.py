"""Channel icon options (yantra look). Writes icon_A/B/C.html + preview.html; render with Chrome headless (see bottom)."""
import math, os, subprocess
H = os.path.dirname(os.path.abspath(__file__))
COL = ["#d9483b", "#3f9a5b", "#e0b23a", "#c9d6e3", "#e8892f", "#6dbf8a", "#5b8fd6", "#a8355a", "#d4a017", "#7d8296", "#2fa3b5", "#8d6cc9"]
FONT = '<link href="https://fonts.googleapis.com/css2?family=Rozha+One&display=block" rel="stylesheet">'

def P(r, a):  # polar, angle in deg, 0 = top, clockwise
    t = math.radians(a - 90)
    return r * math.cos(t), r * math.sin(t)

def sector(r0, r1, a0, a1):
    x0, y0 = P(r1, a0); x1, y1 = P(r1, a1); x2, y2 = P(r0, a1); x3, y3 = P(r0, a0)
    return f"M{x0:.2f},{y0:.2f} A{r1},{r1} 0 0 1 {x1:.2f},{y1:.2f} L{x2:.2f},{y2:.2f} A{r0},{r0} 0 0 0 {x3:.2f},{y3:.2f}Z"

DEFS = """<defs>
 <radialGradient id="bg" cx="50%" cy="45%" r="62%"><stop offset="0%" stop-color="#23245e"/><stop offset="55%" stop-color="#10133a"/><stop offset="100%" stop-color="#05071a"/></radialGradient>
 <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fbe7a6"/><stop offset="45%" stop-color="#d6a756"/><stop offset="100%" stop-color="#7d4f17"/></linearGradient>
 <radialGradient id="coin" cx="35%" cy="30%" r="75%"><stop offset="0%" stop-color="#fff2c4"/><stop offset="45%" stop-color="#d6a756"/><stop offset="100%" stop-color="#6b4210"/></radialGradient>
 <radialGradient id="glow"><stop offset="0%" stop-color="rgba(255,214,120,0.55)"/><stop offset="100%" stop-color="rgba(255,214,120,0)"/></radialGradient>
 <mask id="cres"><circle r="118" fill="#fff"/><circle cx="52" cy="-34" r="100" fill="#000"/></mask>
 <filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#000" flood-opacity="0.55"/></filter>
</defs>"""

def stars(n=40, seed=7):
    out, s = [], seed
    for i in range(n):
        s = (s * 1103515245 + 12345) % 2**31; x = s % 800 - 400
        s = (s * 1103515245 + 12345) % 2**31; y = s % 800 - 400
        s = (s * 1103515245 + 12345) % 2**31; r = 0.8 + (s % 100) / 60
        if x * x + y * y > 330 ** 2: out.append(f'<circle cx="{x}" cy="{y}" r="{r:.1f}" fill="#fff" opacity="{0.25 + (s % 50) / 100:.2f}"/>')
    return "".join(out)

def wheel(r0=262, r1=338, hi=0):
    g = [f'<circle r="392" fill="url(#bg)"/>', stars()]
    g.append(f'<circle r="{r1 + 26}" fill="none" stroke="url(#brass)" stroke-width="16" filter="url(#sh)"/>')
    for k in range(72):  # engraved ticks
        a = k * 5; L = 14 if k % 6 == 0 else 7
        x0, y0 = P(r1 + 4, a); x1, y1 = P(r1 + 4 + L, a)
        g.append(f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{x1:.1f}" y2="{y1:.1f}" stroke="#d6a756" stroke-width="{2.4 if L > 10 else 1.4}" opacity="0.9"/>')
    for i, c in enumerate(COL):
        a0, a1 = i * 30 - 15 + 1.1, i * 30 + 15 - 1.1
        g.append(f'<path d="{sector(r0, r1, a0, a1)}" fill="{c}" opacity="{1 if i == hi else 0.82}"/>')
    g.append(f'<circle r="{r1}" fill="none" stroke="#d6a756" stroke-width="3"/><circle r="{r0}" fill="none" stroke="#d6a756" stroke-width="5"/>')
    g.append(f'<circle r="{r0 - 3}" fill="#090b24"/><circle r="{r0 - 22}" fill="none" stroke="#d6a756" stroke-width="1.6" stroke-dasharray="3 9" opacity="0.8"/>')
    # pointer at top
    g.append(f'<path d="M-30,{-r1 - 50} L30,{-r1 - 50} L0,{-r1 + 6} Z" fill="url(#brass)" stroke="#5a3a10" stroke-width="2" filter="url(#sh)"/>')
    return "".join(g)

def coin(x, y, r):
    return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r * 2.2:.1f}" fill="url(#glow)"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="url(#coin)" stroke="#5a3a10" stroke-width="2"/>'

def orbit_trail(r, a0, a1):  # moving planet = "चाल"
    x0, y0 = P(r, a0); x1, y1 = P(r, a1)
    return (f'<path d="M{x0:.1f},{y0:.1f} A{r},{r} 0 0 1 {x1:.1f},{y1:.1f}" fill="none" stroke="url(#brass)" stroke-width="7" stroke-linecap="round" opacity="0.9" stroke-dasharray="2 16"/>')

# A · चंद्र-यंत्र: crescent Moon (the चंद्र राशि) cradling a planet, planet moving on its track
A = wheel(hi=0) + orbit_trail(205, 200, 300) + coin(*P(205, 312), 22) + \
    '<circle r="150" fill="url(#glow)"/><g transform="rotate(-18)"><circle r="118" fill="url(#brass)" mask="url(#cres)" filter="url(#sh)"/></g>' + coin(38, -30, 30)
# B · monogram "ग्र" (ग्रह-चाल)
B = wheel(hi=0) + orbit_trail(212, 120, 220) + coin(*P(212, 232), 22) + \
    '<text x="0" y="78" text-anchor="middle" font-family="Rozha One" font-size="250" fill="url(#brass)" stroke="#3a2408" stroke-width="3" filter="url(#sh)">ग्र</text>'
# C · ringed planet in the wheel
C = wheel(hi=0) + '<circle r="170" fill="url(#glow)"/>' + \
    '<g transform="rotate(-20)"><path d="M-190,0 A190,52 0 0 0 190,0" fill="none" stroke="url(#brass)" stroke-width="16"/>' \
    '<circle r="108" fill="url(#coin)" stroke="#5a3a10" stroke-width="3"/>' \
    '<path d="M-100,-28 Q0,-48 100,-28 M-108,8 Q0,-10 108,8 M-96,44 Q0,30 96,44" fill="none" stroke="#7d4f17" stroke-width="6" opacity="0.45"/>' \
    '<path d="M190,0 A190,52 0 0 1 -190,0" fill="none" stroke="url(#brass)" stroke-width="16"/></g>' + coin(*P(205, 135), 18)

def page(body, size=800):
    return f'<!doctype html><html><head><meta charset="utf-8">{FONT}<style>html,body{{margin:0;background:#05071a}}</style></head><body>' \
           f'<svg width="{size}" height="{size}" viewBox="-400 -400 800 800" xmlns="http://www.w3.org/2000/svg">{DEFS}<rect x="-400" y="-400" width="800" height="800" fill="#05071a"/>{body}</svg></body></html>'

for n, b in (("A", A), ("B", B), ("C", C)):
    open(os.path.join(H, f"icon_{n}.html"), "w").write(page(b))

# preview: each option as circle crop at 300 / 110 / 40 px, as on YouTube & Instagram
cells = []
for n, b, lbl in (("A", A, "A · चंद्र-यंत्र (no letters)"), ("B", B, "B · 'ग्र' monogram (ग्रह-चाल)"), ("C", C, "C · ग्रह in the wheel")):
    def svg(s, n=n, b=b):
        p = f"{n}{s}"
        d = DEFS.replace('id="', 'id="' + p).replace("url(#", "url(#" + p)
        return f'<svg width="{s}" height="{s}" viewBox="-400 -400 800 800" style="border-radius:50%">{d}{b.replace("url(#", "url(#" + p)}</svg>'
    cells.append(f'<div class="c"><div class="row">{svg(300)}<div class="sm">{svg(110)}{svg(40)}</div></div><p>{lbl}</p></div>')
prev = f'<!doctype html><html><head><meta charset="utf-8">{FONT}<style>body{{margin:0;background:#f4f4f4;font-family:sans-serif;display:flex;gap:28px;padding:28px}}' \
       f'.row{{display:flex;align-items:flex-end;gap:16px}}.sm{{display:flex;flex-direction:column;gap:14px;align-items:center}}p{{margin:10px 0 0;font-size:20px;color:#222}}</style></head><body>{"".join(cells)}</body></html>'
open(os.path.join(H, "preview.html"), "w").write(prev)

CH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
def shot(html, png, w, h):
    subprocess.run([CH, "--headless=new", "--disable-gpu", "--hide-scrollbars", f"--window-size={w},{h}", "--virtual-time-budget=8000",
                    f"--screenshot={os.path.join(H, png)}", "file://" + os.path.join(H, html)], check=True, capture_output=True, timeout=90)
for n in "ABC": shot(f"icon_{n}.html", f"icon_{n}.png", 800, 800)
shot("preview.html", "preview.png", 1500, 420)
print("ok")
