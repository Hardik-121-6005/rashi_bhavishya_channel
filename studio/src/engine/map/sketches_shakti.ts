/* Pop-up card sketches for the 18 Maha Shakti Peetha map tour (+ the intro "Daksha's yagna / Sudarshan chakra").
   Same 560×330 box and El format as sketches.tsx; registered into SKETCH on import. Original drawings: temples, rivers
   and Devi symbols only (no faces, no body parts). */
import { SKETCH, El, OCHRE, MAROON, RIVER, circ, waves, cloud, hatch, pine, tree, arc, ground } from "./sketches";
import { shikhara, flag, door, gopuram, trishul, crescent, diya, rays } from "./sketches_jyoti";

const WASH = "rgba(178,83,43,0.14)";
const GOLD = "rgba(226,170,40,0.45)";
const STONE = "rgba(90,80,70,0.2)";
const RED = "rgba(200,45,60,0.45)";
const FLAME = "rgba(240,130,40,0.6)";
const r = (v: number) => Math.round(v * 10) / 10;

/** Front-view lotus, (x, y) = bottom centre, s = scale. */
const lotus = (x: number, y: number, s: number) => {
  const P = (d: string) => d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, a, b) => `${r(x + +a * s)},${r(y + +b * s)}`);
  return P("M-4,-2 C-24,-2 -42,-14 -46,-26 C-30,-28 -12,-16 -4,-2 Z M4,-2 C24,-2 42,-14 46,-26 C30,-28 12,-16 4,-2 Z " +
    "M-2,-4 C-20,-12 -32,-32 -30,-46 C-14,-40 -4,-24 -2,-4 Z M2,-4 C20,-12 32,-32 30,-46 C14,-40 4,-24 2,-4 Z " +
    "M0,-4 C-13,-20 -11,-40 0,-54 C11,-40 13,-20 0,-4 Z M-34,0 C-22,10 22,10 34,0 Z");
};
/** Sudarshan chakra; (x, y) = centre. */
const chakra = (x: number, y: number, R: number) => {
  let s = circ(x, y, R) + " " + circ(x, y, R * 0.3);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2, b = a + 0.13, c = a - 0.13;
    s += ` M${r(x + Math.cos(a) * R * 0.3)},${r(y + Math.sin(a) * R * 0.3)} L${r(x + Math.cos(a) * R)},${r(y + Math.sin(a) * R)}`;
    s += ` M${r(x + Math.cos(c) * R)},${r(y + Math.sin(c) * R)} L${r(x + Math.cos(a) * R * 1.32)},${r(y + Math.sin(a) * R * 1.32)} L${r(x + Math.cos(b) * R)},${r(y + Math.sin(b) * R)}`;
  }
  return s;
};
/** Fire: n tongues along [x0, x1] standing on y. */
const flames = (x0: number, x1: number, y: number, h: number, n: number) => {
  let s = "";
  for (let i = 0; i < n; i++) {
    const w = (x1 - x0) / n, cx = x0 + w * (i + 0.5), hh = h * (0.7 + 0.3 * Math.sin(i * 2.3) ** 2);
    s += `M${r(cx - w * 0.45)},${y} C${r(cx - w * 0.5)},${r(y - hh * 0.5)} ${r(cx - w * 0.1)},${r(y - hh * 0.6)} ${r(cx)},${r(y - hh)} ` +
      `C${r(cx + w * 0.1)},${r(y - hh * 0.6)} ${r(cx + w * 0.5)},${r(y - hh * 0.5)} ${r(cx + w * 0.45)},${y} `;
  }
  return s;
};
/** Stone steps climbing a slope from (x0, y0) to (x1, y1). */
const steps = (x0: number, y0: number, x1: number, y1: number, n: number) => {
  let s = `M${x0},${y0}`;
  for (let i = 1; i <= n; i++) {
    const x = r(x0 + ((x1 - x0) * i) / n), y = r(y0 + ((y1 - y0) * i) / n);
    s += ` L${r(x0 + ((x1 - x0) * (i - 1)) / n)},${y} L${x},${y}`;
  }
  return s;
};
const bee = (x: number, y: number) => `M${x - 6},${y} C${x - 6},${y - 5} ${x + 6},${y - 5} ${x + 6},${y} C${x + 6},${y + 5} ${x - 6},${y + 5} ${x - 6},${y} Z ` +
  `M${x - 2},${y - 4} L${x - 2},${y + 4} M${x + 2},${y - 4} L${x + 2},${y + 4} M${x},${y - 4} C${x - 6},${y - 14} ${x - 12},${y - 8} ${x - 3},${y - 4} M${x},${y - 4} C${x + 6},${y - 14} ${x + 12},${y - 8} ${x + 3},${y - 4}`;
/** Odisha rekha deula (tall curved tower with an amalaka on top). */
const deula = (x: number, y: number, w: number, h: number) =>
  `M${x - w / 2},${y} L${x - w / 2},${r(y - h * 0.5)} C${x - w / 2},${r(y - h * 0.82)} ${r(x - w * 0.3)},${r(y - h * 0.92)} ${r(x - w * 0.22)},${r(y - h * 0.94)} ` +
  `L${r(x + w * 0.22)},${r(y - h * 0.94)} C${r(x + w * 0.3)},${r(y - h * 0.92)} ${x + w / 2},${r(y - h * 0.82)} ${x + w / 2},${r(y - h * 0.5)} L${x + w / 2},${y} ` +
  `M${r(x - w * 0.26)},${r(y - h * 0.94)} C${r(x - w * 0.26)},${r(y - h * 1.02)} ${r(x + w * 0.26)},${r(y - h * 1.02)} ${r(x + w * 0.26)},${r(y - h * 0.94)} ` +
  `M${x},${r(y - h * 1.0)} L${x},${r(y - h * 1.08)} ` +
  [0.2, 0.4, 0.6, 0.78].map((k) => `M${r(x - w / 2)},${r(y - h * k)} L${r(x + w / 2)},${r(y - h * k)}`).join(" ") + " " +
  `M${x},${r(y - h * 0.9)} L${x},${y}`;

const S: Record<string, El[]> = {
  sati_origin: [
    { d: "M20,120 L70,50 L100,84 L130,40 L170,120", fill: "rgba(240,244,248,0.6)", w: 1.6, o: 0.8 },
    { txt: "कैलाश", x: 96, y: 150, size: 24 },
    { d: chakra(458, 92, 52), fill: GOLD, c: "#a8741a", w: 2 },
    { d: rays(458, 92, 80, 104, 14, 0, 2 * Math.PI), c: OCHRE, w: 1.6, o: 0.6 },
    { d: "M190,300 L230,232 L370,232 L410,300 Z M214,262 L386,262", fill: "rgba(150,100,60,0.25)" },
    { d: flames(236, 364, 232, 120, 6), fill: FLAME, c: "#8a3412", w: 2 },
    { d: "M150,300 L180,288 M420,288 L450,300 M60,304 L520,304", w: 1.6 },
    { txt: "दक्ष यज्ञ", x: 300, y: 104, size: 30, c: MAROON },
  ],
  shankari: [
    { d: "M300,128 L360,110 L420,124 L470,140 L496,230 L520,330 L280,330 L292,200 Z", fill: "rgba(120,110,100,0.25)" },
    { d: hatch(300, 140, 480, 320, 12), w: 1, o: 0.4 },
    { d: gopuram(392, 124, 70, 96), fill: WASH },
    { d: flag(392, 34), fill: RED },
    { d: waves(0, 290, 236, 6, 44) + " " + waves(10, 280, 262, 5, 40) + " " + waves(0, 290, 290, 6, 46) + " " + waves(20, 280, 316, 4, 40), c: RIVER },
    { d: "M60,92 C80,80 100,96 120,86 M150,60 C170,48 190,64 210,54", w: 1.4, o: 0.6 },
    { txt: "समुद्र", x: 120, y: 214, size: 26, c: RIVER },
  ],
  kamakshi: [
    { d: gopuram(150, 290, 170, 250), fill: WASH },
    { d: "M330,290 L330,190 L470,190 L470,290 M318,190 L482,190 M340,190 C340,150 460,150 460,190", fill: GOLD },
    { d: "M366,150 C376,110 424,110 434,150 M400,108 L400,90", fill: GOLD },
    { d: lotus(400, 268, 0.9), fill: RED, c: MAROON, w: 1.8 },
    { d: "M20,296 L540,296" },
    { txt: "पद्मासन", x: 400, y: 326, size: 24, c: MAROON },
  ],
  chamunda: [
    { d: "M20,300 C120,200 200,130 280,118 C360,130 440,200 540,300", fill: "rgba(120,130,90,0.18)" },
    { d: steps(130, 296, 252, 150, 10), w: 1.6 },
    { d: gopuram(300, 140, 86, 120), fill: WASH },
    { d: trishul(470, 300, 200), w: 2.4, c: MAROON },
    { d: "M452,140 L488,140 L484,150 L456,150 Z", fill: RED, c: MAROON },
    { d: tree(60, 300, 18) + " " + tree(520, 300, 16), w: 1.6 },
  ],
  mahalakshmi: [
    { d: circ(80, 210, 36), fill: "rgba(255,190,90,0.55)", c: OCHRE },
    { d: "M20,250 L150,250", c: OCHRE, w: 1.4 },
    { d: "M120,206 L350,236 M118,218 L350,246 M116,194 L350,226", c: OCHRE, w: 2, dash: "10 8" },
    { d: shikhara(400, 290, 150, 230), fill: STONE },
    { d: flag(400, 48), fill: RED },
    { d: door(400, 290, 40, 60), fill: "rgba(255,200,90,0.5)" },
    { d: hatch(436, 110, 470, 286, 10), w: 1, o: 0.45 },
    { d: "M20,294 L540,294" },
    { txt: "किरणोत्सव", x: 150, y: 120, size: 30, c: MAROON },
  ],
  ekaveera: [
    { d: "M0,300 L120,170 L200,120 L300,104 L400,130 L560,300", fill: "rgba(120,130,90,0.18)" },
    { d: shikhara(300, 104, 70, 90), fill: WASH },
    { d: flag(300, 2), fill: RED },
    { d: pine(80, 260, 50) + pine(470, 262, 46) + pine(510, 280, 40) },
    { d: "M150,250 L230,170 M222,160 C250,150 262,176 244,194 C236,186 228,176 222,160 Z", w: 3, c: "#6a4a2a", fill: "rgba(160,160,170,0.5)" },
    { txt: "परशु", x: 196, y: 288, size: 24 },
  ],
  jogulamba: [
    { d: shikhara(200, 250, 120, 180), fill: STONE },
    { d: flag(200, 58), fill: RED },
    { d: door(200, 250, 30, 44) },
    { d: shikhara(360, 250, 80, 110), fill: STONE, o: 0.8 },
    { d: "M20,252 L540,252" },
    { d: waves(0, 560, 280, 6, 44) + " " + waves(20, 540, 304, 5, 40), c: RIVER },
    { d: flames(440, 520, 170, 70, 3), fill: FLAME, c: "#8a3412", w: 1.8 },
    { txt: "तुंगभद्रा", x: 110, y: 326, size: 24, c: RIVER },
  ],
  bhramaramba: [
    { d: "M40,262 C110,182 200,154 280,152 C360,154 450,182 520,262", fill: "rgba(120,130,90,0.16)" },
    { d: gopuram(280, 152, 112, 132), fill: WASH },
    { d: waves(10, 550, 288, 6, 46) + " " + waves(30, 530, 310, 5, 40), c: RIVER },
    { d: "M60,140 C110,90 140,160 190,110 M370,90 C410,50 460,120 500,70", dash: "3 7", w: 1.6, o: 0.7 },
    { d: bee(190, 110) + " " + bee(500, 70) + " " + bee(120, 120) + " " + bee(430, 96) + " " + bee(470, 150), fill: "rgba(240,190,60,0.7)", w: 1.6 },
    { txt: "भ्रमर", x: 470, y: 200, size: 26, c: MAROON },
  ],
  manikyamba: [
    { d: gopuram(380, 290, 140, 210), fill: WASH },
    { d: "M60,300 L90,250 L210,250 L240,300 Z", fill: "rgba(150,100,60,0.25)" },
    { d: flames(100, 200, 250, 70, 4), fill: FLAME, c: "#8a3412", w: 1.8 },
    { d: "M150,90 L186,60 L222,90 L186,150 Z M150,90 L222,90 M168,90 L186,60 L204,90 L186,150", fill: RED, c: MAROON, w: 2 },
    { d: "M20,302 L540,302" },
    { txt: "दक्ष का यज्ञ?", x: 150, y: 208, size: 24, c: MAROON },
  ],
  puruhutika: [
    { d: gopuram(170, 292, 140, 200), fill: WASH },
    { d: "M380,60 L380,260 M352,90 C352,60 408,60 408,90 M352,230 C352,260 408,260 408,230 M352,90 L380,120 L408,90 M352,230 L380,200 L408,230 M366,160 L394,160", w: 3, c: "#a8741a", fill: GOLD },
    { d: cloud(300, 60, 34, 14, 5) + " " + cloud(470, 70, 30, 12, 5), w: 1.3, o: 0.55 },
    { d: "M20,296 L540,296" },
    { txt: "इंद्र का वज्र", x: 390, y: 290, size: 24 },
  ],
  girija: [
    { d: deula(250, 260, 110, 220), fill: STONE },
    { d: flag(250, 22), fill: RED },
    { d: door(250, 260, 30, 44) },
    { d: deula(400, 260, 60, 110), fill: STONE, o: 0.75 },
    { d: "M20,262 L540,262" },
    { d: waves(0, 560, 290, 6, 44) + " " + waves(20, 540, 314, 5, 40), c: RIVER },
    { txt: "वैतरणी", x: 470, y: 330, size: 24, c: RIVER },
  ],
  shrinkhala: [
    { d: "M90,300 L90,170 L120,170 L120,300 M220,300 L220,214 L250,206 L250,300 M360,300 L360,150 L390,150 L390,300", fill: STONE },
    { d: "M84,170 L126,170 L126,160 L84,160 Z M354,150 L396,150 L396,140 L354,140 Z", fill: STONE },
    { d: "M150,300 L170,288 L200,296 M280,300 L300,284 L330,298 M420,300 L450,290 L480,298", w: 1.6 },
    { d: shikhara(240, 300, 200, 250), dash: "6 10", w: 1.4, o: 0.6 },
    { d: "M40,302 L520,302" },
    { d: "M60,300 C62,290 58,284 64,278 M70,300 C70,292 76,288 74,280 M500,300 C502,290 498,284 504,278", c: "#4f6a2c", w: 1.6 },
    { txt: "मान्यता", x: 470, y: 110, size: 28, c: MAROON },
  ],
  kamakhya: [
    { d: "M0,300 C100,220 200,190 280,186 C360,190 460,220 560,300", fill: "rgba(80,110,90,0.2)" },
    { d: "M210,186 L210,140 L350,140 L350,186 M196,140 L364,140 M226,140 C226,70 334,70 334,140 M280,78 L280,52", fill: WASH },
    { d: "M240,124 C246,104 314,104 320,124 M250,140 L250,108 M310,140 L310,108", w: 1.4 },
    { d: flag(280, 52), fill: RED },
    { d: "M200,270 C200,246 240,236 280,238 C320,236 360,246 360,270 Z", fill: "rgba(120,110,100,0.35)" },
    { d: circ(240, 236, 7) + " " + circ(270, 232, 7) + " " + circ(300, 232, 7) + " " + circ(328, 238, 7), fill: RED, c: MAROON, w: 1.4 },
    { d: pine(60, 280, 46) + pine(500, 280, 44) },
    { txt: "शिला", x: 280, y: 302, size: 24, c: MAROON },
  ],
  mangala: [
    { d: "M60,300 C140,210 210,170 280,166 C350,170 420,210 500,300", fill: "rgba(120,130,90,0.16)" },
    { d: steps(150, 296, 250, 176, 8), w: 1.6 },
    { d: shikhara(300, 168, 80, 120), fill: WASH },
    { d: flag(300, 36), fill: RED },
    { d: waves(0, 560, 314, 5, 44), c: RIVER, o: 0.8 },
    { d: diya(90, 296) + " " + diya(470, 296), c: "#8a3412", fill: "rgba(255,185,60,0.7)", w: 1.6 },
    { txt: "गयाजी", x: 470, y: 120, size: 30, c: MAROON },
  ],
  vishalakshi: [
    { d: "M10,150 L70,150 L70,170 L120,170 L120,190 L170,190 L170,210 L220,210 L220,230 L270,230 L270,250 L320,250 L320,262 L560,262", w: 2 },
    { d: shikhara(90, 150, 80, 116), fill: WASH },
    { d: flag(90, 28), fill: RED },
    { d: hatch(10, 152, 270, 262, 12), w: 0.9, o: 0.3 },
    { d: waves(0, 560, 284, 5, 40) + " " + waves(20, 540, 306, 4, 44), c: RIVER },
    { d: circ(430, 120, 40) + " " + circ(430, 120, 24) + " M430,80 L430,60 M420,60 L440,60", fill: GOLD, c: "#a8741a", w: 2.6 },
    { d: circ(430, 172, 9), fill: RED, c: MAROON },
    { txt: "मणिकर्णिका", x: 430, y: 232, size: 26, c: MAROON },
  ],
  madhaveshwari: [
    { d: "M0,230 C120,214 220,240 290,262 M0,256 C120,240 220,262 290,282", c: RIVER, w: 2.2 },
    { d: "M560,226 C440,214 340,240 290,262 M560,252 C440,240 340,262 290,282", c: "#6a8a5a", w: 2.2 },
    { d: "M290,272 C330,300 400,310 560,316", c: RIVER, w: 2.4 },
    { d: "M180,40 L380,40 M200,40 L210,150 M360,40 L350,150 M206,150 L354,150 L344,176 L216,176 Z", w: 2.4, fill: "rgba(150,100,50,0.3)" },
    { d: "M226,150 C226,128 334,128 334,150", fill: RED, c: MAROON, w: 1.6 },
    { txt: "संगम", x: 110, y: 300, size: 24, c: RIVER },
    { txt: "पालना", x: 280, y: 214, size: 24, c: MAROON },
  ],
  mahakali: [
    { d: shikhara(170, 290, 140, 210), fill: "rgba(80,60,60,0.25)" },
    { d: flag(170, 68), fill: RED },
    { d: door(170, 290, 30, 46) },
    { d: crescent(80, 80, 26), fill: "rgba(255,220,120,0.6)", c: OCHRE },
    { d: "M330,250 L520,250 L520,272 L330,272 Z M340,262 L510,262", fill: "rgba(210,180,120,0.5)" },
    { d: "M400,240 L480,110 M480,110 C492,100 500,108 492,120 L404,244 Z", fill: "rgba(250,244,228,0.9)", w: 2 },
    { txt: "कालिदास", x: 426, y: 312, size: 26 },
    { d: "M20,294 L540,294" },
  ],
  jwala: [
    { d: "M40,300 L40,170 C40,90 150,60 280,60 C410,60 520,90 520,170 L520,300", fill: "rgba(120,110,100,0.25)" },
    { d: "M110,300 L110,190 C110,140 180,118 280,118 C380,118 450,140 450,190 L450,300", fill: "rgba(40,30,20,0.18)" },
    { d: flames(150, 410, 270, 120, 7), fill: FLAME, c: "#8a3412", w: 2 },
    { d: "M140,270 L420,270 L420,300 L140,300 Z", fill: STONE },
    { d: rays(280, 200, 150, 180, 9), c: OCHRE, w: 1.6, o: 0.6 },
    { d: "M20,302 L540,302" },
  ],
  sharada: [
    { d: "M0,200 L80,90 L130,140 L200,60 L270,150 M300,150 L380,70 L450,120 L520,50 L560,110", fill: "rgba(240,244,248,0.5)", w: 1.6 },
    { d: "M170,300 L170,200 L390,200 L390,300 M156,200 L404,200 L380,150 L180,150 Z M250,300 L250,236 C250,214 310,214 310,236 L310,300", fill: STONE },
    { d: steps(120, 300, 170, 260, 4) + " " + steps(440, 300, 390, 260, 4), w: 1.6 },
    { d: hatch(170, 200, 390, 300, 14), w: 0.9, o: 0.35 },
    { d: "M440,170 C440,120 480,110 500,130 L500,170 Z M500,150 L540,80 M480,130 L470,190", fill: "rgba(150,100,50,0.35)", w: 2 },
    { d: "M20,302 L540,302" },
    { txt: "विद्या की देवी", x: 280, y: 120, size: 24, c: MAROON },
  ],
};
Object.assign(SKETCH, S);
export {};
