/* SKETCHES — small pencil/ink drawings that open in the MapTour pop-up card, one per place.
   Every drawing lives in a 560×330 box and is a list of strokes that draw themselves in order (pathLength trick),
   then their light fills / hatching fade in. Original drawings, no reference art. Add a new place = add a key here. */
import React from "react";

export const INK = "#33281d";
export const OCHRE = "#b2532b";
export const MAROON = "#7a1f12";
export const RIVER = "#4b6f8a";
const FLAME = "rgba(226,120,40,0.55)";
const WASH = "rgba(178,83,43,0.14)";

export type El = { d?: string; w?: number; c?: string; fill?: string; dash?: string; o?: number; txt?: string; x?: number; y?: number; size?: number };

export const circ = (cx: number, cy: number, r: number) => `M${cx - r},${cy} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0`;
export const waves = (x0: number, x1: number, y: number, a = 6, l = 40) => {
  let s = `M${x0},${y}`;
  for (let x = x0; x < x1; x += l) s += ` q${l / 4},${-a} ${l / 2},0 q${l / 4},${a} ${l / 2},0`;
  return s;
};
export const cloud = (cx: number, cy: number, r: number, ry = r * 0.75, k = 7) => {
  const p: string[] = [];
  for (let i = 0; i <= 90; i++) {
    const t = (i / 90) * Math.PI * 2;
    p.push(`${(cx + r * Math.cos(t) + 0.2 * r * Math.cos(k * t)).toFixed(1)},${(cy + ry * Math.sin(t) + 0.2 * ry * Math.sin(k * t)).toFixed(1)}`);
  }
  return "M" + p.join(" L");
};
export const hatch = (x0: number, y0: number, x1: number, y1: number, step = 9) => {
  const h = y1 - y0;
  let s = "";
  for (let c = x0 - h; c < x1; c += step) {
    let ax = c, ay = y1, bx = c + h, by = y0;
    if (ax < x0) { ay -= x0 - ax; ax = x0; }
    if (bx > x1) { by += bx - x1; bx = x1; }
    if (bx - ax > 2) s += `M${ax.toFixed(1)},${ay.toFixed(1)} L${bx.toFixed(1)},${by.toFixed(1)} `;
  }
  return s;
};
export const pine = (x: number, y: number, h: number) =>
  `M${x},${y} L${x},${y - h * 0.2} M${x - h * 0.32},${y - h * 0.2} L${x},${y - h} L${x + h * 0.32},${y - h * 0.2} Z M${x - h * 0.2},${y - h * 0.5} L${x},${y - h * 0.62} L${x + h * 0.2},${y - h * 0.5}`;
export const tree = (x: number, y: number, r: number) => `M${x},${y} L${x + 1},${y - r * 0.9} ` + cloud(x, y - r * 1.6, r, r * 0.8);
export const spokes = (cx: number, cy: number, r: number, n = 8) => {
  let s = "";
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI;
    s += `M${(cx - r * Math.cos(a)).toFixed(1)},${(cy - r * Math.sin(a)).toFixed(1)} L${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)} `;
  }
  return s;
};
export const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p = (a: number) => `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  return `M${p(a0)} A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0},1 ${p(a1)}`;
};
export const ground = (y = 296): El => ({ d: `M18,${y} C150,${y - 6} 410,${y + 4} 542,${y - 3}` });
const stars5 = (x0: number, y: number): El => {
  let s = "";
  for (let i = 0; i < 5; i++) { const x = x0 + i * 34, yy = y + (i % 2) * 10; s += `M${x},${yy - 8} L${x},${yy + 8} M${x - 8},${yy} L${x + 8},${yy} `; }
  return { d: s, c: OCHRE, w: 2 };
};
const garland = (x0: number, x1: number, y: number, sag: number) => {
  let s = "";
  for (let i = 0; i <= 10; i++) {
    const t = i / 10, x = x0 + (x1 - x0) * t, yy = y + sag * 4 * t * (1 - t);
    s += circ(x, yy, 6) + " ";
  }
  return s;
};

export const SKETCH: Record<string, El[]> = {
  hastinapur: [
    ground(),
    { d: "M150,293 L150,172 L410,172 L410,293" },
    { d: "M140,172 L420,172 M145,164 L415,164 M140,172 L145,164 M420,172 L415,164" },
    { d: "M218,164 C218,112 248,88 280,74 C312,88 342,112 342,164", fill: WASH },
    { d: "M280,74 L280,44 M280,46 L304,53 L280,61", fill: "rgba(178,83,43,0.5)" },
    { d: "M156,164 C156,138 170,126 176,118 C182,126 196,138 196,164 M364,164 C364,138 378,126 384,118 C390,126 404,138 404,164" },
    { d: "M176,118 L176,104 M384,118 L384,104" },
    { d: "M112,293 L112,150 L136,150 L136,293 M108,150 L124,128 L140,150 M112,200 L136,200" },
    { d: "M424,293 L424,150 L448,150 L448,293 M420,150 L436,128 L452,150 M424,200 L448,200" },
    { d: "M252,293 L252,236 C252,212 308,212 308,236 L308,293" },
    { d: "M170,240 L170,214 C170,200 192,200 192,214 L192,240 M208,240 L208,214 C208,200 230,200 230,214 L230,240 M330,240 L330,214 C330,200 352,200 352,214 L352,240 M368,240 L368,214 C368,200 390,200 390,214 L390,240" },
    { d: "M236,293 L324,293 M242,285 L318,285" },
    { d: hatch(372, 178, 406, 290, 8) + hatch(426, 152, 446, 290, 8), w: 1.1, o: 0.6 },
    { d: tree(56, 293, 24) },
    { d: tree(506, 293, 20) },
    { d: "M455,70 q8,-8 16,0 q8,-8 16,0 M492,94 q6,-6 12,0 q6,-6 12,0", w: 1.6 },
  ],
  birth: [
    { d: "M10,200 L60,150 L95,175 L140,124 L185,160 L230,138 L270,170", w: 1.4, o: 0.5 },
    { d: "M10,262 L70,170 L100,205 L150,100 L205,180 L245,135 L295,210 L335,82 L385,165 L425,122 L475,200 L515,150 L552,236" },
    { d: "M136,124 L150,100 L164,126 M140,118 L148,124 L156,116 M320,108 L335,82 L350,110 M326,100 L334,108 L342,98 M412,140 L425,122 L438,142", w: 1.6 },
    { d: "M156,112 L170,150 M164,124 L178,162 M343,96 L360,140 M351,110 L368,150 M359,124 L374,160 M431,132 L445,165 M253,146 L264,170", w: 1.2, o: 0.7 },
    { d: circ(470, 64, 24) + " M470,28 L470,16 M502,40 L511,31 M506,64 L518,64 M438,40 L429,31 M434,64 L422,64", c: OCHRE },
    stars5(40, 46),
    ground(300),
    { d: "M80,300 L80,266 L132,266 L132,300 M70,270 L106,240 L142,270 M98,300 L98,280 L114,280 L114,300", fill: WASH },
    { d: "M84,264 L100,248 M94,266 L108,252 M106,266 L118,254 M118,266 L128,258", w: 1.2 },
    { d: pine(190, 300, 50) + pine(226, 300, 38) + pine(470, 300, 46) + pine(506, 300, 34) },
  ],
  varanavat: [
    ground(232),
    { d: "M150,232 L150,146 L330,146 L330,232" },
    { d: "M134,150 L240,86 L346,150" },
    { d: "M220,232 L220,186 L260,186 L260,232 M168,170 L198,170 L198,198 L168,198 Z M282,170 L312,170 L312,198 L282,198 Z" },
    { d: "M176,148 C164,124 180,112 176,92 C192,106 204,118 196,148 Z M230,92 C218,66 238,52 236,30 C254,48 264,66 250,92 Z M300,148 C292,126 306,116 302,98 C318,112 326,126 318,148 Z M330,206 C344,188 340,172 352,160 C356,178 364,192 350,212 Z", fill: FLAME, c: "#8a3412" },
    { d: "M262,40 C250,26 272,18 264,4 M196,84 C186,70 204,64 196,50", w: 1.4, o: 0.55 },
    { d: hatch(20, 240, 540, 322, 12), w: 1, o: 0.3 },
    { d: "M240,236 C262,306 392,312 474,240", dash: "10 8", c: OCHRE, w: 3.2 },
    { d: "M452,236 L476,238 L466,258", c: OCHRE, w: 3.2 },
    { d: "M462,232 C468,220 490,220 496,232", w: 2 },
  ],
  kampilya: [
    ground(300),
    { d: "M420,298 L420,118" },
    { d: circ(420, 78, 40) + " " + spokes(420, 78, 40, 4) },
    { d: circ(420, 78, 15) + " " + circ(420, 78, 5), c: MAROON, fill: "rgba(122,31,18,0.25)" },
    { d: "M118,58 C196,118 196,240 118,300", w: 3.4 },
    { d: "M118,58 L160,180 L118,300", w: 1.4 },
    { d: "M160,180 L392,92 M381,104 L392,92 L376,90 M160,180 L170,166 M160,180 L172,186", w: 2.2 },
    { d: "M206,163 C260,142 320,118 380,98", dash: "3 9", o: 0.45, w: 1.4 },
    { d: garland(232, 352, 250, 34), c: OCHRE, fill: "rgba(226,120,40,0.35)", w: 1.6 },
  ],
  indraprastha: [
    { d: "M60,292 L500,292 M80,276 L480,276 M60,292 L80,276 M500,292 L480,276" },
    { d: "M74,150 L486,150 L486,128 L74,128 Z", fill: WASH },
    { d: "M150,128 C150,98 170,84 180,78 C190,84 210,98 210,128 M250,128 C250,82 270,62 280,54 C290,62 310,82 310,128 M350,128 C350,98 370,84 380,78 C390,84 410,98 410,128" },
    { d: "M180,78 L180,64 M380,78 L380,64 M280,54 L280,34 M280,36 L298,42 L280,48" },
    { d: Array.from({ length: 9 }, (_, i) => { const x = 92 + i * 46; return `M${x},276 L${x},150 M${x + 14},276 L${x + 14},150 M${x - 4},158 L${x + 18},158 M${x - 4},270 L${x + 18},270`; }).join(" ") },
    { d: waves(90, 470, 308, 3, 30) + " " + waves(130, 430, 320, 2.5, 26), c: RIVER, w: 1.3, o: 0.8 },
    { d: "M120,94 L120,112 M111,103 L129,103 M446,90 L446,106 M438,98 L454,98 M40,200 L40,214 M33,207 L47,207", c: OCHRE, w: 1.8 },
  ],
  dyut: [
    { d: "M198,42 L262,42 L262,138 L358,138 L358,202 L262,202 L262,298 L198,298 L198,202 L102,202 L102,138 L198,138 Z", fill: WASH },
    { d: "M219,42 L219,138 M240,42 L240,138 M198,74 L262,74 M198,106 L262,106 M219,202 L219,298 M240,202 L240,298 M198,234 L262,234 M198,266 L262,266 M102,159 L198,159 M102,180 L198,180 M134,138 L134,202 M166,138 L166,202 M262,159 L358,159 M262,180 L358,180 M294,138 L294,202 M326,138 L326,202", w: 1.2 },
    { d: "M198,138 L262,202 M262,138 L198,202", w: 1.4 },
    { d: "M392,234 L478,216 L484,238 L398,256 Z M410,278 L500,282 L499,304 L409,300 Z M420,152 L490,122 L499,142 L429,172 Z", fill: "rgba(250,244,228,0.9)" },
    { d: circ(420, 241, 3) + circ(440, 237, 3) + circ(460, 232, 3) + circ(436, 290, 3) + circ(470, 292, 3) + circ(446, 152, 3) + circ(470, 142, 3), fill: INK, w: 1 },
    { d: "M36,300 L48,262 L66,284 L80,252 L94,282 L112,262 L118,300 Z", c: MAROON, fill: "rgba(226,170,40,0.45)" },
    { d: "M30,304 L126,304", w: 1.4 },
  ],
  vanvas: [
    { d: waves(20, 540, 300, 5, 44), c: RIVER },
    { d: waves(60, 500, 316, 4, 36), c: RIVER, o: 0.6 },
    { d: "M20,282 C150,276 420,286 540,280", w: 1.6 },
    { d: tree(66, 282, 30) },
    { d: tree(134, 280, 22) },
    { d: pine(192, 282, 72) + pine(470, 282, 66) + pine(512, 284, 48) },
    { d: tree(414, 280, 26) },
    { d: "M262,282 L262,236 L340,236 L340,282 M248,240 L301,196 L354,240 M290,282 L290,254 L310,254 L310,282", fill: WASH },
    { d: "M262,236 L292,208 M278,238 L304,214 M296,238 L320,218 M316,238 L334,224", w: 1.2 },
    { d: "M362,284 L392,272 M362,272 L392,284", w: 2.2 },
    { d: "M372,272 C366,258 378,252 377,240 C388,252 392,262 383,272 Z", fill: FLAME, c: "#8a3412" },
    { d: "M470,40 a22,22 0 1,0 18,36 a17,17 0 1,1 -18,-36", fill: "rgba(226,170,40,0.35)" },
    { d: "M400,40 L400,50 M395,45 L405,45 M520,96 L520,106 M515,101 L525,101", w: 1.4 },
  ],
  virat: [
    ground(300),
    { d: "M270,300 C268,262 282,232 274,196 M288,300 C288,262 298,234 292,196", w: 2.6 },
    { d: "M276,200 C250,180 220,170 190,150 M290,200 C312,178 342,166 374,150 M282,196 L284,140" },
    { d: cloud(190, 128, 62, 40) },
    { d: cloud(282, 100, 74, 50) },
    { d: cloud(380, 128, 62, 42) },
    { d: "M352,160 L352,186 M330,186 L374,186 L367,238 L337,238 Z M334,204 L370,204 M333,222 L368,222", fill: "rgba(226,170,40,0.4)" },
    { d: "M214,162 L214,184 M198,184 C234,206 234,250 198,272 M198,184 L198,272", w: 2.2 },
    { d: "M302,226 L318,226 L314,282 L306,282 Z M304,226 L300,206 M310,226 L310,204 M316,226 L320,206", w: 1.8 },
  ],
  dwarka: [
    { d: waves(10, 550, 256, 6, 46), c: RIVER },
    { d: waves(30, 530, 278, 5, 40), c: RIVER, o: 0.8 },
    { d: waves(0, 550, 300, 5, 44), c: RIVER, o: 0.6 },
    { d: waves(40, 520, 320, 4, 36), c: RIVER, o: 0.45 },
    { d: "M80,236 L480,236" },
    { d: "M100,236 L100,196 L460,196 L460,236 " + Array.from({ length: 13 }, (_, i) => { const x = 100 + i * 28; return `M${x},196 L${x},186 L${x + 14},186 L${x + 14},196`; }).join(" ") },
    { d: "M262,236 L262,212 C262,200 298,200 298,212 L298,236" },
    { d: "M250,196 C252,140 268,104 280,74 C292,104 308,140 310,196 M256,170 L304,170 M260,140 L300,140 M268,112 L292,112", fill: WASH },
    { d: "M280,74 L280,42 M280,44 L306,50 L284,58", fill: "rgba(178,83,43,0.6)" },
    { d: "M140,196 C140,170 154,160 160,154 C166,160 180,170 180,196 M380,196 C380,170 394,160 400,154 C406,160 420,170 420,196" },
    { d: "M60,74 C78,44 120,42 132,64 C122,82 92,94 72,92 C60,90 56,82 60,74 Z M78,74 C88,64 104,64 112,70 M92,84 C100,78 110,78 116,80", c: MAROON, fill: "rgba(250,236,210,0.9)" },
    { d: "M440,60 q8,-8 16,0 q8,-8 16,0 M480,86 q6,-6 12,0 q6,-6 12,0", w: 1.6 },
  ],
  kurukshetra: [
    ground(300),
    { d: Array.from({ length: 9 }, (_, i) => { const x = 26 + i * 18; return `M${x},300 L${x},206 M${x - 4},214 L${x},200 L${x + 4},214 M${x - 7},262 a7,7 0 0,1 14,0`; }).join(" "), w: 1.5 },
    { d: Array.from({ length: 9 }, (_, i) => { const x = 390 + i * 18; return `M${x},300 L${x},206 M${x - 4},214 L${x},200 L${x + 4},214 M${x - 7},262 a7,7 0 0,1 14,0`; }).join(" "), w: 1.5 },
    { d: "M62,300 L62,150 M62,152 L98,162 L62,174", fill: "rgba(178,83,43,0.5)" },
    { d: "M498,300 L498,150 M498,152 L462,162 L498,174", fill: "rgba(75,111,138,0.45)" },
    { d: circ(256, 272, 26) + " " + spokes(256, 272, 26, 4), w: 2 },
    { d: "M232,246 L332,246 L320,212 L244,212 Z M332,240 L384,232", fill: WASH },
    { d: "M262,212 L262,116 M262,118 L300,128 L262,140", fill: "rgba(178,83,43,0.6)" },
    { d: "M200,296 C216,288 228,292 236,286 M330,294 C346,286 356,292 370,284", w: 1.2, o: 0.6 },
  ],
  gita: [
    { d: Array.from({ length: 15 }, (_, i) => { const a = Math.PI + (i / 14) * Math.PI; return `M${(280 + 120 * Math.cos(a)).toFixed(1)},${(176 + 120 * Math.sin(a)).toFixed(1)} L${(280 + 168 * Math.cos(a)).toFixed(1)},${(176 + 168 * Math.sin(a)).toFixed(1)}`; }).join(" "), c: OCHRE, w: 1.3, o: 0.6 },
    { d: cloud(280, 106, 196, 58, 9) },
    { d: "M262,300 C266,240 258,200 270,160 M300,300 C296,240 304,200 292,160", w: 2.6 },
    { d: "M120,156 L120,300 M150,160 L152,296 M178,162 L176,300 M390,162 L388,300 M416,160 L418,296 M444,156 L444,300", w: 1.2, o: 0.75 },
    ground(300),
    { d: circ(132, 262, 34) + " " + spokes(132, 262, 34, 4), w: 2 },
    { d: "M380,250 L470,250 L470,292 L380,292 Z M372,246 C372,240 388,240 388,246 L388,296 C388,302 372,302 372,296 Z", fill: "rgba(250,236,210,0.95)" },
    { txt: "गीता", x: 428, y: 282, size: 30 },
  ],
  war: [
    { d: "M280,30 L280,300", dash: "6 8", o: 0.45, w: 1.4 },
    { d: Array.from({ length: 11 }, (_, i) => { const x = 30 + i * 21; return `M${x},300 L${x},216 M${x - 4},224 L${x},212 L${x + 4},224`; }).join(" "), w: 1.5 },
    { d: "M52,206 C100,198 180,198 240,206", w: 7, c: "#e9e1cc" },
    { d: "M52,200 C100,192 180,192 240,200 M52,212 C100,206 180,206 240,212", w: 1.8 },
    { d: circ(36, 202, 14) + " M26,214 C30,226 40,228 46,216", fill: "rgba(250,244,228,0.95)" },
    { d: [24, 48, 72, 96, 118].map((r, i) => arc(420, 168, r, (i * 1.3) % 6.28, ((i * 1.3) % 6.28) + 5.2)).join(" "), w: 2 },
    { d: "M548,300 L446,190 M446,190 L462,194 M446,190 L450,206", c: OCHRE, w: 2.6 },
    { d: circ(420, 168, 5), fill: MAROON, c: MAROON },
  ],
  swarg: [
    { d: "M10,300 L90,190 L130,230 L200,120 L250,170 L300,60 L350,150 L400,110 L460,200 L520,150 L552,210" },
    { d: "M186,140 L200,120 L214,142 M286,84 L300,60 L314,86 M290,76 L298,84 L306,74 M388,126 L400,110 L412,128", w: 1.6 },
    { d: "M300,44 L300,30 M322,52 L332,42 M278,52 L268,42 M332,70 L344,68 M268,70 L256,68", c: OCHRE, w: 2 },
    { d: "M120,300 L200,272 L150,242 L238,212 L188,182 L262,154 L246,124 L292,82", dash: "4 8", c: OCHRE, w: 2.6 },
    { d: hatch(310, 90, 352, 152, 9) + hatch(206, 128, 248, 170, 9), w: 1.1, o: 0.55 },
    { d: circ(244, 104, 6) + " M244,110 L244,130 M244,116 L237,124 M244,116 L251,123 M244,130 L238,142 M244,130 L250,142", w: 2 },
    { d: "M258,136 L278,136 M261,136 L260,144 M275,136 L276,144 M278,136 L283,128 L287,131 M258,136 L253,131", w: 2 },
  ],
};

/** Draws one sketch at progress p (0..1): strokes in order, fills fade in behind them. */
export const Sketch: React.FC<{ name: string; p: number; font: string }> = ({ name, p, font }) => {
  const els = SKETCH[name] ?? [];
  const n = els.length || 1;
  const span = 0.35;
  return <g>
    {els.map((e, i) => {
      const t0 = (i / n) * (1 - span);
      const q = Math.max(0, Math.min(1, (p - t0) / span));
      if (q <= 0) return null;
      if (e.txt) return <text key={i} x={e.x} y={e.y} fontFamily={font} fontSize={e.size ?? 28} fill={e.c ?? MAROON} textAnchor="middle" opacity={q}>{e.txt}</text>;
      const k = Math.min(1, q * 1.15);
      return <g key={i} opacity={e.o ?? 1}>
        {e.fill && <path d={e.d} fill={e.fill} stroke="none" opacity={Math.max(0, (q - 0.6) / 0.4)} />}
        <path d={e.d} fill="none" stroke={e.c ?? INK} strokeWidth={(e.w ?? 2.6) * 1.35} strokeLinecap="round" strokeLinejoin="round"
          pathLength={1} strokeDasharray={e.dash ? undefined : "1 1"} strokeDashoffset={e.dash ? undefined : 1 - k}
          style={e.dash ? { strokeDasharray: e.dash, opacity: k } : undefined} />
      </g>;
    })}
  </g>;
};
