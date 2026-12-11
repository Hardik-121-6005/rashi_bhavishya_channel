/* TOON RIG — storytime-cartoon characters (dark ink outline, big heads, white eyes with dot pupils, 4-finger hands).
   Every body part is a vector piece on a skeleton, so the same drawing can be posed, lip-synced and animated.
   Units: character local space, feet at (0,0), facing right (+x), y up is negative. Strategy: strategy/22_comedy_animation_production.md */
import React from "react";

export type El = React.ReactNode;
export type Pt = [number, number];
export const INK = "#2A2024";
export const LW = 5.2; // character ink width (world px at scale 1)

const r1 = (n: number) => Math.round(n * 10) / 10;
const P = (p: Pt) => `${r1(p[0])} ${r1(p[1])}`;
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
const mul = (a: Pt, k: number): Pt => [a[0] * k, a[1] * k];
const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const ang = (a: Pt, b: Pt) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
export const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(k < 1 ? v * k : v + (255 - v) * (k - 1)))));
  return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
};

/* ── "union" drawing: all ink first, then all fills → parts merge with one clean outline (arm + hand, leg + shoe …) ── */
export type Part = { d: string; fill: string; w?: number; lw?: number; op?: number };
export function Union({ parts, lw = LW }: { parts: Part[]; lw?: number }) {
  return <g>
    {parts.map((p, i) => p.w ? <path key={"i" + i} d={p.d} fill="none" stroke={INK} strokeWidth={p.w + 2 * (p.lw ?? lw)} strokeLinecap="round" strokeLinejoin="round" />
      : <path key={"i" + i} d={p.d} fill={INK} stroke={INK} strokeWidth={2 * (p.lw ?? lw)} strokeLinejoin="round" />)}
    {parts.map((p, i) => p.w ? <path key={"f" + i} d={p.d} fill="none" stroke={p.fill} strokeWidth={p.w} strokeLinecap="round" strokeLinejoin="round" opacity={p.op} />
      : <path key={"f" + i} d={p.d} fill={p.fill} stroke="none" opacity={p.op} />)}
  </g>;
}
export const line = (d: string, w = LW * 0.75, c = INK, k?: string) => <path key={k} d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;

/** 2-bone IK: shoulder S → target T with bone lengths a, b; bend = +1 / −1 picks the elbow side */
function ik(S: Pt, T: Pt, a: number, b: number, bend: number): [Pt, Pt] {
  let d = dist(S, T); const maxd = a + b - 0.5; let t = T;
  if (d > maxd) { t = add(S, mul([T[0] - S[0], T[1] - S[1]], maxd / d)); d = maxd; }
  const base = Math.atan2(t[1] - S[1], t[0] - S[0]);
  const cosA = Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)));
  const A = base + bend * Math.acos(cosA);
  return [[S[0] + a * Math.cos(A), S[1] + a * Math.sin(A)], t];
}

/* ═════════ HANDS (wrist at 0,0, fingers toward +x, unit = hand length) ═════════ */
export const GESTURES = ["open", "palm_up", "point", "fist", "relax", "hold", "thumb", "wave", "claw"] as const;
function handParts(g: string, L: number, skin: string, mirror: boolean): { parts: Part[]; lines: El[] } {
  const s = (x: number, y: number): Pt => [x * L, (mirror ? -y : y) * L];
  const fw = 0.19 * L; // finger width
  const palm = (cx: number, cy: number, rx: number, ry: number): Part => {
    const [x, y] = s(cx, cy);
    return { d: `M${r1(x - rx * L)} ${r1(y)} a${r1(rx * L)} ${r1(ry * L)} 0 1 0 ${r1(2 * rx * L)} 0 a${r1(rx * L)} ${r1(ry * L)} 0 1 0 ${r1(-2 * rx * L)} 0 Z`, fill: skin };
  };
  const finger = (pts: Pt[], w = fw): Part => ({ d: "M" + pts.map((p) => P(s(p[0], p[1]))).join(" L"), fill: skin, w });
  const parts: Part[] = [], lines: El[] = [];
  switch (g) {
    case "open": case "wave":
      parts.push(palm(0.36, 0, 0.3, 0.27));
      parts.push(finger([[0.55, -0.2], [0.92, -0.42]]), finger([[0.6, -0.07], [1.02, -0.16]]), finger([[0.6, 0.06], [1.0, 0.1]]), finger([[0.55, 0.17], [0.86, 0.33]], fw * 0.9));
      parts.push(finger([[0.28, -0.22], [0.42, -0.58]], fw * 1.05));
      break;
    case "palm_up":
      parts.push(palm(0.34, 0, 0.3, 0.24));
      parts.push(finger([[0.5, -0.08], [0.82, -0.2], [0.98, -0.36]]), finger([[0.55, 0.0], [0.9, -0.05], [1.05, -0.18]]), finger([[0.52, 0.09], [0.86, 0.1], [1.0, -0.02]], fw * 0.95));
      parts.push(finger([[0.26, -0.18], [0.36, -0.5]], fw * 1.05));
      break;
    case "point":
      parts.push(palm(0.32, 0, 0.29, 0.26));
      parts.push(finger([[0.5, -0.1], [1.1, -0.12]]));
      parts.push(finger([[0.5, 0.06], [0.64, 0.14], [0.56, 0.24]], fw * 1.1), finger([[0.42, 0.16], [0.52, 0.28]], fw));
      parts.push(finger([[0.26, -0.2], [0.5, -0.28]], fw * 1.05));
      lines.push(line(`M${P(s(0.46, 0.0))} L${P(s(0.58, 0.04))}`, LW * 0.6, INK, "pl"));
      break;
    case "fist":
      parts.push(palm(0.38, 0, 0.32, 0.29));
      parts.push(finger([[0.6, -0.12], [0.66, 0.12]], fw * 1.25));
      parts.push(finger([[0.28, -0.22], [0.52, -0.24]], fw * 1.05));
      lines.push(line(`M${P(s(0.5, -0.02))} L${P(s(0.64, 0.0))} M${P(s(0.48, 0.1))} L${P(s(0.62, 0.13))}`, LW * 0.6, INK, "fl"));
      break;
    case "thumb":
      parts.push(palm(0.38, 0.02, 0.3, 0.28));
      parts.push(finger([[0.6, -0.06], [0.66, 0.16]], fw * 1.25));
      parts.push(finger([[0.34, -0.2], [0.34, -0.62]], fw * 1.1));
      break;
    case "hold":
      parts.push(palm(0.34, 0, 0.3, 0.26));
      parts.push(finger([[0.52, -0.16], [0.82, -0.18], [0.86, 0.02]]), finger([[0.54, 0.0], [0.84, 0.02], [0.84, 0.18]], fw * 0.95));
      parts.push(finger([[0.26, -0.2], [0.58, -0.34]], fw * 1.05));
      break;
    case "claw":
      parts.push(palm(0.36, 0, 0.3, 0.27));
      parts.push(finger([[0.55, -0.2], [0.85, -0.4], [0.98, -0.28]]), finger([[0.6, -0.06], [0.95, -0.14], [1.04, 0.0]]), finger([[0.58, 0.08], [0.9, 0.14], [0.98, 0.28]]));
      parts.push(finger([[0.28, -0.22], [0.36, -0.55], [0.5, -0.6]], fw * 1.05));
      break;
    default: // relax
      parts.push(palm(0.34, 0, 0.29, 0.25));
      parts.push(finger([[0.5, -0.12], [0.86, -0.1], [0.96, 0.06]]), finger([[0.52, 0.04], [0.86, 0.1], [0.92, 0.24]], fw * 0.95));
      parts.push(finger([[0.26, -0.2], [0.5, -0.32]], fw * 1.05));
  }
  return { parts, lines };
}

/* ═════════ FACES ═════════ */
export type Expr = { eye: string; lid?: number; low?: number; brow: [number, number]; mouth: string; look?: Pt; blush?: number; sweat?: boolean; pupil?: number };
export const EXPR: Record<string, Expr> = {
  neutral: { eye: "open", lid: 0.1, brow: [0, 0], mouth: "smile_s" },
  happy: { eye: "happy", brow: [-0.06, -0.04], mouth: "grin" },
  smile: { eye: "open", lid: 0.05, brow: [-0.03, -0.02], mouth: "smile" },
  talk: { eye: "open", lid: 0.08, brow: [-0.02, 0], mouth: "A" },
  angry: { eye: "open", lid: 0.42, brow: [0.16, -0.06], mouth: "yell", pupil: 0.8 },
  furious: { eye: "open", lid: 0.4, brow: [0.2, -0.1], mouth: "yell_wide", pupil: 0.65 },
  shock: { eye: "wide", brow: [-0.16, -0.16], mouth: "O", pupil: 0.55 },
  scared: { eye: "wide", brow: [-0.12, 0.06], mouth: "teeth_grit", pupil: 0.55, sweat: true },
  sly: { eye: "open", lid: 0.5, low: 0.2, brow: [0.08, -0.04], mouth: "smirk", look: [0.35, 0] },
  sad: { eye: "open", lid: 0.3, brow: [-0.16, 0.08], mouth: "frown", look: [0, 0.3] },
  nervous: { eye: "open", lid: 0.05, brow: [-0.14, 0.02], mouth: "nervous", look: [-0.4, 0], sweat: true },
  deadpan: { eye: "open", lid: 0.55, low: 0.1, brow: [0.02, 0.02], mouth: "flat" },
  bored: { eye: "open", lid: 0.6, low: 0.15, brow: [0, 0.04], mouth: "flat_s", look: [0, 0.45] },
  smug: { eye: "closed_up", brow: [-0.05, -0.08], mouth: "smirk" },
  wink: { eye: "wink", brow: [-0.05, -0.06], mouth: "grin_s" },
  puppy: { eye: "wide", brow: [-0.18, 0.06], mouth: "wobble", pupil: 1.35 },
  dreamy: { eye: "closed_up", brow: [-0.04, -0.06], mouth: "munch", blush: 1 },
  suspicious: { eye: "open", lid: 0.45, low: 0.25, brow: [0.12, -0.1], mouth: "flat_s", look: [0.4, 0] },
  sleep: { eye: "closed", brow: [0, 0.02], mouth: "o_s" },
};
/** mouth shape for lip sync (Preston-Blair style, Rhubarb names): X rest, A M/B/P, B K/S/T, C E, D A (open), E O, F U/W, G F/V, H L */
export const VISEMES = ["X", "A", "B", "C", "D", "E", "F", "G", "H"];

function eyePair(e: Expr, fx: number, ey: number, gap: number, R: number, lookExtra: Pt = [0, 0]): El[] {
  const out: El[] = [];
  const look: Pt = [(e.look?.[0] ?? 0) + lookExtra[0], (e.look?.[1] ?? 0) + lookExtra[1]];
  [-1, 1].forEach((side, i) => {
    const near = side > 0; // the eye on the facing side is a bit bigger (3/4 view)
    const cx = fx + side * gap, rx = R * (near ? 0.2 : 0.18), ry = R * (near ? 0.25 : 0.23);
    const k = `e${i}`;
    if (e.eye === "happy" || e.eye === "closed_up") { out.push(line(`M${r1(cx - rx)} ${r1(ey + ry * 0.2)} Q${r1(cx)} ${r1(ey - ry * 0.9)} ${r1(cx + rx)} ${r1(ey + ry * 0.2)}`, LW * 1.05, INK, k)); return; }
    if (e.eye === "closed" || (e.eye === "wink" && near)) { out.push(line(`M${r1(cx - rx)} ${r1(ey)} Q${r1(cx)} ${r1(ey + ry * 0.7)} ${r1(cx + rx)} ${r1(ey)}`, LW * 1.05, INK, k)); return; }
    const wide = e.eye === "wide";
    const RX = rx * (wide ? 1.15 : 1), RY = ry * (wide ? 1.2 : 1);
    const pr = R * 0.085 * (e.pupil ?? 1) * (near ? 1.05 : 1);
    const px = cx + look[0] * RX * 0.45 + R * 0.03, py = ey + look[1] * RY * 0.4 + RY * 0.05;
    const lid = e.lid ?? 0, low = e.low ?? 0;
    const clipId = `ec${i}${Math.round(cx * 10)}${Math.round(ey)}`;
    out.push(<g key={k}>
      <defs><clipPath id={clipId}><ellipse cx={cx} cy={ey} rx={RX} ry={RY} /></clipPath></defs>
      <ellipse cx={cx} cy={ey} rx={RX} ry={RY} fill="#FFFFFF" stroke={INK} strokeWidth={LW * 0.95} />
      <g clipPath={`url(#${clipId})`}>
        <circle cx={px} cy={py} r={pr} fill={INK} />
        {e.pupil && e.pupil > 1.2 && <><circle cx={px + pr * 0.35} cy={py - pr * 0.38} r={pr * 0.34} fill="#FFFFFF" /><circle cx={px - pr * 0.3} cy={py + pr * 0.35} r={pr * 0.16} fill="#FFFFFF" /></>}
        {lid > 0 && <path d={`M${r1(cx - RX - 4)} ${r1(ey - RY - 4)} L${r1(cx + RX + 4)} ${r1(ey - RY - 4)} L${r1(cx + RX + 4)} ${r1(ey - RY + 2 * RY * lid + (e.brow[0] > 0.1 ? side * -RY * 0.25 : 0))} L${r1(cx - RX - 4)} ${r1(ey - RY + 2 * RY * lid - (e.brow[0] > 0.1 ? side * -RY * 0.25 : 0))} Z`} fill="var(--skin)" stroke={INK} strokeWidth={LW * 0.95} />}
        {low > 0 && <path d={`M${r1(cx - RX - 4)} ${r1(ey + RY + 4)} L${r1(cx + RX + 4)} ${r1(ey + RY + 4)} L${r1(cx + RX + 4)} ${r1(ey + RY - 2 * RY * low)} L${r1(cx - RX - 4)} ${r1(ey + RY - 2 * RY * low)} Z`} fill="var(--skin)" stroke={INK} strokeWidth={LW * 0.8} />}
      </g>
      <ellipse cx={cx} cy={ey} rx={RX} ry={RY} fill="none" stroke={INK} strokeWidth={LW * 0.95} />
    </g>);
  });
  return out;
}
function brows(e: Expr, fx: number, by: number, gap: number, R: number, color: string, thick = 1): El[] {
  return [-1, 1].map((side, i) => {
    const cx = fx + side * gap, w = R * 0.2;
    const inner = side < 0 ? cx + w : cx - w, outer = side < 0 ? cx - w : cx + w;
    const yi = by + e.brow[0] * R, yo = by + e.brow[1] * R;
    return <path key={`b${i}`} d={`M${r1(inner)} ${r1(yi)} Q${r1(cx)} ${r1(Math.min(yi, yo) - R * 0.05)} ${r1(outer)} ${r1(yo)}`} fill="none" stroke={color} strokeWidth={R * 0.075 * thick} strokeLinecap="round" />;
  });
}
const DARK = "#5A1F2C", TONGUE = "#E07383";
function mouthEl(m: string, mx: number, my: number, R: number, teethTop = false): El {
  const w = R * 0.28;
  const sw = LW * 0.95;
  const filled = (d: string, extra?: El) => <g><path d={d} fill={DARK} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />{extra}</g>;
  switch (m) {
    case "smile_s": case "X": return line(`M${r1(mx - w * 0.6)} ${r1(my)} Q${r1(mx)} ${r1(my + R * 0.09)} ${r1(mx + w * 0.6)} ${r1(my - R * 0.02)}`, sw);
    case "smile": return line(`M${r1(mx - w * 0.85)} ${r1(my - R * 0.03)} Q${r1(mx)} ${r1(my + R * 0.16)} ${r1(mx + w * 0.85)} ${r1(my - R * 0.05)}`, sw * 1.05);
    case "grin": case "grin_s": { const k = m === "grin" ? 1 : 0.8; return filled(`M${r1(mx - w * k)} ${r1(my - R * 0.04)} Q${r1(mx)} ${r1(my - R * 0.01)} ${r1(mx + w * k)} ${r1(my - R * 0.06)} Q${r1(mx + w * 0.2)} ${r1(my + R * 0.26 * k)} ${r1(mx - w * k)} ${r1(my - R * 0.04)} Z`,
      <><path d={`M${r1(mx - w * 0.8 * k)} ${r1(my - R * 0.03)} Q${r1(mx)} ${r1(my + R * 0.02)} ${r1(mx + w * 0.82 * k)} ${r1(my - R * 0.05)} L${r1(mx + w * 0.7 * k)} ${r1(my + R * 0.03)} Q${r1(mx)} ${r1(my + R * 0.06)} ${r1(mx - w * 0.7 * k)} ${r1(my + R * 0.02)} Z`} fill="#FFFFFF" />
        <ellipse cx={mx + w * 0.1} cy={my + R * 0.13 * k} rx={w * 0.45} ry={R * 0.05} fill={TONGUE} /></>); }
    case "A": return filled(`M${r1(mx - w * 0.45)} ${r1(my)} Q${r1(mx)} ${r1(my - R * 0.03)} ${r1(mx + w * 0.45)} ${r1(my)} Q${r1(mx)} ${r1(my + R * 0.05)} ${r1(mx - w * 0.45)} ${r1(my)} Z`);
    case "B": return filled(`M${r1(mx - w * 0.6)} ${r1(my - R * 0.02)} L${r1(mx + w * 0.6)} ${r1(my - R * 0.03)} Q${r1(mx + w * 0.3)} ${r1(my + R * 0.09)} ${r1(mx - w * 0.6)} ${r1(my - R * 0.02)} Z`,
      <path d={`M${r1(mx - w * 0.5)} ${r1(my - R * 0.015)} L${r1(mx + w * 0.5)} ${r1(my - R * 0.025)} L${r1(mx + w * 0.42)} ${r1(my + R * 0.02)} L${r1(mx - w * 0.44)} ${r1(my + R * 0.02)} Z`} fill="#FFFFFF" />);
    case "C": case "yell": return filled(`M${r1(mx - w * 0.8)} ${r1(my - R * 0.04)} Q${r1(mx)} ${r1(my - R * 0.08)} ${r1(mx + w * 0.8)} ${r1(my - R * 0.05)} Q${r1(mx + w * 0.4)} ${r1(my + R * 0.22)} ${r1(mx - w * 0.8)} ${r1(my - R * 0.04)} Z`,
      <><path d={`M${r1(mx - w * 0.62)} ${r1(my - R * 0.045)} Q${r1(mx)} ${r1(my - R * 0.07)} ${r1(mx + w * 0.64)} ${r1(my - R * 0.05)} L${r1(mx + w * 0.56)} ${r1(my - R * 0.005)} L${r1(mx - w * 0.56)} ${r1(my - R * 0.0)} Z`} fill="#FFFFFF" /><ellipse cx={mx + w * 0.08} cy={my + R * 0.11} rx={w * 0.42} ry={R * 0.045} fill={TONGUE} /></>);
    case "yell_wide": return filled(`M${r1(mx - w * 1.05)} ${r1(my - R * 0.08)} Q${r1(mx)} ${r1(my - R * 0.12)} ${r1(mx + w * 1.05)} ${r1(my - R * 0.1)} Q${r1(mx + w * 0.6)} ${r1(my + R * 0.36)} ${r1(mx - w * 1.05)} ${r1(my - R * 0.08)} Z`,
      <><path d={`M${r1(mx - w * 0.8)} ${r1(my - R * 0.09)} L${r1(mx + w * 0.82)} ${r1(my - R * 0.1)} L${r1(mx + w * 0.72)} ${r1(my - R * 0.035)} L${r1(mx - w * 0.72)} ${r1(my - R * 0.03)} Z`} fill="#FFFFFF" /><ellipse cx={mx + w * 0.1} cy={my + R * 0.18} rx={w * 0.55} ry={R * 0.07} fill={TONGUE} /></>);
    case "D": return filled(`M${r1(mx - w * 0.6)} ${r1(my - R * 0.03)} Q${r1(mx)} ${r1(my - R * 0.06)} ${r1(mx + w * 0.6)} ${r1(my - R * 0.04)} Q${r1(mx + w * 0.35)} ${r1(my + R * 0.24)} ${r1(mx - w * 0.6)} ${r1(my - R * 0.03)} Z`,
      <ellipse cx={mx + w * 0.05} cy={my + R * 0.11} rx={w * 0.38} ry={R * 0.05} fill={TONGUE} />);
    case "E": case "O": { const k = m === "O" ? 1.15 : 0.85; return filled(`M${r1(mx)} ${r1(my - R * 0.08 * k)} C${r1(mx + w * 0.55 * k)} ${r1(my - R * 0.08 * k)} ${r1(mx + w * 0.5 * k)} ${r1(my + R * 0.2 * k)} ${r1(mx)} ${r1(my + R * 0.2 * k)} C${r1(mx - w * 0.5 * k)} ${r1(my + R * 0.2 * k)} ${r1(mx - w * 0.55 * k)} ${r1(my - R * 0.08 * k)} ${r1(mx)} ${r1(my - R * 0.08 * k)} Z`,
      <ellipse cx={mx} cy={my + R * 0.13 * k} rx={w * 0.26 * k} ry={R * 0.04} fill={TONGUE} />); }
    case "F": case "o_s": return filled(`M${r1(mx)} ${r1(my - R * 0.04)} C${r1(mx + w * 0.3)} ${r1(my - R * 0.04)} ${r1(mx + w * 0.3)} ${r1(my + R * 0.08)} ${r1(mx)} ${r1(my + R * 0.08)} C${r1(mx - w * 0.3)} ${r1(my + R * 0.08)} ${r1(mx - w * 0.3)} ${r1(my - R * 0.04)} ${r1(mx)} ${r1(my - R * 0.04)} Z`);
    case "G": return <g><path d={`M${r1(mx - w * 0.55)} ${r1(my)} Q${r1(mx)} ${r1(my - R * 0.02)} ${r1(mx + w * 0.55)} ${r1(my - R * 0.01)} Q${r1(mx)} ${r1(my + R * 0.07)} ${r1(mx - w * 0.55)} ${r1(my)} Z`} fill={DARK} stroke={INK} strokeWidth={sw} />
      <path d={`M${r1(mx - w * 0.4)} ${r1(my - R * 0.005)} L${r1(mx + w * 0.4)} ${r1(my - R * 0.015)} L${r1(mx + w * 0.36)} ${r1(my + R * 0.03)} L${r1(mx - w * 0.36)} ${r1(my + R * 0.035)} Z`} fill="#FFFFFF" /></g>;
    case "H": return filled(`M${r1(mx - w * 0.55)} ${r1(my - R * 0.02)} Q${r1(mx)} ${r1(my - R * 0.05)} ${r1(mx + w * 0.55)} ${r1(my - R * 0.03)} Q${r1(mx + w * 0.3)} ${r1(my + R * 0.15)} ${r1(mx - w * 0.55)} ${r1(my - R * 0.02)} Z`,
      <path d={`M${r1(mx - w * 0.2)} ${r1(my + R * 0.04)} Q${r1(mx)} ${r1(my - R * 0.03)} ${r1(mx + w * 0.22)} ${r1(my + R * 0.04)}`} fill={TONGUE} />);
    case "frown": return line(`M${r1(mx - w * 0.6)} ${r1(my + R * 0.06)} Q${r1(mx)} ${r1(my - R * 0.06)} ${r1(mx + w * 0.6)} ${r1(my + R * 0.05)}`, sw * 1.05);
    case "flat": return line(`M${r1(mx - w * 0.55)} ${r1(my + R * 0.02)} L${r1(mx + w * 0.55)} ${r1(my + R * 0.01)}`, sw);
    case "flat_s": return line(`M${r1(mx - w * 0.35)} ${r1(my + R * 0.02)} L${r1(mx + w * 0.35)} ${r1(my + R * 0.015)}`, sw);
    case "smirk": return line(`M${r1(mx - w * 0.5)} ${r1(my + R * 0.03)} Q${r1(mx + w * 0.1)} ${r1(my + R * 0.06)} ${r1(mx + w * 0.62)} ${r1(my - R * 0.07)}`, sw * 1.05);
    case "nervous": case "teeth_grit": return <g><path d={`M${r1(mx - w * 0.8)} ${r1(my - R * 0.03)} L${r1(mx + w * 0.8)} ${r1(my - R * 0.04)} L${r1(mx + w * 0.75)} ${r1(my + R * 0.08)} L${r1(mx - w * 0.75)} ${r1(my + R * 0.08)} Z`} fill="#FFFFFF" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      {line(`M${r1(mx - w * 0.77)} ${r1(my + R * 0.025)} L${r1(mx + w * 0.77)} ${r1(my + R * 0.02)} M${r1(mx - w * 0.3)} ${r1(my - R * 0.03)} L${r1(mx - w * 0.3)} ${r1(my + R * 0.08)} M${r1(mx + w * 0.15)} ${r1(my - R * 0.035)} L${r1(mx + w * 0.15)} ${r1(my + R * 0.08)}`, sw * 0.6)}</g>;
    case "wobble": return line(`M${r1(mx - w * 0.6)} ${r1(my + R * 0.04)} q${r1(w * 0.15)} ${r1(-R * 0.05)} ${r1(w * 0.3)} 0 t${r1(w * 0.3)} 0 t${r1(w * 0.3)} 0 t${r1(w * 0.3)} 0`, sw);
    case "munch": return <g>{filled(`M${r1(mx - w * 0.5)} ${r1(my - R * 0.02)} Q${r1(mx)} ${r1(my - R * 0.05)} ${r1(mx + w * 0.5)} ${r1(my - R * 0.03)} Q${r1(mx + w * 0.2)} ${r1(my + R * 0.12)} ${r1(mx - w * 0.5)} ${r1(my - R * 0.02)} Z`)}
      <circle cx={mx + w * 0.9} cy={my - R * 0.02} r={R * 0.06} fill="#F2A23A" stroke={INK} strokeWidth={sw * 0.7} /><circle cx={mx - w * 0.95} cy={my + R * 0.12} r={R * 0.025} fill="#E6973A" /></g>;
    default: return line(`M${r1(mx - w * 0.5)} ${r1(my)} Q${r1(mx)} ${r1(my + R * 0.08)} ${r1(mx + w * 0.5)} ${r1(my)}`, sw);
  }
}

/* ═════════ CAST ═════════ */
export type Pose = {
  lean?: number; tilt?: number; turn?: number;            // body lean (deg), head tilt (deg), head turn −1..1 (0 = 3/4 toward facing)
  f?: { t: Pt; g?: string; bend?: number; hold?: string };  // front arm: hand target relative to the shoulder (in body units), gesture
  b?: { t: Pt; g?: string; bend?: number; hold?: string };  // back arm
  legs?: "stand" | "wide" | "walk" | "walk2" | "sit" | "tiptoe" | "kneel" | "cross";
  seat?: number; hop?: number; squash?: number;            // sit height, lift off the floor, squash (+) / stretch (−)
  walk?: number;                                           // walk-cycle phase in steps (animate 0 → N): legs swing, body bobs
  look?: Pt;
};
export type CharDef = {
  name: string; H: number; head: [number, number]; neck: number; torso: number; shW: number; hipW: number; arm: number; leg: number;
  limb: number; hand: number; skin: string; belly?: number; stoop?: number;
  drawHeadBack: (c: HC) => El; drawHeadFront: (c: HC) => El; drawFace?: (c: HC) => El; headShape: (hw: number, hh: number) => string;
  torsoDraw: (c: BC) => El; sleeve: { len: number; color: string; cuff?: string; w?: number };
  lower: "pants" | "shorts" | "saree" | "jeans" | "dhoti"; lowerColor: string; lowerDetail?: string; shoe: { color: string; kind: "chappal" | "sneaker" | "shoe" | "slipper" | "bare"; sole?: string };
  hairColor: string; browThick?: number; eyeScale?: number; noseDraw: (c: HC) => El; mouthY?: number; eyeY?: number; eyeGap?: number;
  extrasFront?: (c: BC) => El; wrist?: (c: { at: Pt; ang: number; front: boolean }) => El;
};
export type HC = { hw: number; hh: number; fx: number; e: Expr; t: number; skin: string; mouth: string };
export type BC = { sh: Pt; hip: Pt; shW: number; hipW: number; lean: number; d: CharDef; pose: Pose; t: number; skin: string; torsoTop: number; belly: number };

const SK = { papa: "#C68A5C", mom: "#D9A274", dadi: "#D3A47E", pinky: "#DDAA7C", chintu: "#CC9264" };

export const roundHead = (wTop: number, jaw: number) => (hw: number, hh: number) =>
  `M${r1(-hw)} ${r1(-hh * 0.05)} C${r1(-hw)} ${r1(-hh * 0.62)} ${r1(-hw * 0.6)} ${r1(-hh * 0.58 - hh * 0.1)} 0 ${r1(-hh * 0.68)} C${r1(hw * 0.62 * wTop)} ${r1(-hh * 0.7)} ${r1(hw)} ${r1(-hh * 0.55)} ${r1(hw)} ${r1(-hh * 0.05)}
   C${r1(hw)} ${r1(hh * 0.3)} ${r1(hw * 0.72)} ${r1(hh * 0.42 + jaw)} ${r1(hw * 0.22)} ${r1(hh * 0.45 + jaw)} C${r1(-hw * 0.3)} ${r1(hh * 0.48 + jaw)} ${r1(-hw * 0.86)} ${r1(hh * 0.36)} ${r1(-hw)} ${r1(-hh * 0.05)} Z`;
export const ear = (x: number, y: number, s: number, skin: string, key: string, extra?: El) => <g key={key}>
  <path d={`M${r1(x + 6 * s)} ${r1(y - 22 * s)} C${r1(x - 22 * s)} ${r1(y - 30 * s)} ${r1(x - 26 * s)} ${r1(y + 22 * s)} ${r1(x + 4 * s)} ${r1(y + 20 * s)} Z`} fill={skin} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
  {line(`M${r1(x - 2 * s)} ${r1(y - 10 * s)} C${r1(x - 14 * s)} ${r1(y - 8 * s)} ${r1(x - 12 * s)} ${r1(y + 8 * s)} ${r1(x)} ${r1(y + 8 * s)}`, LW * 0.6)}{extra}
</g>;

export const CAST: Record<string, CharDef> = {
  /* PAPA (Raj, 44): blue checked half-shirt with pocket + pen, slight belly, moustache, reading glasses pushed up, grey temples, wrist watch */
  papa: {
    name: "Papa (Raj)", H: 640, head: [94, 116], neck: 18, torso: 190, shW: 122, hipW: 112, arm: 170, leg: 236, limb: 22, hand: 46, skin: SK.papa, belly: 14,
    headShape: roundHead(1, 6), hairColor: "#2B2326",
    drawHeadBack: (c) => ear(-c.hw * 0.88, 2, 1.05, c.skin, "ear"),
    drawHeadFront: (c) => <g>
      <path d={`M${-c.hw * 1.02} ${-c.hh * 0.02} C${-c.hw * 1.1} ${-c.hh * 0.62} ${-c.hw * 0.4} ${-c.hh * 0.86} ${c.hw * 0.2} ${-c.hh * 0.8} C${c.hw * 0.7} ${-c.hh * 0.78} ${c.hw * 1.04} ${-c.hh * 0.6} ${c.hw * 1.0} ${-c.hh * 0.3}
        C${c.hw * 0.86} ${-c.hh * 0.46} ${c.hw * 0.5} ${-c.hh * 0.52} ${c.hw * 0.1} ${-c.hh * 0.46} C${-c.hw * 0.25} ${-c.hh * 0.42} ${-c.hw * 0.55} ${-c.hh * 0.4} ${-c.hw * 0.66} ${-c.hh * 0.18} C${-c.hw * 0.72} ${-c.hh * 0.1} ${-c.hw * 0.86} ${-c.hh * 0.02} ${-c.hw * 1.02} ${-c.hh * 0.02} Z`}
        fill="#2B2326" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
      <path d={`M${-c.hw * 0.98} ${-c.hh * 0.08} C${-c.hw * 0.96} ${-c.hh * 0.3} ${-c.hw * 0.86} ${-c.hh * 0.34} ${-c.hw * 0.7} ${-c.hh * 0.24} C${-c.hw * 0.76} ${-c.hh * 0.12} ${-c.hw * 0.86} ${-c.hh * 0.06} ${-c.hw * 0.98} ${-c.hh * 0.08} Z`} fill="#9A979E" stroke="none" />
      {line(`M${c.hw * 0.2} ${-c.hh * 0.7} q${c.hw * 0.1} ${c.hh * 0.06} ${c.hw * 0.32} ${c.hh * 0.06} M${-c.hw * 0.3} ${-c.hh * 0.66} q${c.hw * 0.1} ${c.hh * 0.1} ${c.hw * 0.3} ${c.hh * 0.08}`, LW * 0.55, "#4A3E44")}
      <g transform={`translate(${c.hw * 0.08 + c.fx * 0.4} ${-c.hh * 0.6}) rotate(-6)`}>
        <rect x={-c.hw * 0.62} y={-c.hh * 0.06} width={c.hw * 0.5} height={c.hh * 0.16} rx={c.hh * 0.06} fill="#BFE3F0" fillOpacity={0.6} stroke={INK} strokeWidth={LW * 0.8} />
        <rect x={c.hw * 0.02} y={-c.hh * 0.06} width={c.hw * 0.5} height={c.hh * 0.16} rx={c.hh * 0.06} fill="#BFE3F0" fillOpacity={0.6} stroke={INK} strokeWidth={LW * 0.8} />
        {line(`M${-c.hw * 0.12} ${0} L${c.hw * 0.02} ${0}`, LW * 0.8)}</g>
    </g>,
    noseDraw: (c) => <path d={`M${c.fx + 4} ${-c.hh * 0.06} C${c.fx + c.hw * 0.32} ${-c.hh * 0.02} ${c.fx + c.hw * 0.36} ${c.hh * 0.16} ${c.fx + c.hw * 0.12} ${c.hh * 0.17} C${c.fx} ${c.hh * 0.18} ${c.fx - 4} ${c.hh * 0.12} ${c.fx + 2} ${c.hh * 0.08}`} fill={shade(c.skin, 1.0)} stroke={INK} strokeWidth={LW * 0.9} strokeLinejoin="round" />,
    drawFace: (c) => <g>
      <path d={`M${c.fx - c.hw * 0.42} ${c.hh * 0.27} C${c.fx - c.hw * 0.3} ${c.hh * 0.16} ${c.fx - c.hw * 0.05} ${c.hh * 0.19} ${c.fx + c.hw * 0.08} ${c.hh * 0.22} C${c.fx + c.hw * 0.22} ${c.hh * 0.18} ${c.fx + c.hw * 0.42} ${c.hh * 0.16} ${c.fx + c.hw * 0.52} ${c.hh * 0.28} C${c.fx + c.hw * 0.4} ${c.hh * 0.3} ${c.fx + c.hw * 0.22} ${c.hh * 0.3} ${c.fx + c.hw * 0.08} ${c.hh * 0.27} C${c.fx - c.hw * 0.08} ${c.hh * 0.31} ${c.fx - c.hw * 0.3} ${c.hh * 0.32} ${c.fx - c.hw * 0.42} ${c.hh * 0.27} Z`} fill="#2B2326" stroke={INK} strokeWidth={LW * 0.7} strokeLinejoin="round" />
      {[[-0.5, 0.42], [-0.35, 0.5], [-0.62, 0.32], [0.5, 0.44], [0.62, 0.36], [0.36, 0.52], [-0.15, 0.55], [0.1, 0.56]].map(([x, y], i) => <circle key={i} cx={c.fx * 0.6 + x * c.hw} cy={y * c.hh} r={1.8} fill="#6A4A3E" />)}
      {line(`M${c.fx - c.hw * 0.62} ${c.hh * 0.06} q${c.hw * 0.06} ${c.hh * 0.06} ${c.hw * 0.12} ${c.hh * 0.03}`, LW * 0.5, "#8A5A40")}
    </g>,
    torsoDraw: (c) => shirtTorso(c, "#9EC6EC", "#6F9CCB", { checks: true, pocket: true, pen: true, collar: true, buttons: true, belt: "#5A3A28" }),
    sleeve: { len: 0.45, color: "#9EC6EC", cuff: "#6F9CCB" }, lower: "pants", lowerColor: "#6B6772", shoe: { color: "#7A4A2E", kind: "chappal" },
    wrist: (c) => c.front ? <g transform={`translate(${c.at[0]} ${c.at[1]}) rotate(${c.ang})`}><rect x={-14} y={-13} width={12} height={26} rx={3} fill="#3A3F4E" stroke={INK} strokeWidth={LW * 0.6} /><circle cx={-8} cy={0} r={7} fill="#E9E4D6" stroke={INK} strokeWidth={LW * 0.6} /></g> : null,
  },
  /* MOM (Meena, 40): mustard blouse, teal saree with gold border + motifs, pallu over the shoulder, bun with clip, big bindi, jhumkas, mangalsutra, bangles */
  mom: {
    name: "Mom (Meena)", H: 600, head: [88, 110], neck: 18, torso: 166, shW: 104, hipW: 118, arm: 156, leg: 230, limb: 19, hand: 42, skin: SK.mom,
    headShape: roundHead(1, 2), hairColor: "#241C20",
    drawHeadBack: (c) => <g>
      <circle cx={-c.hw * 0.75} cy={-c.hh * 0.32} r={c.hw * 0.52} fill="#241C20" stroke={INK} strokeWidth={LW} />
      {line(`M${-c.hw * 1.05} ${-c.hh * 0.36} q${c.hw * 0.3} ${-c.hh * 0.16} ${c.hw * 0.58} ${-c.hh * 0.06} M${-c.hw * 1.0} ${-c.hh * 0.22} q${c.hw * 0.3} ${-c.hh * 0.12} ${c.hw * 0.5} ${-c.hh * 0.02}`, LW * 0.5, "#5A4A52")}
      <path d={`M${-c.hw * 0.62} ${-c.hh * 0.74} l${c.hw * 0.16} ${c.hh * 0.06} l${-c.hw * 0.06} ${c.hh * 0.12} Z`} fill="#E5484D" stroke={INK} strokeWidth={LW * 0.7} />
      <path d={`M${-c.hw * 0.98} ${-c.hh * 0.3} C${-c.hw * 1.1} ${c.hh * 0.1} ${-c.hw * 1.04} ${c.hh * 0.3} ${-c.hw * 0.86} ${c.hh * 0.32} L${-c.hw * 0.8} ${-c.hh * 0.1} Z`} fill="#241C20" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
      {ear(-c.hw * 0.8, 6, 0.95, c.skin, "ear", <g><circle cx={-c.hw * 0.83} cy={30} r={5} fill="#E9B949" stroke={INK} strokeWidth={LW * 0.5} /><path d={`M${-c.hw * 0.83 - 11} ${48} Q${-c.hw * 0.83} ${30} ${-c.hw * 0.83 + 11} ${48} Z`} fill="#E9B949" stroke={INK} strokeWidth={LW * 0.6} />{[-7, 0, 7].map((d) => <circle key={d} cx={-c.hw * 0.83 + d} cy={52} r={2.6} fill="#E9B949" stroke={INK} strokeWidth={1.2} />)}</g>)}
    </g>,
    drawHeadFront: (c) => <g>
      <path d={`M${-c.hw * 1.02} ${-c.hh * 0.0} C${-c.hw * 1.12} ${-c.hh * 0.66} ${-c.hw * 0.3} ${-c.hh * 0.86} ${c.hw * 0.3} ${-c.hh * 0.76} C${c.hw * 0.78} ${-c.hh * 0.68} ${c.hw * 1.06} ${-c.hh * 0.46} ${c.hw * 1.02} ${-c.hh * 0.12}
        C${c.hw * 0.9} ${-c.hh * 0.36} ${c.hw * 0.62} ${-c.hh * 0.5} ${c.hw * 0.2} ${-c.hh * 0.5} C${c.hw * 0.12} ${-c.hh * 0.38} ${-c.hw * 0.1} ${-c.hh * 0.34} ${-c.hw * 0.3} ${-c.hh * 0.44} C${-c.hw * 0.5} ${-c.hh * 0.3} ${-c.hw * 0.7} ${-c.hh * 0.12} ${-c.hw * 1.02} ${-c.hh * 0.0} Z`}
        fill="#241C20" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
      {line(`M${c.hw * 0.18} ${-c.hh * 0.5} Q${c.hw * 0.14} ${-c.hh * 0.66} ${c.hw * 0.05} ${-c.hh * 0.76}`, LW * 0.6, "#E5484D")}
      {line(`M${-c.hw * 0.5} ${-c.hh * 0.62} q${c.hw * 0.2} ${-c.hh * 0.06} ${c.hw * 0.4} ${c.hh * 0.02} M${c.hw * 0.4} ${-c.hh * 0.64} q${c.hw * 0.2} ${c.hh * 0.04} ${c.hw * 0.34} ${c.hh * 0.2}`, LW * 0.5, "#5A4A52")}
    </g>,
    noseDraw: (c) => line(`M${c.fx + c.hw * 0.08} ${c.hh * 0.1} C${c.fx + c.hw * 0.2} ${c.hh * 0.15} ${c.fx + c.hw * 0.18} ${c.hh * 0.21} ${c.fx + c.hw * 0.05} ${c.hh * 0.21}`, LW * 0.85),
    drawFace: (c) => <g><circle cx={c.fx + c.hw * 0.03} cy={-c.hh * 0.27} r={7} fill="#D7263D" stroke={INK} strokeWidth={LW * 0.5} />
      <ellipse cx={c.fx - c.hw * 0.5} cy={c.hh * 0.2} rx={c.hw * 0.14} ry={c.hh * 0.05} fill="#E58A7A" opacity={0.35} /><ellipse cx={c.fx + c.hw * 0.62} cy={c.hh * 0.18} rx={c.hw * 0.1} ry={c.hh * 0.05} fill="#E58A7A" opacity={0.35} />
      {line(`M${c.fx - c.hw * 0.42} ${-c.hh * 0.06} l${-c.hw * 0.06} ${-c.hh * 0.04} M${c.fx + c.hw * 0.62} ${-c.hh * 0.08} l${c.hw * 0.07} ${-c.hh * 0.04}`, LW * 0.6)}</g>,
    torsoDraw: (c) => sareeTorso(c, "#E8A93A", "#2F9E96", "#E9B949"),
    sleeve: { len: 0.32, color: "#E8A93A", cuff: "#C9862A" }, lower: "saree", lowerColor: "#2F9E96", lowerDetail: "#E9B949", shoe: { color: "#B5452F", kind: "chappal" },
    wrist: (c) => <g transform={`translate(${c.at[0]} ${c.at[1]}) rotate(${c.ang})`}>{[-12, -5, 2].map((d, i) => <rect key={i} x={d} y={-13} width={5} height={26} rx={2.5} fill={i === 1 ? "#E9B949" : "#2FA05A"} stroke={INK} strokeWidth={1.6} />)}</g>,
  },
  /* DADI (70s): white bun, round glasses on a chain, wrinkles, lilac saree with plum border, maroon knitted shawl, walking stick */
  dadi: {
    name: "Dadi", H: 560, head: [84, 104], neck: 14, torso: 160, shW: 102, hipW: 112, arm: 148, leg: 214, limb: 18, hand: 40, skin: SK.dadi, stoop: 7,
    headShape: roundHead(0.98, 4), hairColor: "#EDEBEF",
    drawHeadBack: (c) => <g>
      <ellipse cx={-c.hw * 0.66} cy={-c.hh * 0.6} rx={c.hw * 0.42} ry={c.hw * 0.36} fill="#EDEBEF" stroke={INK} strokeWidth={LW} />
      {line(`M${-c.hw * 0.95} ${-c.hh * 0.62} q${c.hw * 0.3} ${-c.hh * 0.14} ${c.hw * 0.6} ${-c.hh * 0.02}`, LW * 0.5, "#A9A6B0")}
      {ear(-c.hw * 0.86, 8, 1.0, c.skin, "ear", <circle cx={-c.hw * 0.9} cy={30} r={4.5} fill="#E9B949" stroke={INK} strokeWidth={LW * 0.5} />)}
    </g>,
    drawHeadFront: (c) => <g>
      <path d={`M${-c.hw * 1.02} ${-c.hh * 0.06} C${-c.hw * 1.08} ${-c.hh * 0.64} ${-c.hw * 0.3} ${-c.hh * 0.84} ${c.hw * 0.3} ${-c.hh * 0.74} C${c.hw * 0.78} ${-c.hh * 0.66} ${c.hw * 1.04} ${-c.hh * 0.46} ${c.hw * 1.0} ${-c.hh * 0.2}
        C${c.hw * 0.8} ${-c.hh * 0.42} ${c.hw * 0.4} ${-c.hh * 0.5} ${c.hw * 0.0} ${-c.hh * 0.48} C${-c.hw * 0.4} ${-c.hh * 0.46} ${-c.hw * 0.74} ${-c.hh * 0.3} ${-c.hw * 1.02} ${-c.hh * 0.06} Z`}
        fill="#EDEBEF" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
      {line(`M${-c.hw * 0.6} ${-c.hh * 0.6} q${c.hw * 0.3} ${-c.hh * 0.06} ${c.hw * 0.6} ${c.hh * 0.06} M${c.hw * 0.1} ${-c.hh * 0.68} q${c.hw * 0.3} ${c.hh * 0.02} ${c.hw * 0.55} ${c.hh * 0.18}`, LW * 0.5, "#A9A6B0")}
    </g>,
    noseDraw: (c) => line(`M${c.fx + c.hw * 0.08} ${c.hh * 0.08} C${c.fx + c.hw * 0.24} ${c.hh * 0.13} ${c.fx + c.hw * 0.2} ${c.hh * 0.21} ${c.fx + c.hw * 0.03} ${c.hh * 0.21}`, LW * 0.85),
    drawFace: (c) => <g>
      {line(`M${c.fx - c.hw * 0.3} ${-c.hh * 0.4} q${c.hw * 0.3} ${-c.hh * 0.04} ${c.hw * 0.6} 0 M${c.fx - c.hw * 0.22} ${-c.hh * 0.47} q${c.hw * 0.22} ${-c.hh * 0.03} ${c.hw * 0.44} 0`, LW * 0.45, "#9A6A50")}
      {line(`M${c.fx - c.hw * 0.62} ${-c.hh * 0.02} l${-c.hw * 0.1} ${-c.hh * 0.03} M${c.fx - c.hw * 0.62} ${c.hh * 0.04} l${-c.hw * 0.1} ${c.hh * 0.01} M${c.fx + c.hw * 0.66} ${-c.hh * 0.03} l${c.hw * 0.08} ${-c.hh * 0.03}`, LW * 0.45, "#9A6A50")}
      {line(`M${c.fx - c.hw * 0.4} ${c.hh * 0.14} q${-c.hw * 0.08} ${c.hh * 0.12} ${c.hw * 0.02} ${c.hh * 0.22} M${c.fx + c.hw * 0.44} ${c.hh * 0.12} q${c.hw * 0.08} ${c.hh * 0.12} ${-c.hw * 0.02} ${c.hh * 0.22}`, LW * 0.5, "#9A6A50")}
      <circle cx={c.fx + c.hw * 0.03} cy={-c.hh * 0.3} r={4.5} fill="#B3243F" />
      {[-1, 1].map((sd) => <circle key={sd} cx={c.fx + sd * c.hw * 0.32 + 2} cy={-c.hh * 0.02} r={c.hw * 0.25} fill="#DDEFF6" fillOpacity={0.25} stroke="#7A5A3A" strokeWidth={LW * 0.75} />)}
      {line(`M${c.fx - c.hw * 0.08} ${-c.hh * 0.04} q${c.hw * 0.1} ${-c.hh * 0.04} ${c.hw * 0.2} 0 M${c.fx - c.hw * 0.56} ${-c.hh * 0.02} L${-c.hw * 0.85} ${c.hh * 0.0}`, LW * 0.7, "#7A5A3A")}
      <path d={`M${-c.hw * 0.85} ${c.hh * 0.0} Q${-c.hw * 1.0} ${c.hh * 0.5} ${-c.hw * 0.55} ${c.hh * 0.72}`} fill="none" stroke="#C9A24A" strokeWidth={2} strokeDasharray="3 3" />
    </g>,
    torsoDraw: (c) => <g>{sareeTorso(c, "#7A3B4E", "#C9B3D6", "#8E3B4E", true)}</g>,
    sleeve: { len: 0.7, color: "#9B4A5C", cuff: "#7A3346", w: 1.15 }, lower: "saree", lowerColor: "#C9B3D6", lowerDetail: "#8E3B4E", shoe: { color: "#6A4A3A", kind: "slipper" },
  },
  /* PINKY (16): high ponytail + pink scrunchie, bangs, earbuds, oversized lavender hoodie (strings, kangaroo pocket, ribbed cuffs, moon print), rolled jeans, white sneakers */
  pinky: {
    name: "Pinky", H: 560, head: [86, 106], neck: 16, torso: 150, shW: 96, hipW: 92, arm: 146, leg: 222, limb: 17, hand: 40, skin: SK.pinky,
    headShape: roundHead(1, 0), hairColor: "#33242A",
    drawHeadBack: (c) => <g>
      <path d={`M${-c.hw * 0.7} ${-c.hh * 0.7} C${-c.hw * 1.6} ${-c.hh * 0.9} ${-c.hw * 1.9} ${-c.hh * 0.1} ${-c.hw * 1.6} ${c.hh * 0.5} C${-c.hw * 1.5} ${c.hh * 0.7} ${-c.hw * 1.3} ${c.hh * 0.78} ${-c.hw * 1.2} ${c.hh * 0.66} C${-c.hw * 1.4} ${c.hh * 0.2} ${-c.hw * 1.2} ${-c.hh * 0.3} ${-c.hw * 0.62} ${-c.hh * 0.5} Z`} fill="#33242A" stroke={INK} strokeWidth={LW} strokeLinejoin="round" transform={`rotate(${4 * Math.sin(c.t * 3)} ${-c.hw * 0.7} ${-c.hh * 0.6})`} />
      {line(`M${-c.hw * 1.2} ${-c.hh * 0.6} q${-c.hw * 0.4} ${c.hh * 0.3} ${-c.hw * 0.3} ${c.hh * 0.9} M${-c.hw * 1.05} ${-c.hh * 0.5} q${-c.hw * 0.3} ${c.hh * 0.3} ${-c.hw * 0.2} ${c.hh * 0.8}`, LW * 0.5, "#6A5560")}
      <ellipse cx={-c.hw * 0.78} cy={-c.hh * 0.62} rx={c.hw * 0.18} ry={c.hw * 0.24} fill="#F28FB5" stroke={INK} strokeWidth={LW * 0.8} transform={`rotate(30 ${-c.hw * 0.78} ${-c.hh * 0.62})`} />
      <path d={`M${-c.hw * 1.0} ${-c.hh * 0.4} C${-c.hw * 1.12} ${c.hh * 0.1} ${-c.hw * 1.02} ${c.hh * 0.42} ${-c.hw * 0.82} ${c.hh * 0.5} L${-c.hw * 0.78} ${-c.hh * 0.1} Z`} fill="#33242A" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
      {ear(-c.hw * 0.82, 8, 0.95, c.skin, "ear", <g><circle cx={-c.hw * 0.86} cy={26} r={3.5} fill="#F2C14E" stroke={INK} strokeWidth={1.2} /><path d={`M${-c.hw * 0.72} ${0} l8 -4 l3 30 l-7 2 Z`} fill="#FFFFFF" stroke={INK} strokeWidth={LW * 0.6} /></g>)}
    </g>,
    drawHeadFront: (c) => <g>
      <path d={`M${-c.hw * 1.04} ${-c.hh * 0.04} C${-c.hw * 1.1} ${-c.hh * 0.68} ${-c.hw * 0.3} ${-c.hh * 0.88} ${c.hw * 0.32} ${-c.hh * 0.76} C${c.hw * 0.8} ${-c.hh * 0.66} ${c.hw * 1.08} ${-c.hh * 0.44} ${c.hw * 1.04} ${-c.hh * 0.04}
        L${c.hw * 0.86} ${-c.hh * 0.24} L${c.hw * 0.74} ${-c.hh * 0.06} L${c.hw * 0.6} ${-c.hh * 0.34} L${c.hw * 0.36} ${-c.hh * 0.16} L${c.hw * 0.26} ${-c.hh * 0.38} L${c.hw * 0.0} ${-c.hh * 0.24} L${-c.hw * 0.1} ${-c.hh * 0.44}
        C${-c.hw * 0.4} ${-c.hh * 0.42} ${-c.hw * 0.7} ${-c.hh * 0.2} ${-c.hw * 1.04} ${-c.hh * 0.04} Z`} fill="#33242A" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
      {line(`M${-c.hw * 0.2} ${-c.hh * 0.7} q${c.hw * 0.3} ${c.hh * 0.06} ${c.hw * 0.46} ${c.hh * 0.3} M${c.hw * 0.4} ${-c.hh * 0.68} q${c.hw * 0.24} ${c.hh * 0.1} ${c.hw * 0.4} ${c.hh * 0.3}`, LW * 0.5, "#6A5560")}
    </g>,
    noseDraw: (c) => line(`M${c.fx + c.hw * 0.09} ${c.hh * 0.11} C${c.fx + c.hw * 0.18} ${c.hh * 0.15} ${c.fx + c.hw * 0.16} ${c.hh * 0.2} ${c.fx + c.hw * 0.05} ${c.hh * 0.2}`, LW * 0.8),
    drawFace: (c) => <g><ellipse cx={c.fx - c.hw * 0.5} cy={c.hh * 0.2} rx={c.hw * 0.13} ry={c.hh * 0.045} fill="#E58A7A" opacity={0.35} /><ellipse cx={c.fx + c.hw * 0.62} cy={c.hh * 0.18} rx={c.hw * 0.09} ry={c.hh * 0.045} fill="#E58A7A" opacity={0.35} />
      {line(`M${c.fx - c.hw * 0.42} ${-c.hh * 0.06} l${-c.hw * 0.07} ${-c.hh * 0.05} M${c.fx + c.hw * 0.6} ${-c.hh * 0.08} l${c.hw * 0.08} ${-c.hh * 0.05}`, LW * 0.6)}</g>,
    torsoDraw: (c) => hoodieTorso(c, "#B9A3E3", "#9C84CC"),
    sleeve: { len: 1.0, color: "#B9A3E3", cuff: "#9C84CC", w: 1.5 }, lower: "jeans", lowerColor: "#7EA6D6", shoe: { color: "#F6F4F0", kind: "sneaker", sole: "#D9D4CC" },
  },
  /* CHINTU (10): messy spiky hair, gap tooth, orange rocket t-shirt with striped sleeves, navy cargo shorts, band-aid on the knee, striped socks, red sneakers */
  chintu: {
    name: "Chintu", H: 430, head: [86, 100], neck: 10, torso: 104, shW: 78, hipW: 72, arm: 104, leg: 150, limb: 15, hand: 34, skin: SK.chintu,
    headShape: roundHead(1.02, -2), hairColor: "#251C20",
    drawHeadBack: (c) => ear(-c.hw * 0.84, 10, 0.95, c.skin, "ear"),
    drawHeadFront: (c) => <g>
      <path d={`M${-c.hw * 1.04} ${-c.hh * 0.08} L${-c.hw * 1.22} ${-c.hh * 0.3} L${-c.hw * 1.02} ${-c.hh * 0.42} L${-c.hw * 1.2} ${-c.hh * 0.62} L${-c.hw * 0.86} ${-c.hh * 0.68} L${-c.hw * 0.86} ${-c.hh * 0.92} L${-c.hw * 0.5} ${-c.hh * 0.8} L${-c.hw * 0.32} ${-c.hh * 1.04} L${-c.hw * 0.06} ${-c.hh * 0.82}
        L${c.hw * 0.24} ${-c.hh * 1.0} L${c.hw * 0.38} ${-c.hh * 0.78} L${c.hw * 0.78} ${-c.hh * 0.86} L${c.hw * 0.74} ${-c.hh * 0.6} L${c.hw * 1.08} ${-c.hh * 0.56} L${c.hw * 0.92} ${-c.hh * 0.36} L${c.hw * 1.04} ${-c.hh * 0.2}
        L${c.hw * 0.7} ${-c.hh * 0.3} L${c.hw * 0.6} ${-c.hh * 0.18} L${c.hw * 0.46} ${-c.hh * 0.38} L${c.hw * 0.26} ${-c.hh * 0.26} L${c.hw * 0.12} ${-c.hh * 0.42} L${-c.hw * 0.1} ${-c.hh * 0.3} L${-c.hw * 0.3} ${-c.hh * 0.42} L${-c.hw * 0.66} ${-c.hh * 0.24} Z`}
        fill="#251C20" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
      {line(`M${-c.hw * 0.5} ${-c.hh * 0.66} l${c.hw * 0.2} ${c.hh * 0.14} M${c.hw * 0.2} ${-c.hh * 0.74} l${c.hw * 0.1} ${c.hh * 0.18} M${-c.hw * 0.86} ${-c.hh * 0.5} l${c.hw * 0.16} ${c.hh * 0.1}`, LW * 0.5, "#5A4A52")}
    </g>,
    noseDraw: (c) => line(`M${c.fx + c.hw * 0.08} ${c.hh * 0.11} q${c.hw * 0.12} ${c.hh * 0.05} ${-c.hw * 0.02} ${c.hh * 0.09}`, LW * 0.8),
    drawFace: (c) => <g><ellipse cx={c.fx - c.hw * 0.5} cy={c.hh * 0.22} rx={c.hw * 0.14} ry={c.hh * 0.05} fill="#E07A6A" opacity={0.4} /><ellipse cx={c.fx + c.hw * 0.64} cy={c.hh * 0.2} rx={c.hw * 0.1} ry={c.hh * 0.05} fill="#E07A6A" opacity={0.4} />
      {[[-0.56, 0.3], [-0.48, 0.34], [-0.6, 0.36]].map(([x, y], i) => <circle key={i} cx={c.fx + x * c.hw} cy={y * c.hh} r={2} fill="#8A5A3E" />)}
      <g transform={`translate(${c.fx + c.hw * 0.72} ${-c.hh * 0.02}) rotate(-25)`}><rect x={-14} y={-6} width={28} height={12} rx={5} fill="#F2D3A8" stroke={INK} strokeWidth={LW * 0.5} />{line("M-3 -3 L-3 3 M3 -3 L3 3", 1.4, "#C9A57A")}</g></g>,
    torsoDraw: (c) => tshirtTorso(c, "#F28C38", "#D96E22"),
    sleeve: { len: 0.4, color: "#F28C38", cuff: "#2E3A6E" }, lower: "shorts", lowerColor: "#3B4A78", shoe: { color: "#E5484D", kind: "sneaker", sole: "#F6F4F0" },
  },
};

/* ═════════ OUTFITS (torso layer, drawn over legs) ═════════ */
export function torsoPath(c: BC, top: number, hemExtra = 0, flare = 0) {
  const { sh, hip, shW, hipW, belly } = c, a = shW / 2, b = hipW / 2 + flare;
  const hy = hip[1] + hemExtra;
  return `M${r1(sh[0] - a)} ${r1(sh[1] + 14)} Q${r1(sh[0] - a + 4)} ${r1(sh[1] - 4 + top)} ${r1(sh[0] - a * 0.35)} ${r1(sh[1] + top - 2)} L${r1(sh[0] + a * 0.35)} ${r1(sh[1] + top - 2)}
    Q${r1(sh[0] + a - 4)} ${r1(sh[1] - 4 + top)} ${r1(sh[0] + a)} ${r1(sh[1] + 14)} C${r1(sh[0] + a + belly * 0.4)} ${r1((sh[1] + hy) / 2)} ${r1(hip[0] + b + belly)} ${r1(hy - 40)} ${r1(hip[0] + b)} ${r1(hy)}
    L${r1(hip[0] - b)} ${r1(hy)} C${r1(hip[0] - b - 4)} ${r1(hy - 50)} ${r1(sh[0] - a - 6)} ${r1((sh[1] + hy) / 2)} ${r1(sh[0] - a)} ${r1(sh[1] + 14)} Z`;
}
function shirtTorso(c: BC, col: string, dark: string, o: { checks?: boolean; pocket?: boolean; pen?: boolean; collar?: boolean; buttons?: boolean; belt?: string }) {
  const { sh, hip } = c, d = torsoPath(c, 0, 8);
  const id = "chk" + Math.round(sh[0]) + Math.round(sh[1]);
  const cx = sh[0] + 6;
  return <g>
    <defs><clipPath id={id}><path d={d} /></clipPath>
      <pattern id={id + "p"} width={26} height={26} patternUnits="userSpaceOnUse"><rect width={26} height={26} fill={col} /><rect x={0} y={0} width={26} height={7} fill={dark} opacity={0.35} /><rect x={0} y={0} width={7} height={26} fill={dark} opacity={0.35} /><line x1={0} y1={18} x2={26} y2={18} stroke="#FFFFFF" strokeWidth={1.5} opacity={0.5} /></pattern></defs>
    <path d={d} fill={o.checks ? `url(#${id}p)` : col} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
    {o.belt && <g clipPath={`url(#${id})`}><rect x={hip[0] - 120} y={hip[1] - 8} width={240} height={18} fill={o.belt} stroke={INK} strokeWidth={LW * 0.7} /><rect x={cx - 12} y={hip[1] - 10} width={24} height={22} rx={3} fill="#C9A24A" stroke={INK} strokeWidth={LW * 0.6} /></g>}
    {o.buttons && [0.15, 0.36, 0.57, 0.78].map((k, i) => <circle key={i} cx={cx + (hip[0] - sh[0]) * k} cy={sh[1] + 20 + (hip[1] - sh[1] - 30) * k} r={3.6} fill="#F4F1EA" stroke={INK} strokeWidth={1.6} />)}
    {o.buttons && line(`M${cx - 6} ${sh[1] + 18} L${cx - 6 + (hip[0] - sh[0]) * 0.95} ${hip[1] - 10}`, LW * 0.5)}
    {o.pocket && <g><path d={`M${cx + 14} ${sh[1] + 48} l34 0 l0 34 q-17 8 -34 0 Z`} fill={col} stroke={INK} strokeWidth={LW * 0.7} strokeLinejoin="round" />{line(`M${cx + 14} ${sh[1] + 56} l34 0`, LW * 0.5)}</g>}
    {o.pen && <g><rect x={cx + 22} y={sh[1] + 34} width={7} height={26} rx={3} fill="#2E5AAC" stroke={INK} strokeWidth={1.6} /><rect x={cx + 22} y={sh[1] + 34} width={7} height={6} fill="#C9CED6" stroke={INK} strokeWidth={1.2} /></g>}
    {o.collar && <g><path d={`M${cx - 30} ${sh[1] - 8} L${cx - 4} ${sh[1] + 26} L${cx - 14} ${sh[1] - 6} Z`} fill={col} stroke={INK} strokeWidth={LW * 0.8} strokeLinejoin="round" /><path d={`M${cx + 28} ${sh[1] - 8} L${cx + 2} ${sh[1] + 26} L${cx + 12} ${sh[1] - 6} Z`} fill={col} stroke={INK} strokeWidth={LW * 0.8} strokeLinejoin="round" /></g>}
    {line(`M${sh[0] - c.shW / 2 + 16} ${sh[1] + 70} q8 30 2 60 M${sh[0] + c.shW / 2 - 10} ${sh[1] + 90} q-8 20 -2 40`, LW * 0.45, shade(dark, 0.8))}
  </g>;
}
function tshirtTorso(c: BC, col: string, dark: string) {
  const { sh, hip } = c, d = torsoPath(c, 0, 10, 4), cx = sh[0] + 4, my = (sh[1] + hip[1]) / 2;
  return <g>
    <path d={d} fill={col} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
    <path d={`M${cx - 18} ${sh[1] - 2} Q${cx} ${sh[1] + 16} ${cx + 18} ${sh[1] - 2}`} fill="none" stroke={INK} strokeWidth={LW * 0.8} />
    <g transform={`translate(${cx + 6} ${my}) rotate(-30)`}><path d="M0 -22 C10 -12 10 10 6 16 L-6 16 C-10 10 -10 -12 0 -22 Z" fill="#F4F1EA" stroke={INK} strokeWidth={2.2} /><circle cx={0} cy={-4} r={4} fill="#5FB8E8" stroke={INK} strokeWidth={1.6} />
      <path d="M-6 10 L-12 20 L-5 16 Z M6 10 L12 20 L5 16 Z" fill="#E5484D" stroke={INK} strokeWidth={1.6} /><path d="M-3 17 L0 27 L3 17 Z" fill="#F2C14E" /></g>
    {line(`M${hip[0] - c.hipW / 2 + 8} ${hip[1] - 6} q6 -14 2 -30 M${hip[0] + 20} ${hip[1] + 4} q4 -10 12 -16`, LW * 0.45, dark)}
  </g>;
}
function hoodieTorso(c: BC, col: string, dark: string) {
  const { sh, hip } = c, d = torsoPath(c, -4, 26, 10), cx = sh[0] + 4, hy = hip[1] + 26;
  return <g>
    <path d={`M${cx - 40} ${sh[1] - 4} C${cx - 56} ${sh[1] - 40} ${cx + 20} ${sh[1] - 52} ${cx + 40} ${sh[1] - 8}`} fill={dark} stroke={INK} strokeWidth={LW} />
    <path d={d} fill={col} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
    <path d={`M${hip[0] - c.hipW / 2 - 10} ${hy - 16} L${hip[0] + c.hipW / 2 + 10} ${hy - 16} L${hip[0] + c.hipW / 2 + 10} ${hy} L${hip[0] - c.hipW / 2 - 10} ${hy} Z`} fill={dark} stroke={INK} strokeWidth={LW * 0.8} />
    {Array.from({ length: 9 }, (_, i) => line(`M${hip[0] - c.hipW / 2 - 2 + i * (c.hipW + 4) / 8} ${hy - 14} l0 12`, 1.4, shade(dark, 0.75), "r" + i))}
    <path d={`M${cx - 34} ${sh[1] + 2} Q${cx} ${sh[1] + 28} ${cx + 34} ${sh[1] + 2}`} fill={col} stroke={INK} strokeWidth={LW * 0.8} />
    {line(`M${cx - 10} ${sh[1] + 18} l-2 46 M${cx + 10} ${sh[1] + 18} l2 40`, LW * 0.5)}
    <circle cx={cx - 12} cy={sh[1] + 66} r={3} fill="#F4F1EA" stroke={INK} strokeWidth={1.4} /><circle cx={cx + 12} cy={sh[1] + 60} r={3} fill="#F4F1EA" stroke={INK} strokeWidth={1.4} />
    <path d={`M${hip[0] - 40} ${hy - 72} L${hip[0] + 40} ${hy - 72} L${hip[0] + 54} ${hy - 24} L${hip[0] - 54} ${hy - 24} Z`} fill={col} stroke={INK} strokeWidth={LW * 0.8} strokeLinejoin="round" />
    {line(`M${hip[0] - 46} ${hy - 30} l14 -36 M${hip[0] + 46} ${hy - 30} l-14 -36`, LW * 0.5, dark)}
    <g transform={`translate(${cx + 24} ${sh[1] + 96})`}><path d="M6 -12 A13 13 0 1 0 6 12 A10 10 0 1 1 6 -12 Z" fill="#FFF1B8" stroke={INK} strokeWidth={1.8} /><circle cx={16} cy={-8} r={2} fill="#FFF1B8" /></g>
    {line(`M${sh[0] - c.shW / 2 + 10} ${sh[1] + 60} q10 34 0 70`, LW * 0.45, dark)}
  </g>;
}
function sareeTorso(c: BC, blouse: string, saree: string, border: string, shawl = false) {
  const { sh, hip } = c, a = c.shW / 2, b = c.hipW / 2 + 6, cx = sh[0] + 4;
  const d = torsoPath(c, 0, 18, 6);
  const motif = "mt" + Math.round(sh[0]) + Math.round(sh[1]);
  const clip = "sc" + Math.round(sh[0]) + Math.round(sh[1]);
  // pallu = from the back shoulder, diagonally down to the front hip
  const pallu = `M${sh[0] - a - 8} ${sh[1] + 6} C${sh[0] - a + 4} ${sh[1] - 14} ${sh[0] - 6} ${sh[1] - 12} ${sh[0] + 4} ${sh[1] + 4} C${sh[0] + a * 0.7} ${sh[1] + 60} ${hip[0] + b} ${hip[1] - 80} ${hip[0] + b + 10} ${hip[1] - 30}
    L${hip[0] + b + 12} ${hip[1] + 30} L${hip[0] - b - 8} ${hip[1] + 30} C${hip[0] - b - 12} ${hip[1] - 60} ${sh[0] - a - 14} ${sh[1] + 80} ${sh[0] - a - 8} ${sh[1] + 6} Z`;
  return <g>
    <defs><pattern id={motif} width={30} height={30} patternUnits="userSpaceOnUse"><rect width={30} height={30} fill={saree} /><circle cx={8} cy={8} r={2.6} fill={border} opacity={0.8} /><circle cx={23} cy={23} r={2.6} fill={border} opacity={0.8} /></pattern>
      <clipPath id={clip}><path d={d} /></clipPath></defs>
    <path d={d} fill={blouse} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
    <g clipPath={`url(#${clip})`}>
      <path d={`M${hip[0] + b * 0.1} ${hip[1] - 40} Q${hip[0] + b} ${hip[1] - 54} ${hip[0] + b + 20} ${hip[1] - 40} L${hip[0] + b + 20} ${hip[1] + 40} L${hip[0]} ${hip[1] + 40} Z`} fill={c.skin} stroke={INK} strokeWidth={LW * 0.7} />
      {line(`M${sh[0] + a * 0.2} ${sh[1] + 64} Q${sh[0] + a * 0.7} ${sh[1] + 70} ${sh[0] + a + 6} ${sh[1] + 56}`, LW * 0.6, shade(blouse, 0.7))}
    </g>
    <path d={pallu} fill={`url(#${motif})`} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
    <path d={`M${sh[0] + 4} ${sh[1] + 4} C${sh[0] + a * 0.7} ${sh[1] + 60} ${hip[0] + b} ${hip[1] - 80} ${hip[0] + b + 10} ${hip[1] - 30}`} fill="none" stroke={border} strokeWidth={11} />
    {line(`M${sh[0] + 4} ${sh[1] + 4} C${sh[0] + a * 0.7} ${sh[1] + 60} ${hip[0] + b} ${hip[1] - 80} ${hip[0] + b + 10} ${hip[1] - 30}`, LW * 0.55)}
    {line(`M${sh[0] - 4} ${sh[1] + 16} C${sh[0] + a * 0.5} ${sh[1] + 72} ${hip[0] + b * 0.7} ${hip[1] - 62} ${hip[0] + b * 0.8} ${hip[1] - 14}`, 1.5, border)}
    {[0, 1, 2].map((i) => line(`M${sh[0] - a * 0.6 + i * 14} ${sh[1] + 40 + i * 8} q${10 + i * 4} ${40} ${18 + i * 8} ${80 + i * 10}`, LW * 0.42, shade(saree, 0.68), "f" + i))}
    {line(`M${hip[0] - b - 6} ${hip[1] + 22} L${hip[0] + b + 10} ${hip[1] + 22}`, LW * 0.45, shade(saree, 0.68))}
    {shawl && <g>
      <path d={`M${sh[0] - a - 12} ${sh[1] + 8} C${sh[0] - a - 6} ${sh[1] - 20} ${sh[0] + a} ${sh[1] - 22} ${sh[0] + a + 10} ${sh[1] + 10} L${sh[0] + a + 4} ${sh[1] + 120} L${sh[0] + a - 22} ${sh[1] + 114} L${sh[0] + 14} ${sh[1] + 30} L${sh[0] - a + 12} ${sh[1] + 120} L${sh[0] - a - 18} ${sh[1] + 104} Z`} fill="#9B4A5C" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
      {Array.from({ length: 8 }, (_, i) => line(`M${sh[0] - a - 10 + i * 5} ${sh[1] + 26 + i * 11} l6 6 l6 -6`, 1.4, "#7A3346", "k" + i))}
      {Array.from({ length: 7 }, (_, i) => line(`M${sh[0] + a - 16 - i * 3} ${sh[1] + 34 + i * 12} l6 6 l6 -6`, 1.4, "#7A3346", "kk" + i))}
      {[0, 1, 2, 3].map((i) => line(`M${sh[0] - a - 16 + i * 7} ${sh[1] + 106 + i * 2} l-2 16`, 2, "#7A3346", "fr" + i))}
      {[0, 1, 2, 3].map((i) => line(`M${sh[0] + a - 20 + i * 7} ${sh[1] + 118 - i * 1} l1 16`, 2, "#7A3346", "fl" + i))}
    </g>}
    {!shawl && <g>{[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={cx + 10 + i * 3.4} cy={sh[1] + 4 + i * 8} r={2.4} fill="#2A2024" />)}<path d={`M${cx + 30} ${sh[1] + 50} l7 12 l-7 6 l-7 -6 Z`} fill="#E9B949" stroke={INK} strokeWidth={1.5} /></g>}
  </g>;
}

/* ═════════ DRAW A CHARACTER ═════════ */
export type CharProps = { id: string; pose?: Pose; expr?: string | Expr; mouth?: string; t?: number; flip?: boolean; hold?: El; holdB?: El; blink?: boolean; headOnly?: boolean };
export function Character({ id, pose = {}, expr = "neutral", mouth, t = 0, flip = false, hold, holdB, blink, headOnly }: CharProps) {
  const d = CAST[id]; if (!d) return null;
  const e0: Expr = typeof expr === "string" ? EXPR[expr] ?? EXPR.neutral : expr;
  const e: Expr = blink ? { ...e0, eye: "closed" } : e0;
  const wp = pose.walk != null && pose.legs !== "sit" ? pose.walk * Math.PI : null;
  const sq = pose.squash ?? 0, hop = (pose.hop ?? 0) + (wp != null ? 7 * Math.abs(Math.sin(wp)) : 0);
  const lean = (pose.lean ?? 0) + (d.stoop ?? 0);
  const sit = pose.legs === "sit", seatH = pose.seat ?? d.leg * 0.72;
  // skeleton (local, facing right)
  const hipY = (sit ? -seatH : -d.leg + 8) - hop;
  const hip: Pt = [0, hipY];
  const breathe = 2.6 * Math.sin(t * 2.2);
  const rad = (lean * Math.PI) / 180;
  const sh: Pt = [Math.sin(rad) * d.torso, hipY - Math.cos(rad) * d.torso + breathe];
  const neckTop: Pt = [sh[0] + Math.sin(rad) * d.neck * 0.6, sh[1] - d.neck];
  const [hw, hh] = d.head;
  const headC: Pt = [neckTop[0] + Math.sin(rad) * hh * 0.45 + 4, neckTop[1] - hh * 0.36];
  const skin = d.skin;
  const bc: BC = { sh, hip, shW: d.shW, hipW: d.hipW, lean, d, pose, t, skin, torsoTop: sh[1], belly: d.belly ?? 0 };
  // arms
  const ua = d.arm * 0.5, fa = d.arm * 0.5;
  const shoulder = (side: number): Pt => [sh[0] + side * (d.shW / 2 - 14), sh[1] + 16];
  const arm = (side: number, spec: Pose["f"], front: boolean) => {
    const S = shoulder(side);
    const def = { t: [side * 0.12, 0.96] as Pt, g: "relax" };
    const sp = { ...def, ...(spec ?? {}) };
    const T: Pt = [S[0] + sp.t[0] * d.arm, S[1] + sp.t[1] * d.arm];
    const bend = sp.bend ?? (T[1] < S[1] ? -1 : 1) * (front ? 1 : -1);
    const [E, W] = ik(S, T, ua, fa, bend);
    const sl = d.sleeve, slW = d.limb * (sl.w ?? 1) * 1.55;
    const sleeveEnd: Pt = sl.len <= 0.5 ? add(S, mul([E[0] - S[0], E[1] - S[1]], sl.len * 2)) : add(E, mul([W[0] - E[0], W[1] - E[1]], (sl.len - 0.5) * 2));
    const handA = ang(E, W);
    const hp = handParts(sp.g, d.hand, skin, W[0] < E[0] ? !front !== true : false);
    const mirror = W[0] < E[0];
    const hh2 = handParts(sp.g, d.hand, skin, mirror);
    void hp;
    const parts: Part[] = [
      { d: `M${P(S)} L${P(E)} L${P(W)}`, fill: skin, w: d.limb },
      ...hh2.parts.map((p) => ({ ...p, d: transformPath(p.d, W, handA) })),
    ];
    const sleeveD = sl.len <= 0.5 ? `M${P(S)} L${P(sleeveEnd)}` : `M${P(S)} L${P(E)} L${P(sleeveEnd)}`;
    const holdEl = front ? hold : holdB;
    return <g key={front ? "af" : "ab"}>
      <Union parts={parts} />
      <g transform={`translate(${r1(W[0])} ${r1(W[1])}) rotate(${r1(handA)})`}>{hh2.lines}</g>
      <Union parts={[{ d: sleeveD, fill: sl.color, w: slW }]} />
      {sl.cuff && line(`M${P(add(sleeveEnd, rot([0, slW / 2 + 1], ang(S, sl.len <= 0.5 ? E : W))))} L${P(add(sleeveEnd, rot([0, -slW / 2 - 1], ang(S, sl.len <= 0.5 ? E : W))))}`, 7, sl.cuff)}
      {d.wrist && d.wrist({ at: add(W, mul([E[0] - W[0], E[1] - W[1]], 0.12)), ang: handA, front })}
      {holdEl && <g transform={`translate(${r1(W[0])} ${r1(W[1])})`}>{holdEl}</g>}
    </g>;
  };
  // legs
  const legEl = () => {
    const L1 = d.leg * 0.5, L2 = d.leg * 0.5, hx = d.hipW * 0.24;
    const stance = pose.legs ?? "stand";
    const feet: Record<string, [Pt, Pt]> = {
      stand: [[hx + 4, 0], [-hx + 2, 0]], wide: [[hx + 34, 0], [-hx - 30, 0]], walk: [[hx + 60, 0], [-hx - 44, -8]], walk2: [[hx + 20, -14], [-hx - 8, 0]],
      tiptoe: [[hx + 30, -10], [-hx - 20, -18]], cross: [[-hx + 10, 0], [hx - 6, 0]], kneel: [[hx + 30, 0], [-hx - 60, 0]],
      sit: [[d.leg * 0.5 + 10, 0], [d.leg * 0.44, 0]],
    };
    const [ff, fb] = wp != null
      ? [[hx + 8 + 46 * Math.cos(wp), -Math.max(0, 18 * Math.sin(wp))], [-hx - 6 - 46 * Math.cos(wp), -Math.max(0, -18 * Math.sin(wp))]] as [Pt, Pt]
      : feet[stance] ?? feet.stand;
    const out: El[] = [];
    const color = d.lowerColor, dh = d.lower === "dhoti", wLeg = d.limb * (d.lower === "jeans" ? 1.9 : d.lower === "shorts" ? 1.0 : dh ? 2.5 : 1.8);
    const one = (side: number, foot: Pt, front: boolean) => {
      const H: Pt = [hip[0] + side * hx * 0.6, hip[1] + 4];
      let K: Pt, A: Pt;
      if (sit) { K = [H[0] + d.leg * 0.48, H[1] + 4]; A = [K[0] + 4, -10]; }
      else { A = [foot[0], foot[1] - 12]; K = knee(H, A, L1, L2, stance === "stand" || stance === "cross" ? 7 : stance === "wide" ? 14 : 60); }
      const shoe = shoeParts(d, A, front);
      const pants: Part[] = d.lower === "shorts"
        ? [{ d: `M${P(H)} L${P(add(H, mul([K[0] - H[0], K[1] - H[1]], 0.85)))}`, fill: color, w: d.limb * 2.6 }]
        : dh ? [{ d: `M${P(H)} L${P(K)} L${P(add(K, mul([A[0] - K[0], A[1] - K[1]], 0.74)))}`, fill: color, w: wLeg }]
        : [{ d: `M${P(H)} L${P(K)} L${P(A)}`, fill: color, w: wLeg }];
      const skinLeg: Part[] = d.lower === "shorts" || dh ? [{ d: `M${P(H)} L${P(K)} L${P(A)}`, fill: skin, w: d.limb }] : [];
      const g = <g key={"leg" + side}>
        <Union parts={[...skinLeg, ...shoe.parts]} />
        {shoe.lines}
        {d.lower === "shorts" && <g><path d={`M${P(add(A, [-9, -26]))} L${P(add(A, [9, -26]))} L${P(add(A, [9, -2]))} L${P(add(A, [-9, -2]))} Z`} fill="#F6F4F0" stroke={INK} strokeWidth={LW * 0.7} />{line(`M${P(add(A, [-9, -18]))} L${P(add(A, [9, -18]))}`, 3, "#E5484D")}{line(`M${P(add(A, [-9, -11]))} L${P(add(A, [9, -11]))}`, 3, "#5FB8E8")}</g>}
        {d.lower !== "saree" && <Union parts={pants} />}
        {d.lower === "jeans" && <g>{line(`M${P(add(A, [-wLeg / 2 - 2, -14]))} L${P(add(A, [wLeg / 2 + 2, -14]))}`, 9, "#A9C4E6")}{line(`M${P(add(A, [-wLeg / 2 - 2, -14]))} L${P(add(A, [wLeg / 2 + 2, -14]))}`, 1.6)}{line(`M${P(add(H, [6, 30]))} Q${P(add(K, [10, -10]))} ${P(add(K, [4, 10]))}`, 1.6, "#5E86B8")}</g>}
        {d.lower === "pants" && line(`M${P(add(H, [4, 24]))} L${P(add(K, [4, 0]))} L${P(add(A, [4, -20]))}`, 1.6, shade(color, 0.75))}
        {dh && (() => { const E2 = add(K, mul([A[0] - K[0], A[1] - K[1]], 0.74)), a2 = ang(K, A), hw2 = wLeg / 2 + 1;
          return <g>{line(`M${P(add(E2, rot([0, -hw2], a2)))} L${P(add(E2, rot([0, hw2], a2)))}`, 9, d.lowerDetail ?? "#C9A24A")}{line(`M${P(add(E2, rot([-7, -hw2], a2)))} L${P(add(E2, rot([-7, hw2], a2)))}`, 1.4)}
            {line(`M${P(add(H, [10, 20]))} Q${P(add(K, [-6, -30]))} ${P(add(K, [6, 4]))} M${P(add(K, [-8, 10]))} L${P(add(E2, rot([-14, 4], a2)))}`, 1.6, shade(color, 0.72))}</g>; })()}
        {d.lower === "shorts" && front && <g transform={`translate(${r1(K[0])} ${r1(K[1])}) rotate(${r1(ang(K, A) - 90)})`}><rect x={-9} y={-6} width={18} height={12} rx={4} fill="#F2D3A8" stroke={INK} strokeWidth={1.8} /></g>}
      </g>;
      out.push(g);
    };
    one(-1, fb, false); one(1, ff, true);
    if (dh && !sit) {
      const top = hip[1] - 22, bw = d.hipW / 2 + 4, fl = (ff[0] + fb[0]) / 2, ky = hip[1] + d.leg * 0.5, sway = 3 * Math.sin(t * 2.1);
      out.push(<g key="dhoti"><path d={`M${hip[0] - bw} ${top} L${hip[0] + bw} ${top} C${hip[0] + bw + 4} ${hip[1] + 30} ${hip[0] + bw * 0.5} ${ky - 40} ${hip[0] + fl * 0.4 + 26 + sway} ${ky + 10}
          L${hip[0] + fl * 0.4 - 14 + sway} ${ky + 18} C${hip[0] - bw * 0.4} ${ky - 30} ${hip[0] - bw - 6} ${hip[1] + 30} ${hip[0] - bw} ${top} Z`} fill={color} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
        {[0, 1, 2].map((i) => line(`M${hip[0] - 6 + i * 12} ${hip[1] - 4} C${hip[0] + i * 10} ${hip[1] + 60} ${hip[0] + fl * 0.3 + i * 8} ${ky - 50} ${hip[0] + fl * 0.4 - 8 + i * 12 + sway} ${ky + 10}`, 1.7, shade(color, 0.7), "dp" + i))}
        {line(`M${hip[0] + fl * 0.4 - 14 + sway} ${ky + 18} L${hip[0] + fl * 0.4 + 26 + sway} ${ky + 10}`, 8, d.lowerDetail ?? "#C9A24A")}
      </g>);
    }
    if (d.lower === "shorts") {
      out.push(<g key="shorts"><path d={`M${hip[0] - d.hipW / 2 - 2} ${hip[1] - 14} L${hip[0] + d.hipW / 2 + 2} ${hip[1] - 14} L${hip[0] + d.hipW / 2 + 12} ${hip[1] + 56} L${hip[0] + 6} ${hip[1] + 60} L${hip[0] - 2} ${hip[1] + 30} L${hip[0] - 10} ${hip[1] + 60} L${hip[0] - d.hipW / 2 - 12} ${hip[1] + 56} Z`} fill={color} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
        <path d={`M${hip[0] + 14} ${hip[1] + 10} l22 0 l0 22 l-22 0 Z`} fill={shade(color, 1.12)} stroke={INK} strokeWidth={LW * 0.6} />{line(`M${hip[0] + 14} ${hip[1] + 16} l22 0`, 1.6)}</g>);
    }
    if (d.lower === "saree") {
      // pleated saree skirt to the ankles (sits on the lap when sitting)
      const top = hip[1] - 26, bw = d.hipW / 2 + 8;
      if (sit) {
        const kx = hip[0] + d.leg * 0.52;
        out.push(<g key="saree"><path d={`M${hip[0] - bw} ${top} L${hip[0] + bw} ${top} C${kx} ${hip[1] - 20} ${kx + 20} ${hip[1] - 10} ${kx + 26} ${hip[1] + 20} L${kx + 34} -8 L${kx - 50} -8 L${kx - 40} ${hip[1] + 40} L${hip[0] - bw} ${hip[1] + 40} Z`} fill={color} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
          {line(`M${kx + 34} -10 L${kx - 50} -10`, 10, d.lowerDetail)}{line(`M${kx + 34} -16 L${kx - 50} -16`, 1.6)}
          {[0, 1, 2].map((i) => line(`M${kx - 30 + i * 18} ${hip[1] + 30} L${kx - 34 + i * 20} -14`, 1.6, shade(color, 0.7), "p" + i))}</g>);
      } else {
        const sway = 4 * Math.sin(t * 2.4);
        const fl = (ff[0] + fb[0]) / 2;
        out.push(<g key="saree"><path d={`M${hip[0] - bw} ${top} L${hip[0] + bw} ${top} C${hip[0] + bw + 6} ${hip[1] + 60} ${fl + bw + 24 + sway} -60 ${fl + bw + 30 + sway} -12 L${fl - bw - 30 + sway} -12 C${fl - bw - 22} -60 ${hip[0] - bw - 8} ${hip[1] + 60} ${hip[0] - bw} ${top} Z`} fill={color} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
          {line(`M${fl - bw - 29 + sway} -20 L${fl + bw + 29 + sway} -20`, 12, d.lowerDetail)}{line(`M${fl - bw - 28 + sway} -27 L${fl + bw + 28 + sway} -27`, 1.6)}
          {[-1, 0, 1, 2].map((i) => line(`M${hip[0] + 8 + i * 10} ${hip[1] + 4} C${hip[0] + 10 + i * 12} ${hip[1] + 90} ${fl + 6 + i * 14 + sway} -90 ${fl + 4 + i * 16 + sway} -30`, 1.7, shade(color, 0.68), "p" + i))}
          {[[-0.6, 0.3], [0.5, 0.5], [-0.2, 0.7], [0.3, 0.2]].map(([x, y], i) => <circle key={i} cx={hip[0] + x * bw + (fl - hip[0]) * y} cy={hip[1] + (-hip[1] - 40) * y + 20} r={3} fill={d.lowerDetail} opacity={0.8} />)}
        </g>);
      }
    }
    return out;
  };
  const headEl = () => {
    const turn = pose.turn ?? 0;
    const fx = hw * (0.2 + 0.2 * turn);
    const mouthShape = mouth ?? e.mouth;
    const hc: HC = { hw, hh, fx, e, t, skin, mouth: mouthShape };
    const eyeY = (d.eyeY ?? -0.02) * hh, gap = (d.eyeGap ?? 0.3) * hw;
    return <g transform={`translate(${r1(headC[0])} ${r1(headC[1])}) rotate(${r1((pose.tilt ?? 0) + lean * 0.3)})`} style={{ ["--skin" as any]: skin }}>
      {d.drawHeadBack(hc)}
      <path d={d.headShape(hw, hh)} fill={skin} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
      {d.drawFace && d.drawFace(hc)}
      {brows(e, fx, eyeY - hh * 0.27, gap, hw * 1.25, id === "dadi" ? "#B9B6BE" : d.hairColor, d.browThick ?? 1)}
      {eyePair(e, fx, eyeY, gap, hw * 1.25 * (d.eyeScale ?? 1), pose.look ?? undefined)}
      {d.noseDraw(hc)}
      {mouthEl(mouthShape, fx + hw * 0.04, (d.mouthY ?? 0.34) * hh, hw * 1.25)}
      {d.drawHeadFront(hc)}
      {e.sweat && <path d={`M${-hw * 0.7} ${-hh * 0.5} q-10 16 0 24 q10 -8 0 -24 Z`} fill="#BFE6F7" stroke={INK} strokeWidth={LW * 0.6} />}
    </g>;
  };
  const neckEl = <Union parts={[{ d: `M${P([sh[0] + 2, sh[1] + 10])} L${P([headC[0] - 2, headC[1] + hh * 0.3])}`, fill: skin, w: d.limb * 1.25 }]} />;
  const s = 1 + sq * 0.08;
  if (headOnly) return <g transform={`scale(${flip ? -1 : 1} 1) translate(${r1(-headC[0])} ${r1(-headC[1])})`}>{headEl()}</g>;
  return <g transform={`scale(${flip ? -1 : 1} 1)`}>
    <g transform={`scale(${r1((1 / s) * 1000) / 1000} ${r1(s * 1000) / 1000})`}>
      <ellipse cx={0} cy={4} rx={d.shW * 0.75} ry={12} fill="#000" opacity={0.13} />
      {arm(-1, pose.b, false)}
      {legEl()}
      {neckEl}
      {d.torsoDraw(bc)}
      {d.extrasFront && d.extrasFront(bc)}
      {headEl()}
      {arm(1, pose.f, true)}
    </g>
  </g>;
}
/** knee between hip H and ankle A, always bending forward (+x) */
function knee(H: Pt, A: Pt, L1: number, L2: number, maxBend = 1e9): Pt {
  const d = dist(H, A), m: Pt = [(H[0] + A[0]) / 2, (H[1] + A[1]) / 2], L = (L1 + L2) / 2;
  const h = d >= L * 2 ? 0 : Math.sqrt(L * L - (d / 2) * (d / 2));
  const px = (A[1] - H[1]) / d, py = -(A[0] - H[0]) / d;
  const k = Math.min(h * 0.8, maxBend);
  return [m[0] + px * k, m[1] + py * k];
}
const rot = (p: Pt, deg: number): Pt => { const a = (deg * Math.PI) / 180; return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)]; };
/** rotate + move an absolute path (M/L/a/Z only) — used to place hand parts at the wrist */
function transformPath(d: string, at: Pt, deg: number) {
  return d.replace(/([ML])\s*(-?[\d.]+)\s+(-?[\d.]+)/g, (_, c, x, y) => { const p = add(rot([+x, +y], deg), at); return `${c}${r1(p[0])} ${r1(p[1])}`; })
    .replace(/a(-?[\d.]+)\s+(-?[\d.]+)\s+0\s+1\s+0\s+(-?[\d.]+)\s+(-?[\d.]+)/g, (_, rx, ry, x, y) => { const p = rot([+x, +y], deg); return `a${rx} ${ry} ${r1(deg)} 1 0 ${r1(p[0])} ${r1(p[1])}`; });
}
function shoeParts(d: CharDef, A: Pt, front: boolean): { parts: Part[]; lines: El[] } {
  const s = d.shoe, k = d.H / 600;
  const x = A[0], y = 0;
  if (s.kind === "sneaker") return {
    parts: [{ d: `M${x - 16 * k} ${y - 26 * k} C${x - 18 * k} ${y - 10 * k} ${x - 18 * k} ${y} ${x - 10 * k} ${y} L${x + 40 * k} ${y} C${x + 50 * k} ${y} ${x + 50 * k} ${y - 14 * k} ${x + 34 * k} ${y - 18 * k} L${x + 14 * k} ${y - 26 * k} Z`, fill: s.color }],
    lines: [line(`M${x - 16 * k} ${y - 7 * k} L${x + 47 * k} ${y - 7 * k}`, 2, INK, "s1"), <path key="s2" d={`M${x - 14 * k} ${y - 6 * k} L${x + 46 * k} ${y - 6 * k} L${x + 44 * k} ${y - 1} L${x - 12 * k} ${y - 1} Z`} fill={s.sole ?? "#DDD"} />,
      line(`M${x + 6 * k} ${y - 24 * k} l8 4 M${x + 12 * k} ${y - 28 * k} l8 4`, 2, INK, "s3")],
  };
  if (s.kind === "bare") return {
    parts: [{ d: `M${x - 10 * k} ${y - 18 * k} C${x - 14 * k} ${y - 4 * k} ${x - 8 * k} ${y} ${x + 2 * k} ${y} L${x + 30 * k} ${y} C${x + 40 * k} ${y} ${x + 38 * k} ${y - 11 * k} ${x + 28 * k} ${y - 12 * k} L${x + 8 * k} ${y - 20 * k} Z`, fill: d.skin }],
    lines: [line(`M${x + 24 * k} ${y - 2 * k} l0 -5 M${x + 30 * k} ${y - 2 * k} l0 -5`, 1.4, INK, "t1"), line(`M${x - 10 * k} ${y - 17 * k} L${x + 8 * k} ${y - 19 * k}`, 4, s.color, "anklet")],
  };
  if (s.kind === "chappal" || s.kind === "slipper") return {
    parts: [{ d: `M${x - 10 * k} ${y - 16 * k} C${x - 14 * k} ${y - 4 * k} ${x - 10 * k} ${y} ${x} ${y} L${x + 34 * k} ${y} C${x + 42 * k} ${y} ${x + 40 * k} ${y - 12 * k} ${x + 30 * k} ${y - 13 * k} L${x + 8 * k} ${y - 18 * k} Z`, fill: d.skin }],
    lines: [<path key="c1" d={`M${x - 14 * k} ${y - 4 * k} L${x + 44 * k} ${y - 4 * k} L${x + 42 * k} ${y + 2} L${x - 12 * k} ${y + 2} Z`} fill={s.color} stroke={INK} strokeWidth={2.4} />,
      line(s.kind === "slipper" ? `M${x + 4 * k} ${y - 14 * k} Q${x + 18 * k} ${y - 22 * k} ${x + 30 * k} ${y - 10 * k}` : `M${x + 6 * k} ${y - 16 * k} L${x + 20 * k} ${y - 6 * k} L${x + 30 * k} ${y - 14 * k}`, s.kind === "slipper" ? 9 : 5, s.color, "c2"),
      line(`M${x + 26 * k} ${y - 4 * k} l0 -4 M${x + 32 * k} ${y - 4 * k} l0 -4`, 1.4, INK, "c3")],
  };
  return { parts: [{ d: `M${x - 14 * k} ${y - 22 * k} L${x - 14 * k} ${y} L${x + 44 * k} ${y} C${x + 46 * k} ${y - 14 * k} ${x + 30 * k} ${y - 20 * k} ${x + 10 * k} ${y - 22 * k} Z`, fill: s.color }], lines: [] };
}

/* ═════════ SHERU (dog) ═════════ */
export function Dog({ mood = "sit", t = 0, flip = false, blink = false }: { mood?: string; t?: number; flip?: boolean; blink?: boolean }) {
  const c = "#D9A066", d = "#B77E46", w = "#F6EBDC";
  const wag = mood === "guilty" || mood === "sleep" ? 4 * Math.sin(t * 2) : 18 * Math.sin(t * 14);
  const earDown = mood === "guilty" || mood === "puppy" ? 1 : 0;
  const eyeE: Expr = mood === "puppy" ? EXPR.puppy : mood === "happy" ? EXPR.happy : mood === "sleep" ? EXPR.sleep : mood === "guilty" ? { ...EXPR.nervous, sweat: false } : mood === "alert" ? { eye: "wide", brow: [-0.1, -0.1], mouth: "flat", pupil: 0.8 } : EXPR.neutral;
  const e = blink ? { ...eyeE, eye: "closed" } : eyeE;
  return <g transform={`scale(${flip ? -1 : 1} 1)`}>
    <ellipse cx={0} cy={4} rx={110} ry={12} fill="#000" opacity={0.13} />
    <Union parts={[{ d: `M-62 -36 C-110 -40 ${-118 + wag * 0.3} ${-70 - Math.abs(wag) * 0.6} ${-96 + wag} ${-104 - Math.abs(wag) * 0.3}`, fill: c, w: 18 }]} />
    <Union parts={[
      { d: "M-80 -10 C-90 -70 -50 -120 0 -118 C40 -116 56 -80 54 -40 C52 -10 30 0 0 0 L-60 0 C-74 0 -80 -4 -80 -10 Z", fill: c },
      { d: "M-58 -20 C-70 -6 -52 0 -36 0 L-20 0 C-10 0 -14 -16 -30 -22 Z", fill: c },
      { d: "M6 -60 L6 -4 M36 -60 L36 -4", fill: c, w: 22 },
    ]} />
    <path d="M10 -112 C40 -100 44 -60 30 -30 C18 -20 4 -40 6 -70 Z" fill={w} />
    <path d="M-4 -6 C-8 2 22 4 22 -4 Z M28 -6 C24 2 52 4 52 -4 Z" fill={w} stroke={INK} strokeWidth={LW * 0.8} />
    {line("M-2 -4 l0 -6 M6 -4 l0 -6 M30 -4 l0 -6 M38 -4 l0 -6", 1.6)}
    {line("M-50 -60 q20 10 30 0 M-60 -40 q16 8 26 0", 1.6, d)}
    <g transform={`translate(28 -150) rotate(${mood === "alert" ? -8 : mood === "puppy" ? 8 : 3 * Math.sin(t * 1.5)})`} style={{ ["--skin" as any]: c }}>
      <path d={`M-40 -30 C${-70 - earDown * 10} ${-60 + earDown * 50} ${-74 + earDown * 4} ${-10 + earDown * 40} ${-50 + earDown * 6} ${10 + earDown * 30} C-40 0 -34 -18 -40 -30 Z`} fill={d} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
      <path d="M-56 -4 C-56 -60 52 -64 56 -8 C60 30 30 46 0 46 C-34 46 -58 30 -56 -4 Z" fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
      <path d={earDown ? "M30 -34 C70 -30 82 0 64 30 C56 10 44 -8 30 -10 Z" : "M24 -40 C34 -84 60 -96 62 -64 C62 -44 50 -32 34 -24 Z"} fill={d} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
      <path d="M8 12 C10 -10 70 -6 78 18 C82 36 60 48 36 46 C18 46 6 32 8 12 Z" fill={w} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
      <ellipse cx={70} cy={12} rx={11} ry={8} fill={INK} /><ellipse cx={67} cy={9} rx={3} ry={2} fill="#FFFFFF" opacity={0.7} />
      {eyePair(e, 8, -10, 22, 74)}
      {brows(e, 8, -34, 22, 74, d, 0.9)}
      {mood === "happy" ? <g><path d="M40 30 Q56 40 70 28" fill="none" stroke={INK} strokeWidth={LW * 0.9} /><path d="M50 34 C50 60 66 60 66 34 Z" fill={TONGUE} stroke={INK} strokeWidth={LW * 0.8} /></g>
        : line(mood === "guilty" || mood === "puppy" ? "M44 34 q12 -6 24 0" : "M44 30 Q56 38 68 30", LW * 0.9)}
      {[[50, 22], [58, 26], [46, 28]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.8} fill="#8A5A3E" />)}
    </g>
    <path d="M-12 -112 C10 -100 50 -100 66 -114 L68 -100 C50 -86 8 -86 -14 -98 Z" fill="#D94A4A" stroke={INK} strokeWidth={LW * 0.8} strokeLinejoin="round" />
    <circle cx={30} cy={-88} r={9} fill="#F2C14E" stroke={INK} strokeWidth={LW * 0.7} />{line("M26 -88 l8 0", 1.6)}
    {mood === "sleep" && <text x={90} y={-190} fontFamily="Arial Black, sans-serif" fontSize={34} fill="#FFFFFF" stroke={INK} strokeWidth={3} paintOrder="stroke">z z</text>}
  </g>;
}

/** one hand on its own (gesture sheets) */
export function Hand({ g, size = 46, skin = "#D9A274" }: { g: string; size?: number; skin?: string }) {
  const h = handParts(g, size, skin, false);
  return <g><Union parts={[{ d: `M${-size * 0.7} 0 L0 0`, fill: skin, w: size * 0.42 }, ...h.parts]} />{h.lines}</g>;
}
