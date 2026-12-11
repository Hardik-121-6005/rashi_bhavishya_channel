import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Ctx, useLayout } from "./kit";
import { display } from "./theme";

/**
 * ILLUSTRATED CARTOON scenes: flat-vector, cut-out animation, drawn 100% in SVG (no images, no generator).
 *
 *   kind "cartoon"            full-frame story scene: a setting + characters + props + fx + speech bubbles
 *   kind "cartoon_explainer"  a narrator character beside a board whose points pop in line by line
 *
 * Every id (settings, characters, poses, props, fx, outfits, hair, ...) is listed in styles/cartoon.json
 * and every field is documented in strategy/14_cartoon_style.md.
 *
 * Coordinates: the world is 1920 wide with the ground line at y=860. x values in the script are 0..1 of the
 * visible width; vertical formats show a narrower, taller window of the same world (useLayout), so everything
 * stays inside the frame. Frame-deterministic: every motion is a function of the frame, randomness is seeded.
 * Colours are a fixed friendly palette (independent of the video look); fonts come from the theme.
 */

type P = { v: any; ctx: Ctx };
type Pt = [number, number];
type El = React.ReactNode;
const FPS = 30;
let OL = "#2B2238"; // outline ink (softer + thinner in the calm styles; set per render by CartoonSVG)
let OW = 4.5; // character outline width
let SWB = 5; // prop outline base width
let STYLE: "comic" | "devotional" | "silhouette" = "comic";
const calmOn = () => STYLE !== "comic";
const TAU = Math.PI * 2;
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
const backOut = (t: number) => { t = cl(t); const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const n1 = (x: number) => Math.round(x * 10) / 10;
export const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/* ═════════ PALETTE (fixed, works on any look) ═════════ */
export const SKIN: Record<string, string> = { light: "#FBDCC4", fair: "#F3C6A0", wheat: "#E5AD82", tan: "#CC8E60", brown: "#A86E46", deep: "#7A4B2F",
  divine_blue: "#4D86C6", divine_teal: "#2F8AA0" }; // divine_*: Krishna (devotional series)
export const HAIRC: Record<string, string> = { black: "#2A2229", dark: "#3E2C24", brown: "#71472B", auburn: "#93401F", blonde: "#E8BE5E", grey: "#A2A2AC", white: "#F2F0EC" };
export const COL: Record<string, string> = {
  red: "#E5484D", orange: "#F28C38", saffron: "#F5A524", yellow: "#F7C948", gold: "#E9B730", green: "#4DB36B", olive: "#7C8B3A",
  teal: "#22A699", mint: "#7FD6B6", sky: "#7CC4F0", blue: "#3D83DB", navy: "#2D477A", purple: "#8A5CD1", lavender: "#B9A3E8",
  pink: "#F07AA6", magenta: "#C9407A", maroon: "#962F42", brown: "#8A5A3B", tan: "#D6B184", khaki: "#BFA46A", cream: "#F4E7CB",
  white: "#F8F6F1", grey: "#A3ABB6", silver: "#CDD3DB", charcoal: "#3E4250", black: "#2A2730",
};
const hex6 = (c: string) => (c.length === 4 ? "#" + c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c);
const col = (c: any, fb = "#888888"): string => (!c ? fb : String(c)[0] === "#" ? hex6(String(c)) : COL[c] ?? SKIN[c] ?? HAIRC[c] ?? fb);
const skinCol = (c: any) => (SKIN[c] ? SKIN[c] : col(c, SKIN.wheat));
const hairCol = (c: any) => (HAIRC[c] ? HAIRC[c] : col(c, HAIRC.black));
/** k<1 darker, k>1 lighter (towards white) */
export function shade(hex: string, k: number) {
  const n = parseInt(hex6(hex).slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if (k <= 1) { r *= k; g *= k; b *= k; } else { const t = k - 1; r += (255 - r) * t; g += (255 - g) * t; b += (255 - b) * t; }
  return "#" + [r, g, b].map((x) => Math.round(cl(x, 0, 255)).toString(16).padStart(2, "0")).join("");
}

/* ═════════ SVG HELPERS ═════════ */
const pd = (pts: Pt[]) => "M" + pts.map((p) => `${n1(p[0])} ${n1(p[1])}`).join(" L");
/** thick rounded stroke with an ink outline (limbs, straps, poles) */
const Limb = ({ pts, w, c, ow = OW, d }: { pts?: Pt[]; w: number; c: string; ow?: number; d?: string }) => {
  const dd = d ?? pd(pts!);
  return (
    <>
      <path d={dd} fill="none" stroke={OL} strokeWidth={w + ow * 2} strokeLinecap="round" strokeLinejoin="round" />
      <path d={dd} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
};
/** union of circles with ONE outer outline (canopies, clouds, bushes, curly hair) */
const Blob = ({ cs, c, sw, hl }: { cs: number[][]; c: string; sw: number; hl?: string }) => (
  <>
    <g fill={OL} stroke={OL} strokeWidth={sw * 2}>{cs.map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={q[2]} />)}</g>
    <g fill={c} stroke="none">{cs.map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={q[2]} />)}</g>
    {hl && <g fill={hl} stroke="none" opacity={0.55}>{cs.map((q, i) => <circle key={i} cx={q[0] - q[2] * 0.22} cy={q[1] - q[2] * 0.28} r={q[2] * 0.5} />)}</g>}
  </>
);
const lerpP = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
function along(pts: Pt[], fr: number): Pt[] {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let left = seg.reduce((a, b) => a + b, 0) * fr; const out: Pt[] = [pts[0]];
  for (let i = 0; i < seg.length; i++) {
    if (left <= seg[i]) { const k = left / (seg[i] || 1); out.push([lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]); return out; }
    left -= seg[i]; out.push(pts[i + 1]);
  }
  return out;
}
function ik(S: Pt, T: Pt, a: number, b: number, side: number): [Pt, Pt] {
  const dx = T[0] - S[0], dy = T[1] - S[1];
  const d = Math.hypot(dx, dy) || 0.001;
  const dd = cl(d, Math.abs(a - b) + 1, (a + b) * 0.995);
  const ang = Math.atan2(dy, dx);
  const A = Math.acos(cl((a * a + dd * dd - b * b) / (2 * a * dd), -1, 1));
  const e1: Pt = [S[0] + a * Math.cos(ang + A), S[1] + a * Math.sin(ang + A)];
  const e2: Pt = [S[0] + a * Math.cos(ang - A), S[1] + a * Math.sin(ang - A)];
  const H: Pt = [S[0] + (dx / d) * dd, S[1] + (dy / d) * dd];
  return [side * e1[0] >= side * e2[0] ? e1 : e2, H];
}
const star5 = (r: number, ri: number, n = 5) => {
  let d = "";
  for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + (i * Math.PI) / n; const rr = i % 2 ? ri : r; d += `${i ? "L" : "M"}${n1(Math.cos(a) * rr)} ${n1(Math.sin(a) * rr)} `; }
  return d + "Z";
};
const spark4 = (r: number) => `M0 ${-r} Q${r * 0.12} ${-r * 0.12} ${r} 0 Q${r * 0.12} ${r * 0.12} 0 ${r} Q${-r * 0.12} ${r * 0.12} ${-r} 0 Q${-r * 0.12} ${-r * 0.12} 0 ${-r} Z`;
const heartD = (s: number) => `M0 ${s * 0.35} C${-s * 0.1} ${s * 0.25} ${-s} ${-s * 0.05} ${-s * 0.55} ${-s * 0.55} C${-s * 0.3} ${-s * 0.8} 0 ${-s * 0.55} 0 ${-s * 0.35} C0 ${-s * 0.55} ${s * 0.3} ${-s * 0.8} ${s * 0.55} ${-s * 0.55} C${s} ${-s * 0.05} ${s * 0.1} ${s * 0.25} 0 ${s * 0.35} Z`;

/* ═════════ CHARACTERS ═════════ */
type Build = { R: number; torso: number; shW: number; hipW: number; leg: number; up: number; fo: number; arm: number; legW: number; stoop: number };
const BUILDS: Record<string, Build> = {
  adult: { R: 80, torso: 146, shW: 118, hipW: 104, leg: 146, up: 72, fo: 66, arm: 30, legW: 34, stoop: 0 },
  woman: { R: 78, torso: 140, shW: 104, hipW: 100, leg: 146, up: 68, fo: 64, arm: 27, legW: 30, stoop: 0 },
  kid: { R: 74, torso: 98, shW: 90, hipW: 82, leg: 96, up: 52, fo: 48, arm: 25, legW: 28, stoop: 0 },
  elder: { R: 78, torso: 138, shW: 112, hipW: 102, leg: 134, up: 70, fo: 64, arm: 28, legW: 31, stoop: 5 },
  robot: { R: 76, torso: 136, shW: 124, hipW: 104, leg: 128, up: 70, fo: 64, arm: 28, legW: 32, stoop: 0 },
  // elegant proportions (smaller head, longer body) for the devotional / Mahabharat series and its modern parallels
  slim: { R: 62, torso: 168, shW: 104, hipW: 84, leg: 196, up: 84, fo: 78, arm: 22, legW: 24, stoop: 0 },
  slim_woman: { R: 60, torso: 158, shW: 88, hipW: 82, leg: 188, up: 78, fo: 72, arm: 19, legW: 21, stoop: 0 },
  slim_elder: { R: 62, torso: 162, shW: 100, hipW: 86, leg: 184, up: 80, fo: 74, arm: 21, legW: 23, stoop: 4 },
  strong: { R: 64, torso: 178, shW: 136, hipW: 100, leg: 196, up: 86, fo: 80, arm: 30, legW: 30, stoop: 0 },
  teen: { R: 64, torso: 140, shW: 90, hipW: 78, leg: 162, up: 70, fo: 64, arm: 20, legW: 22, stoop: 0 },
};
type Look = {
  build: string; skin: string; hair: string; hairColor: string; outfit: string; top: string; bottom: string; accent: string; accent2: string;
  shoes: string; bottomKind: string; facial: string; acc: string[]; face: string; scale: number; weapon: string;
};
const DEF: Look = { build: "adult", skin: "wheat", hair: "short", hairColor: "black", outfit: "shirt", top: "sky", bottom: "charcoal", accent: "red", accent2: "gold", shoes: "brown", bottomKind: "", facial: "", acc: [], face: "", scale: 1, weapon: "" };
export const PRESETS: Record<string, Partial<Look>> = {
  raju: { skin: "tan", hair: "side_part", outfit: "kurta", top: "saffron", bottom: "cream", facial: "moustache", acc: ["gamcha"], accent: "red", accent2: "gold", shoes: "brown" },
  man: { skin: "wheat", hair: "side_part", outfit: "shirt", top: "sky", bottom: "charcoal", facial: "moustache", shoes: "brown" },
  woman: { build: "woman", skin: "wheat", hair: "bun", outfit: "saree", top: "maroon", bottom: "teal", accent: "gold", acc: ["bindi", "earrings"], shoes: "brown" },
  boy: { build: "kid", skin: "wheat", hair: "spiky", outfit: "tshirt", top: "orange", bottom: "navy", bottomKind: "shorts", accent: "yellow", shoes: "red" },
  girl: { build: "kid", skin: "wheat", hair: "pigtails", outfit: "dress", top: "pink", bottom: "pink", accent: "yellow", shoes: "maroon" },
  school_boy: { build: "kid", skin: "tan", hair: "short", outfit: "school", top: "white", bottom: "navy", bottomKind: "shorts", accent: "red", shoes: "black", acc: ["school_bag"], accent2: "blue" },
  school_girl: { build: "kid", skin: "wheat", hair: "plaits", outfit: "school", top: "white", bottom: "navy", bottomKind: "skirt", accent: "red", shoes: "black" },
  grandpa: { build: "elder", skin: "tan", hair: "bald_sides", hairColor: "white", outfit: "kurta", top: "white", bottom: "white", bottomKind: "dhoti", facial: "curly_moustache", acc: ["glasses", "stick"], shoes: "brown" },
  grandma: { build: "elder", skin: "wheat", hair: "bun", hairColor: "white", outfit: "saree", top: "maroon", bottom: "cream", accent: "maroon", acc: ["glasses", "bindi"], shoes: "brown" },
  teacher: { build: "woman", skin: "fair", hair: "bun", outfit: "saree", top: "purple", bottom: "lavender", accent: "purple", acc: ["glasses", "bindi"], shoes: "brown" },
  villain: { skin: "fair", hair: "slick", outfit: "suit", top: "black", bottom: "black", accent: "purple", facial: "curly_moustache", face: "sly", shoes: "black" },
  superhero: { skin: "tan", hair: "side_part", outfit: "hero", top: "teal", bottom: "teal", accent: "orange", accent2: "gold", acc: ["mask"], shoes: "orange" },
  robot: { build: "robot", skin: "silver", hair: "none", outfit: "robot", top: "silver", bottom: "silver", accent: "sky", shoes: "charcoal" },
  kid_narrator: { build: "kid", skin: "tan", hair: "curly", outfit: "hoodie", top: "teal", bottom: "navy", accent: "yellow", acc: ["glasses"], shoes: "orange" },
  police: { skin: "tan", hair: "short", outfit: "uniform", top: "khaki", bottom: "khaki", facial: "moustache", acc: ["police_cap"], shoes: "black" },
  farmer: { skin: "brown", hair: "short", outfit: "vest", top: "white", bottom: "white", bottomKind: "dhoti", acc: ["pagdi", "gamcha"], accent: "saffron", facial: "moustache", shoes: "brown" },
  king: { skin: "wheat", hair: "side_part", outfit: "sherwani", top: "gold", bottom: "cream", accent: "maroon", acc: ["crown", "cape"], facial: "curly_moustache", shoes: "maroon" },
  queen: { build: "woman", skin: "fair", hair: "long", outfit: "saree", top: "maroon", bottom: "magenta", accent: "gold", acc: ["crown", "bindi", "earrings"], shoes: "gold" },
  sage: { build: "elder", skin: "tan", hair: "topknot", hairColor: "white", outfit: "robe", top: "saffron", bottom: "saffron", facial: "beard_long", shoes: "brown" },
  office_man: { skin: "wheat", hair: "side_part", outfit: "suit", top: "navy", bottom: "navy", accent: "red", shoes: "black" },
  office_woman: { build: "woman", skin: "wheat", hair: "ponytail", outfit: "shirt", top: "lavender", bottom: "charcoal", acc: ["earrings"], shoes: "black" },
  doctor: { skin: "fair", hair: "short", outfit: "coat", top: "white", bottom: "navy", accent: "sky", acc: ["glasses"], shoes: "black" },
  // ── Mahabharat / Bhagavad Gita (devotional series): consistent designs, use the same id in every scene ──
  krishna: { build: "slim", skin: "divine_blue", hair: "regal_long", outfit: "royal", top: "divine_blue", bottom: "#F4C430", bottomKind: "pitambar", accent: "#E9862E", accent2: "gold",
    acc: ["mukut", "peacock_feather", "tilak", "garland", "necklace", "armbands", "earrings"], face: "gentle", shoes: "gold" },
  arjuna: { build: "slim", skin: "wheat", hair: "regal_long", outfit: "armour", top: "#2F7D6B", bottom: "cream", bottomKind: "pitambar", accent: "#B5452F", accent2: "gold",
    acc: ["mukut_warrior", "tilak_line", "quiver", "armbands", "earrings"], weapon: "bow", shoes: "brown" },
  bhima: { build: "strong", skin: "tan", hair: "regal_long", outfit: "armour", top: "#C8662F", bottom: "#E9C27A", bottomKind: "dhoti", accent: "#7A3B22", accent2: "gold",
    acc: ["mukut_warrior", "tilak_line", "armbands"], facial: "moustache", weapon: "mace", shoes: "brown" },
  yudhishthira: { build: "slim", skin: "wheat", hair: "regal_long", outfit: "kurta", top: "cream", bottom: "cream", bottomKind: "pitambar", accent: "#C9A24A", accent2: "gold",
    acc: ["mukut_warrior", "tilak_line", "sash", "necklace", "earrings"], facial: "beard", face: "gentle", shoes: "brown" },
  draupadi: { build: "slim_woman", skin: "wheat", hair: "long", outfit: "saree", top: "#8E1F3A", bottom: "#B3243F", accent: "gold", accent2: "gold",
    acc: ["tiara", "bindi", "earrings", "necklace", "sash"], face: "gentle", shoes: "gold" },
  kunti: { build: "slim_elder", skin: "wheat", hair: "bun", hairColor: "grey", outfit: "saree", top: "#E9E1D0", bottom: "#F3EEE2", accent: "#C9A24A", accent2: "#C9A24A",
    acc: ["pallu_head", "earrings"], face: "compassion", shoes: "brown" },
  bhishma: { build: "slim_elder", skin: "fair", hair: "regal_long", hairColor: "white", outfit: "armour", top: "#E8E6E0", bottom: "#F3F0E8", bottomKind: "pitambar", accent: "#9A8F7A", accent2: "silver",
    acc: ["mukut_warrior", "tilak_line", "armbands"], facial: "beard_long", face: "gentle", shoes: "brown" },
  dronacharya: { build: "slim_elder", skin: "tan", hair: "jata", hairColor: "white", outfit: "robe", top: "#E0A548", bottom: "#E0A548", accent: "#9C4A1E", accent2: "#F2E6C8",
    acc: ["tilak_line", "sacred_thread", "rudraksha"], facial: "beard_long", face: "gentle", weapon: "bow", shoes: "brown" },
  karna: { build: "slim", skin: "tan", hair: "regal_long", outfit: "armour", top: "#8C2E2E", bottom: "#E9C27A", bottomKind: "pitambar", accent: "#5E1F1F", accent2: "gold",
    acc: ["mukut_warrior", "kavach", "kundal", "armbands", "quiver"], weapon: "bow", face: "determined", shoes: "brown" },
  duryodhana: { build: "slim", skin: "wheat", hair: "regal_long", outfit: "armour", top: "#3E2A4F", bottom: "#B88A3E", bottomKind: "pitambar", accent: "#6B1E2E", accent2: "gold",
    acc: ["mukut_warrior", "armbands", "earrings"], facial: "moustache", weapon: "mace", face: "stern", shoes: "maroon" },
  dhritarashtra: { build: "slim_elder", skin: "fair", hair: "regal_long", hairColor: "grey", outfit: "sherwani", top: "#7A2E3A", bottom: "cream", accent: "gold", accent2: "gold",
    acc: ["mukut", "blind", "necklace", "earrings"], facial: "beard", face: "neutral", shoes: "maroon" },
  sanjaya: { build: "slim", skin: "tan", hair: "short", outfit: "kurta", top: "#F1E2BF", bottom: "#F1E2BF", bottomKind: "dhoti", accent: "#B5452F", accent2: "#B5452F",
    acc: ["pagdi", "tilak_line", "sash"], facial: "beard", face: "gentle", shoes: "brown" },
  soldier: { build: "slim", skin: "tan", hair: "short", outfit: "armour", top: "#7A5A3A", bottom: "#C9B48A", bottomKind: "dhoti", accent: "#5A3A28", accent2: "#B08A4A",
    acc: ["helmet", "armbands"], facial: "moustache", weapon: "spear", face: "determined", shoes: "brown" },
  rishi: { build: "slim_elder", skin: "tan", hair: "jata", hairColor: "white", outfit: "robe", top: "saffron", bottom: "saffron", accent: "#B5452F", accent2: "#F2E6C8",
    acc: ["tilak_line", "rudraksha"], facial: "beard_long", face: "gentle", shoes: "brown" },
  // ── modern parallels (same slim proportions so they sit well next to the epic cast) ──
  modern_student: { build: "teen", skin: "wheat", hair: "side_part", outfit: "tshirt", top: "#3E6FB0", bottom: "#2E3A55", accent: "#F2C14E", accent2: "#C8553D", acc: ["school_bag"], shoes: "white" },
  office_worker: { build: "slim", skin: "wheat", hair: "side_part", outfit: "shirt", top: "#9CC3E6", bottom: "#3A4155", accent: "#5A3A28", acc: ["laptop_bag"], shoes: "black" },
  young_woman_modern: { build: "slim_woman", skin: "wheat", hair: "ponytail", outfit: "kurti", top: "#D9577A", bottom: "#2E3A55", accent: "#F2C14E", acc: ["earrings", "bindi"], shoes: "white" },
  founder: { build: "slim", skin: "tan", hair: "slick", outfit: "hoodie", top: "#2E2F3A", bottom: "#3A4155", accent: "#F2C14E", facial: "beard", shoes: "white" },
  parent: { build: "slim_elder", skin: "wheat", hair: "side_part", hairColor: "grey", outfit: "shirt", top: "#C9B79C", bottom: "#4A4F5E", accent: "#5A3A28", acc: ["glasses"], facial: "moustache", face: "compassion", shoes: "brown" },
  custom: {},
};
type Outfit = { sleeve: "long" | "short" | "none"; legs: string; neck: string; hem: number };
const OUTFITS: Record<string, Outfit> = {
  shirt: { sleeve: "long", legs: "pants", neck: "collar", hem: 0 },
  tshirt: { sleeve: "short", legs: "pants", neck: "crew", hem: 0 },
  kurta: { sleeve: "long", legs: "pants", neck: "v", hem: 0.5 },
  sherwani: { sleeve: "long", legs: "pants", neck: "band", hem: 0.62 },
  robe: { sleeve: "long", legs: "pants", neck: "v", hem: 0.86 },
  saree: { sleeve: "short", legs: "saree", neck: "u", hem: -1 },
  dress: { sleeve: "short", legs: "skirt", neck: "round", hem: -1 },
  school: { sleeve: "short", legs: "pants", neck: "collar", hem: 0 },
  hoodie: { sleeve: "long", legs: "pants", neck: "hood", hem: 0 },
  suit: { sleeve: "long", legs: "pants", neck: "suit", hem: 0 },
  coat: { sleeve: "long", legs: "pants", neck: "coat", hem: 0.42 },
  vest: { sleeve: "none", legs: "pants", neck: "u", hem: 0 },
  uniform: { sleeve: "short", legs: "pants", neck: "collar", hem: 0 },
  hero: { sleeve: "long", legs: "pants", neck: "crew", hem: 0 },
  robot: { sleeve: "long", legs: "pants", neck: "none", hem: 0 },
  armour: { sleeve: "none", legs: "dhoti", neck: "v", hem: 0.16 },
  royal: { sleeve: "none", legs: "dhoti", neck: "none", hem: 0 },
  kurti: { sleeve: "long", legs: "pants", neck: "v", hem: 0.42 },
};

/* ── emotions: eyes, brows [inner dy, outer dy, arch], mouth ── */
type Emo = { eye: string; brow: number[]; mouth: string; look?: Pt; browAsym?: boolean };
const EMO: Record<string, Emo> = {
  neutral: { eye: "open", brow: [0, 0, -0.05], mouth: "smile" },
  smile: { eye: "open", brow: [-0.03, -0.02, -0.08], mouth: "smile_big" },
  happy: { eye: "happy", brow: [-0.07, -0.04, -0.08], mouth: "grin" },
  sad: { eye: "sad", brow: [-0.14, 0.06, 0], mouth: "frown", look: [0, 0.05] },
  angry: { eye: "angry", brow: [0.13, -0.07, 0], mouth: "grit" },
  shock: { eye: "wide", brow: [-0.18, -0.16, -0.1], mouth: "o" },
  scared: { eye: "wide", brow: [-0.18, 0.04, 0], mouth: "wobble" },
  think: { eye: "open", brow: [0, 0, -0.04], mouth: "hmm", look: [0.04, -0.07], browAsym: true },
  sly: { eye: "lid", brow: [0.08, -0.06, 0], mouth: "smirk" },
  heroic: { eye: "open", brow: [0.07, -0.03, -0.02], mouth: "confident" },
  serene: { eye: "closed", brow: [-0.03, -0.02, -0.06], mouth: "smile" },
  shrug: { eye: "open", brow: [-0.13, -0.1, -0.06], mouth: "flat" },
  sleep: { eye: "closed", brow: [0, 0.02, -0.03], mouth: "o_small" },
  wink: { eye: "wink", brow: [-0.03, -0.02, -0.08], mouth: "smile_big" },
  // calm / respectful faces (devotional series)
  gentle: { eye: "soft", brow: [-0.03, -0.02, -0.07], mouth: "smile" },
  compassion: { eye: "soft", brow: [-0.09, 0.01, -0.05], mouth: "smile_soft" },
  determined: { eye: "lid", brow: [0.07, -0.04, -0.02], mouth: "firm" },
  despair: { eye: "down", brow: [-0.16, 0.06, 0], mouth: "frown_soft", look: [0, 0.06] },
  stern: { eye: "lid", brow: [0.1, -0.05, 0], mouth: "flat" },
  concern: { eye: "open", brow: [-0.12, 0.02, -0.02], mouth: "flat_small" },
  fear: { eye: "wide", brow: [-0.17, 0.05, 0], mouth: "frown_soft" },
  awe: { eye: "wide", brow: [-0.1, -0.09, -0.08], mouth: "o_small", look: [0.02, -0.08] },
  joy: { eye: "happy", brow: [-0.05, -0.03, -0.08], mouth: "smile_big" },
  eyes_closed: { eye: "closed", brow: [0, 0.01, -0.04], mouth: "flat_small" },
};
/** in the calm styles goofy faces are replaced by dignified ones */
const CALM_EMO: Record<string, string> = { happy: "joy", angry: "stern", shock: "concern", scared: "fear", sly: "stern", wink: "joy", shrug: "concern", sad: "despair", think: "concern" };

/* ── poses: hand targets (x outward, y down, in arm lengths from the shoulder), feet (in leg lengths from the hip) ── */
type PP = {
  f: Pt; b: Pt; lf: Pt; lb: Pt; lean: number; lift: number; tilt: number; emo: string; hf: string; hb: string;
  shrug: number; jit: number; legShift: number; sit: number; ly?: [number, number]; // arm layers (front, back): 0 behind torso, 1 over torso, 2 over face
  kf?: boolean; // both knees bend forward (kneel / sit on the floor)
  busy?: boolean; // hands busy: the default weapon is not held
};
const BASE: PP = { f: [0.16, 0.93], b: [0.16, 0.93], lf: [0.07, 1], lb: [0.07, 1], lean: 0, lift: 0, tilt: 0, emo: "neutral", hf: "open", hb: "open", shrug: 0, jit: 0, legShift: 0, sit: 0 };
export const POSES = ["stand", "walk", "talk", "wave", "point", "think", "shock", "happy", "sad", "angry", "run", "jump", "lift", "sit", "fly", "namaste", "shrug", "cry",
  "bow_drop", "kneel", "sit_despair", "head_in_hands", "blessing", "teach", "hold_bow_ready", "conch_blow", "fold_hands", "look_up", "tremble", "flute"];
/** body geometry shared by poseAt and drawChar (local units, feet at 0, facing right) */
const geom = (b: Build) => {
  const shY = -b.leg - b.torso, shx = b.shW / 2 - 13, shy = shY + 20, armLen = b.up + b.fo, headY = shY - b.R * 0.86;
  return { shY, shx, shy, armLen, headY, mouthY: headY + b.R * 0.5 };
};
/** hand target (in arm lengths from the shoulder, x outward) that reaches the local point (x, y) */
const reach = (b: Build, side: number, x: number, y: number): Pt => { const g = geom(b); return [(side * x - g.shx) / g.armLen, (y - g.shy) / g.armLen]; };
function poseAt(name: string, t: number, sd: number, b: Build): PP {
  const s = Math.sin, c = Math.cos, ph = t * TAU, o = sd % 7;
  const g = geom(b), R = b.R;
  switch (name) {
    case "bow_drop": return { ...BASE, f: [0.2, 0.9], b: [0.06, 0.96], hf: "open", tilt: 9, shrug: -5, lean: 2, emo: "despair" };
    case "kneel": return { ...BASE, ly: [1, 1], f: [-0.34, 0.3], b: [-0.34, 0.3], lf: [0.3, 0.5], lb: [0.45, 0.5], kf: true, lift: -0.5 * b.leg, tilt: 6, emo: "compassion", busy: true };
    case "sit_despair": return { ...BASE, f: [0.46, 0.5], b: [-0.62, 0.55], lf: [0.62, 0.2], lb: [-0.5, 0.2], kf: true, lift: -0.78 * b.leg, lean: 13, tilt: 15, shrug: -6, emo: "despair", busy: true };
    case "head_in_hands": return { ...BASE, ly: [2, 2], f: reach(b, 1, R * 0.62, g.headY + R * 0.25), b: reach(b, -1, R * 0.05, g.headY + R * 0.35), hf: "palm", hb: "palm", tilt: 13, lean: 5, shrug: -3, jit: 0.4, emo: "despair", busy: true };
    case "blessing": return { ...BASE, f: [0.34, -0.3], b: [0.12, 0.9], hf: "palm", tilt: -2, emo: "compassion", busy: true };
    case "teach": return { ...BASE, ly: [0, 1], f: [0.6 + 0.04 * s(ph * 0.25 + o), -0.04 + 0.05 * s(ph * 0.35 + o)], b: [-0.12, 0.42], hf: "palm", tilt: 2 * s(ph * 0.2 + o), emo: "gentle", busy: true };
    case "hold_bow_ready": return { ...BASE, ly: [1, 1], f: [0.98, -0.12], b: reach(b, -1, R * 0.45, g.shy - 0.1 * g.armLen), hf: "fist", hb: "fist", lf: [0.24, 0.98], lb: [0.2, 0.98], lean: -2, emo: "determined" };
    case "conch_blow": return { ...BASE, ly: [2, 2], f: reach(b, 1, R * 1.45, g.mouthY + R * 0.28), b: reach(b, -1, R * 0.62, g.mouthY + R * 0.38), hf: "fist", hb: "fist", tilt: -9, lean: -2, emo: "eyes_closed", busy: true };
    case "flute": {
      const a = (18 * Math.PI) / 180, L = R * 3.0, x0 = R * 0.32, y0 = g.mouthY + R * 0.05;
      return { ...BASE, ly: [2, 2], f: reach(b, 1, x0 + L * 0.8 * c(a), y0 + L * 0.8 * s(a) + R * 0.12), b: reach(b, -1, x0 + L * 0.42 * c(a), y0 + L * 0.42 * s(a) + R * 0.12), hf: "fist", hb: "fist", tilt: 7, emo: "eyes_closed", busy: true };
    }
    case "fold_hands": return { ...BASE, ly: [1, 1], f: [-0.34, 0.3], b: [-0.34, 0.3], emo: "compassion", busy: true };
    case "look_up": return { ...BASE, f: [0.3, 0.72], b: [0.24, 0.76], tilt: -15, emo: "awe" };
    case "tremble": return { ...BASE, ly: [1, 1], f: [-0.18, 0.4], b: [-0.08, 0.46], hf: "fist", hb: "fist", shrug: 5, tilt: 4, jit: 0.7, emo: "fear", busy: true };
    case "talk": return { ...BASE, f: [0.5 + 0.06 * s(ph * 0.7 + o), 0.32 + 0.1 * s(ph * 1.1 + o)], hf: "open", tilt: 2 * s(ph * 0.35 + o) };
    case "wave": return { ...BASE, f: [0.4 + 0.2 * s(ph * 1.6), -0.74], emo: "smile" };
    case "point": return { ...BASE, f: [1, -0.1], hf: "point" };
    case "think": return { ...BASE, ly: [2, 1], f: [-0.36, 0.03], b: [-0.26, 0.62], hf: "fist", hb: "fist", tilt: -6, emo: "think" };
    case "shock": return { ...BASE, f: [0.58, -0.5], b: [0.58, -0.5], emo: "shock", jit: 1.6, lift: 4 };
    case "happy": return { ...BASE, f: [0.42, -0.84], b: [0.42, -0.84], hf: "fist", hb: "fist", lift: 12 * Math.abs(s(ph * 1.1)), emo: "happy" };
    case "sad": return { ...BASE, f: [0.03, 0.97], b: [0.03, 0.97], tilt: 8, lift: -3, emo: "sad", shrug: -4 };
    case "cry": return { ...BASE, ly: [2, 2], f: [-0.04 + 0.03 * s(ph * 3), -0.6], b: [-0.2 + 0.03 * s(ph * 3 + 1), -0.6], hf: "fist", hb: "fist", tilt: 6, emo: "sad", jit: 0.8 };
    case "angry": return { ...BASE, f: [0.32, -0.56 + 0.05 * s(ph * 4)], b: [-0.02, 0.68], hf: "fist", hb: "fist", emo: "angry", jit: 0.7 };
    case "run": {
      const k = ph * 1.7;
      return { ...BASE, f: [0.28 + 0.2 * s(k), 0.5 - 0.22 * c(k)], b: [0.28 - 0.2 * s(k), 0.5 + 0.22 * c(k)], hf: "fist", hb: "fist",
        lf: [0.08 + 0.12 * s(k), 1 - 0.3 * Math.max(0, s(k))], lb: [0.08 - 0.12 * s(k), 1 - 0.3 * Math.max(0, -s(k))], lean: 9, lift: 9 * Math.abs(s(k)), emo: "heroic" };
    }
    case "walk": {
      const k = ph * 1.1;
      return { ...BASE, f: [0.16 + 0.08 * s(k), 0.92], b: [0.16 - 0.08 * s(k), 0.92], lf: [0.07 + 0.06 * s(k), 1 - 0.14 * Math.max(0, s(k))],
        lb: [0.07 - 0.06 * s(k), 1 - 0.14 * Math.max(0, -s(k))], lean: 2, lift: 4 * Math.abs(s(k)) };
    }
    case "jump": {
      const k = Math.abs(s(ph * 0.6));
      return { ...BASE, f: [0.42, -0.86], b: [0.42, -0.86], hf: "fist", hb: "fist", lf: [0.14, 1 - 0.36 * k], lb: [0.14, 1 - 0.36 * k], lift: 110 * k, emo: "happy" };
    }
    case "lift": return { ...BASE, f: [0.05, -1.02], b: [-0.02, 0.68], hf: "point_up", hb: "fist", emo: "heroic" };
    case "sit": return { ...BASE, f: [0.24, 0.66], b: [0.24, 0.66], lf: [0.34, 0.56], lb: [0.34, 0.56], lift: -0.44 * b.leg, sit: 1 };
    case "fly": return { ...BASE, f: [0.24, -0.98], b: [0.06, 0.92], hf: "fist", lf: [0.03, 0.99], lb: [-0.03, 0.93], legShift: -0.22, lean: 16, lift: 150 + 14 * s(ph * 0.5), emo: "heroic" };
    case "namaste": return { ...BASE, ly: [1, 1], f: [-0.34, 0.3], b: [-0.34, 0.3], emo: "serene" };
    case "shrug": return { ...BASE, f: [0.62, 0.42], b: [0.62, 0.42], emo: "shrug", shrug: 9 };
    default: return { ...BASE, f: [0.2 + 0.015 * s(ph * 0.3 + o), 0.93], b: [0.2 + 0.015 * s(ph * 0.3 + o + 2), 0.93] };
  }
}
const mixP = (a: PP, b: PP, k: number): PP => {
  const m = (x: number, y: number) => lerp(x, y, k);
  const mp = (x: Pt, y: Pt): Pt => [m(x[0], y[0]), m(x[1], y[1])];
  return { ...(k < 0.5 ? a : b), f: mp(a.f, b.f), b: mp(a.b, b.b), lf: mp(a.lf, b.lf), lb: mp(a.lb, b.lb), lean: m(a.lean, b.lean), lift: m(a.lift, b.lift),
    tilt: m(a.tilt, b.tilt), shrug: m(a.shrug, b.shrug), jit: m(a.jit, b.jit), legShift: m(a.legShift, b.legShift), sit: m(a.sit, b.sit) };
};

/** per-frame state of one character (computed by the scene, drawn by drawChar) */
type CS = {
  look: Look; x: number; y: number; s: number; face: number; p: PP; emo: string; talk: number; blink: boolean; t: number; f: number; seed: number;
  alpha: number; pop: number; shadow: boolean; pose: string; hold: { id: string; scale: number; c?: string; text?: string } | null; moving: number; seat: boolean; wind: number;
  pk: number; trem: number; dropped: string; // seconds since the current pose began · tremble amplitude · weapon lying on the ground (after bow_drop)
};
/** poses that place the hands themselves (a held prop's own arm position is ignored) */
const OWN_ARMS = new Set(["lift", "fly", "wave", "point", "happy", "jump", "shock", "think", "cry", "namaste", "bow_drop", "hold_bow_ready", "kneel", "sit_despair", "head_in_hands", "blessing", "teach", "conch_blow", "fold_hands", "flute"]);
const charHeight = (L: Look) => { const b = BUILDS[L.build] ?? BUILDS.adult; return b.leg + b.torso + b.R * 1.9; };

function torsoD(a: number, top: number, w: number, waistY: number, h: number, hemY: number) {
  const r = 26;
  return `M${-a + r} ${top} L${a - r} ${top} Q${a + 1} ${top} ${a + 1} ${top + r} L${w} ${waistY} L${h} ${hemY - 8} Q${h} ${hemY} ${h - 10} ${hemY + 1} Q0 ${hemY + 5} ${-h + 10} ${hemY + 1} Q${-h} ${hemY} ${-h} ${hemY - 8} L${-w} ${waistY} L${-a - 1} ${top + r} Q${-a - 1} ${top} ${-a + r} ${top} Z`;
}

/* ── head (unit coordinates: head radius = 1, centre = 0,0, facing right) ── */
const HAIR_FRONT: Record<string, string> = {
  short: "M-1.04 0.02 C-1.1 -0.76 -0.64 -1.13 0 -1.13 C0.64 -1.13 1.1 -0.76 1.04 0.02 C0.99 -0.27 0.92 -0.42 0.8 -0.5 Q0.62 -0.38 0.45 -0.53 Q0.25 -0.4 0.05 -0.56 Q-0.18 -0.42 -0.38 -0.56 Q-0.6 -0.42 -0.8 -0.5 C-0.9 -0.42 -0.98 -0.27 -1.04 0.02 Z",
  side_part: "M-1.05 0.04 C-1.15 -0.8 -0.62 -1.2 0.05 -1.19 C0.76 -1.17 1.15 -0.78 1.05 0.04 C1.0 -0.3 0.93 -0.46 0.82 -0.54 C0.5 -0.5 0.12 -0.58 -0.28 -0.86 C-0.44 -0.6 -0.7 -0.5 -0.86 -0.46 C-0.95 -0.36 -1.0 -0.2 -1.05 0.04 Z",
  spiky: "M-1.04 0.02 C-1.12 -0.7 -0.82 -1.04 -0.56 -1.12 L-0.62 -1.34 L-0.27 -1.16 L-0.06 -1.4 L0.2 -1.16 L0.5 -1.34 L0.56 -1.1 C0.86 -1.0 1.12 -0.7 1.04 0.02 L0.9 -0.4 L0.72 -0.32 L0.62 -0.55 L0.38 -0.4 L0.24 -0.63 L0.02 -0.42 L-0.17 -0.63 L-0.35 -0.4 L-0.55 -0.56 L-0.68 -0.33 L-0.9 -0.42 Z",
  slick: "M-1.05 0.04 C-1.13 -0.8 -0.6 -1.17 0 -1.17 C0.6 -1.17 1.13 -0.8 1.05 0.04 C1.0 -0.35 0.86 -0.56 0.56 -0.63 Q0.2 -0.63 0 -0.34 Q-0.2 -0.63 -0.56 -0.63 C-0.86 -0.56 -1.0 -0.35 -1.05 0.04 Z",
  center: "M-1.06 0.3 C-1.16 -0.76 -0.6 -1.17 0 -1.15 C0.6 -1.17 1.16 -0.76 1.06 0.3 C0.99 -0.18 0.78 -0.52 0.4 -0.62 Q0.12 -0.67 0 -0.86 Q-0.12 -0.67 -0.4 -0.62 C-0.78 -0.52 -0.99 -0.18 -1.06 0.3 Z",
  bald_sides: "M-1.05 0.2 C-1.13 -0.18 -1.05 -0.45 -0.86 -0.56 C-0.9 -0.32 -0.86 -0.1 -0.8 0.2 Z M1.05 0.2 C1.13 -0.18 1.05 -0.45 0.86 -0.56 C0.9 -0.32 0.86 -0.1 0.8 0.2 Z",
};
const HAIR_STYLES = ["short", "side_part", "spiky", "curly", "slick", "bald", "bald_sides", "long", "bun", "plaits", "pigtails", "ponytail", "topknot", "none", "regal_long", "jata"];
const GOLD = "#E9B949", GOLD_D = "#C9922E", GOLD_L = "#F8DC8A";

function drawHead(L: Look, R: number, emo: Emo, talk: number, blink: boolean, t: number, sd: number): { back: El; front: El } {
  const sw = (OW * 1.1) / R;
  const skin = skinCol(L.skin), hc = hairCol(L.hairColor), hair = L.hair;
  const acc = new Set(L.acc);
  const fx = 0.11; // face turned slightly to the right (facing direction)
  const calm = calmOn();
  const g = (children: El, key: string) => (
    <g key={key} transform={`scale(${R})`} stroke={OL} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round">{children}</g>
  );
  const light = hc === HAIRC.white || hc === HAIRC.grey || hc === HAIRC.blonde;
  const browC = hair === "none" ? OL : light ? shade(hc, 0.72) : shade(hc, 0.85);

  // ── robot head
  if (L.build === "robot") {
    const eyeOn = !blink;
    const ac = col(L.accent, COL.sky);
    const back = null;
    const front = g(<>
      <line x1={0} y1={-0.9} x2={0} y2={-1.3} strokeWidth={sw * 1.4} />
      <circle cx={0} cy={-1.36} r={0.11} fill={Math.floor(t * 2) % 2 ? "#FF6B6B" : "#FFC2C2"} />
      <circle cx={-1.0} cy={0.02} r={0.17} fill={COL.grey} /><circle cx={1.0} cy={0.02} r={0.17} fill={COL.grey} />
      <rect x={-0.96} y={-0.92} width={1.92} height={1.82} rx={0.4} fill={skin} />
      <rect x={-0.74} y={-0.58} width={1.48} height={1.04} rx={0.26} fill="#1E2B4A" />
      {eyeOn ? <><ellipse cx={fx * 0.5 - 0.3} cy={-0.14} rx={0.13} ry={0.17} fill={ac} stroke="none" /><ellipse cx={fx * 0.5 + 0.3} cy={-0.14} rx={0.13} ry={0.17} fill={ac} stroke="none" /></>
        : <path d={`M${fx * 0.5 - 0.43} -0.12 h0.26 M${fx * 0.5 + 0.17} -0.12 h0.26`} stroke={ac} strokeWidth={0.07} />}
      {talk > 0.12 ? <path d={`M-0.32 0.2 L-0.2 ${0.2 - 0.12 * talk} L-0.08 ${0.2 + 0.12 * talk} L0.04 ${0.2 - 0.12 * talk} L0.16 ${0.2 + 0.1 * talk} L0.3 0.2`} fill="none" stroke={ac} strokeWidth={0.06} />
        : <path d="M-0.22 0.18 Q0.04 0.3 0.28 0.18" fill="none" stroke={ac} strokeWidth={0.06} />}
    </>, "rf");
    return { back, front };
  }

  // ── back layer (behind the body)
  const backEls: El[] = [];
  if (hair === "long") backEls.push(<path key="lb" d="M-1.07 -0.3 C-1.22 -1.25 1.22 -1.25 1.07 -0.3 C1.16 0.5 1.22 1.15 1.12 1.72 Q0 1.88 -1.12 1.72 C-1.22 1.15 -1.16 0.5 -1.07 -0.3 Z" fill={hc} />);
  if (hair === "bun") backEls.push(<circle key="bn" cx={-0.1} cy={-1.02} r={0.4} fill={hc} />);
  if (hair === "topknot") backEls.push(<circle key="tk" cx={0} cy={-1.0} r={0.27} fill={hc} />);
  if (hair === "ponytail") {
    const sw2 = 5 * Math.sin(t * 2.4 + sd);
    backEls.push(<path key="pt" transform={`rotate(${sw2} -0.6 -0.6)`} d="M-0.5 -0.9 C-1.25 -0.95 -1.6 -0.2 -1.4 0.55 C-1.3 0.95 -1.05 1.15 -0.88 1.2 C-1.06 0.72 -1.02 0.1 -0.62 -0.36 Z" fill={hc} />);
  }
  if (hair === "regal_long") backEls.push(<path key="rl" d="M-1.08 -0.3 C-1.22 -1.28 1.22 -1.28 1.08 -0.3 C1.16 0.3 1.2 0.78 1.1 1.12 Q0.96 1.32 0.8 1.12 Q0.66 1.34 0.5 1.1 L-0.5 1.1 Q-0.66 1.34 -0.8 1.12 Q-0.96 1.32 -1.1 1.12 C-1.2 0.78 -1.16 0.3 -1.08 -0.3 Z" fill={hc} />);
  if (hair === "jata") backEls.push(<g key="jt"><path d="M-1.08 -0.3 C-1.2 -1.2 1.2 -1.2 1.08 -0.3 C1.14 0.3 1.16 0.8 1.04 1.1 L-1.04 1.1 C-1.16 0.8 -1.14 0.3 -1.08 -0.3 Z" fill={hc} />
    <ellipse cx={-0.05} cy={-1.22} rx={0.42} ry={0.46} fill={hc} /><path d="M-0.4 -1.18 Q-0.05 -1.42 0.32 -1.2 M-0.36 -1.0 Q-0.05 -1.2 0.3 -1.0" fill="none" stroke={shade(hc, 0.8)} strokeWidth={0.05} /></g>);
  if (acc.has("pallu_head")) backEls.push(<path key="plh" d="M-1.2 -0.2 C-1.32 -1.42 1.32 -1.42 1.2 -0.2 C1.26 0.5 1.34 1.1 1.3 1.7 L-1.3 1.7 C-1.34 1.1 -1.26 0.5 -1.2 -0.2 Z" fill={col(L.bottom, COL.cream)} />);
  if (acc.has("pagdi")) backEls.push(<path key="pgt" d={`M-0.7 -0.9 C-1.2 -0.7 -1.35 0.1 -1.25 0.7 L-1.05 0.68 C-1.1 0.1 -0.95 -0.4 -0.6 -0.7 Z`} fill={col(L.accent, COL.saffron)} />);

  // ── face pieces
  const e = emo;
  const ey = 0.04, exs = [fx - 0.36, fx + 0.36];
  const look = e.look ?? [0, 0];
  const eyes: El[] = exs.map((ex, i) => {
    const inner = Math.sign(fx - ex) || 1;
    const k = `e${i}`;
    const closedArc = <path key={k} d={`M${ex - 0.15} ${ey} Q${ex} ${ey + 0.12} ${ex + 0.15} ${ey}`} fill="none" strokeWidth={sw * 1.25} />;
    if (blink || e.eye === "closed" || acc.has("blind") || (e.eye === "wink" && i === 1)) return calm ? <path key={k} d={`M${ex - 0.15} ${ey + 0.02} Q${ex} ${ey + 0.1} ${ex + 0.15} ${ey + 0.02}`} fill="none" strokeWidth={sw * 1.5} /> : closedArc;
    if (calm && e.eye !== "happy") {
      // almond eyes: top lid height + inner-corner slant per expression (no cartoon googly eyes)
      const top = e.eye === "wide" ? 0.17 : e.eye === "down" ? 0.05 : e.eye === "soft" ? 0.09 : e.eye === "lid" ? 0.08 : e.eye === "sad" ? 0.07 : 0.12;
      const slant = e.eye === "lid" || e.eye === "angry" ? 0.05 : e.eye === "sad" || e.eye === "down" ? -0.04 : 0;
      const xi = ex + inner * 0.16, xo = ex - inner * 0.16, bot = 0.085;
      const yi = ey + slant * 0.5, iy = ey + (e.eye === "down" ? 0.035 : 0.005) + look[1] * 0.4, ixx = ex + 0.03 + look[0] * 0.6;
      const ir = Math.min(0.085, (top + bot) * 0.48);
      return <g key={k}>
        <path d={`M${xo} ${ey} Q${ex} ${ey - top * 2 + slant} ${xi} ${yi} Q${ex} ${ey + bot * 2} ${xo} ${ey} Z`} fill="#FFFFFF" stroke="none" />
        <circle cx={ixx} cy={iy} r={ir} fill="#2A1E26" stroke="none" />
        <circle cx={ixx + ir * 0.35} cy={iy - ir * 0.4} r={ir * 0.32} fill="#FFFFFF" stroke="none" />
        <path d={`M${xo - inner * 0.02} ${ey + 0.01} Q${ex} ${ey - top * 2 + slant} ${xi} ${yi}`} fill="none" strokeWidth={sw * 1.7} />
      </g>;
    }
    if (e.eye === "happy") return <path key={k} d={`M${ex - 0.15} ${ey + 0.05} Q${ex} ${ey - 0.15} ${ex + 0.15} ${ey + 0.05}`} fill="none" strokeWidth={sw * 1.3} />;
    const wide = e.eye === "wide";
    const rx = wide ? 0.2 : 0.17, ry = wide ? 0.25 : 0.21, ir = wide ? 0.075 : 0.115;
    const ix = ex + 0.045 + look[0], iy = ey + 0.025 + look[1];
    let lid: El = null;
    if (e.eye === "angry" || e.eye === "sad" || e.eye === "lid") {
      const yi = e.eye === "angry" ? -0.03 : e.eye === "sad" ? -0.2 : -0.04, yo = e.eye === "angry" ? -0.19 : e.eye === "sad" ? -0.05 : -0.04;
      const xi = ex + inner * 0.24, xo = ex - inner * 0.24;
      lid = <>
        <path d={`M${xi} ${ey + yi} L${xo} ${ey + yo} L${xo} ${ey - 0.32} L${xi} ${ey - 0.32} Z`} fill={skin} stroke="none" />
        <path d={`M${ex + inner * 0.19} ${ey + yi * 0.85} L${ex - inner * 0.19} ${ey + yo * 0.85}`} fill="none" strokeWidth={sw * 1.1} />
      </>;
    }
    return <g key={k}>
      <ellipse cx={ex} cy={ey} rx={rx} ry={ry} fill="#FFFFFF" strokeWidth={sw * 0.85} />
      <circle cx={ix} cy={iy} r={ir} fill={OL} stroke="none" />
      <circle cx={ix + ir * 0.38} cy={iy - ir * 0.45} r={ir * 0.36} fill="#FFFFFF" stroke="none" />
      {lid}
    </g>;
  });
  const by = ey - 0.37;
  const brows: El[] = exs.map((ex, i) => {
    const inner = Math.sign(fx - ex) || 1;
    let [di, dout, arch] = e.brow;
    if (e.browAsym && i === 1) { di -= 0.12; dout -= 0.12; arch -= 0.06; }
    const xi = ex + inner * 0.15, xo = ex - inner * 0.17;
    return <path key={`b${i}`} d={`M${xi} ${by + di} Q${ex} ${by + Math.min(di, dout) + arch} ${xo} ${by + dout}`} fill="none" stroke={browC} strokeWidth={calm ? 0.06 : 0.085} />;
  });
  const hasMo = L.facial === "moustache" || L.facial === "curly_moustache" || L.facial === "beard" || L.facial === "beard_long";
  const mx = fx * 0.9, my = hasMo ? 0.57 : 0.5;
  const dark = "#6E2433", tongue = "#F07C8C";
  let mouth: El;
  if (talk > 0.12 && calm) {
    const ry = 0.03 + 0.075 * talk, rx = 0.1 + 0.02 * talk;
    mouth = <ellipse cx={mx} cy={my + ry * 0.4} rx={rx} ry={ry} fill="#8A3A42" strokeWidth={sw * 0.8} />;
  } else if (talk > 0.12) {
    const ry = 0.045 + 0.13 * talk, rx = 0.14 + 0.03 * talk;
    mouth = <g><ellipse cx={mx} cy={my + ry * 0.4} rx={rx} ry={ry} fill={dark} />{ry > 0.09 && <ellipse cx={mx} cy={my + ry * 0.4 + ry * 0.5} rx={rx * 0.55} ry={ry * 0.35} fill={tongue} stroke="none" />}</g>;
  } else {
    switch (e.mouth) {
      case "smile_big": mouth = <path d={`M${mx - 0.22} ${my - 0.03} Q${mx} ${my + 0.19} ${mx + 0.22} ${my - 0.03}`} fill="none" strokeWidth={sw * 1.2} />; break;
      case "grin": mouth = <g><path d={`M${mx - 0.25} ${my - 0.05} Q${mx} ${my + 0.36} ${mx + 0.25} ${my - 0.05} Z`} fill={dark} /><ellipse cx={mx} cy={my + 0.1} rx={0.1} ry={0.045} fill={tongue} stroke="none" /><path d={`M${mx - 0.19} ${my - 0.02} Q${mx} ${my + 0.03} ${mx + 0.19} ${my - 0.02}`} fill="none" stroke="#FFFFFF" strokeWidth={0.05} /></g>; break;
      case "frown": mouth = <path d={`M${mx - 0.15} ${my + 0.07} Q${mx} ${my - 0.06} ${mx + 0.15} ${my + 0.07}`} fill="none" strokeWidth={sw * 1.2} />; break;
      case "grit": mouth = <g><rect x={mx - 0.2} y={my - 0.06} width={0.4} height={0.15} rx={0.06} fill="#FFFFFF" /><line x1={mx - 0.2} y1={my + 0.015} x2={mx + 0.2} y2={my + 0.015} strokeWidth={sw * 0.7} /></g>; break;
      case "o": mouth = <ellipse cx={mx} cy={my + 0.03} rx={0.09} ry={0.13} fill={dark} />; break;
      case "o_small": mouth = <ellipse cx={mx} cy={my + 0.02} rx={0.05} ry={0.06} fill={dark} />; break;
      case "hmm": mouth = <path d={`M${mx - 0.1} ${my + 0.04} L${mx + 0.12} ${my - 0.01}`} fill="none" strokeWidth={sw * 1.2} />; break;
      case "smirk": mouth = <path d={`M${mx - 0.15} ${my + 0.02} Q${mx + 0.02} ${my + 0.08} ${mx + 0.18} ${my - 0.07}`} fill="none" strokeWidth={sw * 1.2} />; break;
      case "confident": mouth = <path d={`M${mx - 0.2} ${my - 0.02} Q${mx + 0.02} ${my + 0.17} ${mx + 0.21} ${my - 0.06}`} fill="none" strokeWidth={sw * 1.25} />; break;
      case "flat": mouth = <path d={`M${mx - 0.13} ${my + 0.03} L${mx + 0.13} ${my + 0.03}`} fill="none" strokeWidth={sw * 1.2} />; break;
      case "smile_soft": mouth = <path d={`M${mx - 0.13} ${my + 0.01} Q${mx} ${my + 0.09} ${mx + 0.13} ${my + 0.01}`} fill="none" strokeWidth={sw * 1.1} />; break;
      case "firm": mouth = <path d={`M${mx - 0.14} ${my + 0.03} Q${mx} ${my + 0.05} ${mx + 0.14} ${my + 0.02}`} fill="none" strokeWidth={sw * 1.2} />; break;
      case "frown_soft": mouth = <path d={`M${mx - 0.12} ${my + 0.06} Q${mx} ${my - 0.01} ${mx + 0.12} ${my + 0.06}`} fill="none" strokeWidth={sw * 1.1} />; break;
      case "flat_small": mouth = <path d={`M${mx - 0.09} ${my + 0.03} L${mx + 0.09} ${my + 0.03}`} fill="none" strokeWidth={sw * 1.1} />; break;
      case "wobble": mouth = <path d={`M${mx - 0.16} ${my + 0.04} q0.04 -0.05 0.08 0 t0.08 0 t0.08 0 t0.08 0`} fill="none" strokeWidth={sw * 1.1} />; break;
      default: mouth = <path d={`M${mx - 0.17} ${my} Q${mx} ${my + 0.13} ${mx + 0.17} ${my}`} fill="none" strokeWidth={sw * 1.2} />;
    }
  }
  // facial hair
  let beard: El = null, mous: El = null;
  if (L.facial === "beard" || L.facial === "beard_long") {
    const lo = L.facial === "beard_long" ? 1.95 : 1.18;
    beard = <path d={`M-0.97 0.08 C-0.98 0.7 -0.5 ${lo - 0.05} ${fx} ${lo} C0.6 ${lo - 0.05} 1.0 0.7 0.97 0.08 C0.82 0.36 0.6 0.47 0.42 0.44 C0.26 0.7 -0.06 0.7 -0.22 0.44 C-0.45 0.47 -0.8 0.36 -0.97 0.08 Z`} fill={hc} />;
  }
  if (L.facial === "moustache" || L.facial === "beard" || L.facial === "beard_long") {
    mous = <path d={`M${fx} 0.38 C${fx - 0.14} 0.3 ${fx - 0.38} 0.32 ${fx - 0.43} 0.5 C${fx - 0.3} 0.46 ${fx - 0.15} 0.48 ${fx} 0.44 C${fx + 0.15} 0.48 ${fx + 0.3} 0.46 ${fx + 0.43} 0.5 C${fx + 0.38} 0.32 ${fx + 0.14} 0.3 ${fx} 0.38 Z`} fill={hc} />;
  }
  if (L.facial === "curly_moustache") {
    const dm = `M${fx} 0.4 C${fx + 0.2} 0.3 ${fx + 0.42} 0.36 ${fx + 0.5} 0.45 C${fx + 0.6} 0.55 ${fx + 0.7} 0.42 ${fx + 0.6} 0.34 M${fx} 0.4 C${fx - 0.2} 0.3 ${fx - 0.42} 0.36 ${fx - 0.5} 0.45 C${fx - 0.6} 0.55 ${fx - 0.7} 0.42 ${fx - 0.6} 0.34`;
    mous = <><path d={dm} fill="none" stroke={OL} strokeWidth={0.2} /><path d={dm} fill="none" stroke={hc} strokeWidth={0.11} /></>;
  }
  // hair (front)
  let hairF: El = null;
  if (hair === "curly") {
    const cs: number[][] = [];
    for (let i = 0; i <= 8; i++) { const a = Math.PI * (1.02 + (i / 8) * 0.96); cs.push([Math.cos(a) * 0.98, Math.sin(a) * 0.92 - 0.08, 0.27]); }
    cs.push([-0.45, -0.62, 0.24], [-0.1, -0.68, 0.25], [0.28, -0.66, 0.24], [0.6, -0.55, 0.22]);
    hairF = <Blob cs={cs} c={hc} sw={sw} />;
  } else if (hair === "long" || hair === "bun" || hair === "plaits" || hair === "pigtails" || hair === "ponytail" || hair === "regal_long" || hair === "jata") {
    hairF = <path d={HAIR_FRONT.center} fill={hc} />;
  } else if (hair === "topknot") {
    hairF = <path d="M-1.02 0.1 C-1.08 -0.5 -0.8 -0.86 -0.4 -1.0 C-0.62 -0.7 -0.78 -0.3 -0.86 0.1 Z M1.02 0.1 C1.08 -0.5 0.8 -0.86 0.4 -1.0 C0.62 -0.7 0.78 -0.3 0.86 0.1 Z" fill={hc} />;
  } else if (HAIR_FRONT[hair]) {
    hairF = <path d={HAIR_FRONT[hair]} fill={hc} />;
  }
  if (hair === "slick") hairF = <>{hairF}<path d="M-0.55 -0.95 Q-0.2 -1.08 0.2 -1.02" fill="none" stroke={shade(hc, 1.5)} strokeWidth={0.06} /></>;
  const braids: El[] = [];
  const braid = (sx: number, key: string, len: number) => {
    const cs: El[] = [];
    for (let i = 0; i < len; i++) cs.push(<ellipse key={i} cx={sx + Math.sin(t * 2 + i * 0.5 + sd) * 0.02 * i} cy={0.42 + i * 0.25} rx={0.17} ry={0.19} fill={hc} />);
    const ey2 = 0.42 + len * 0.25;
    return <g key={key}>{cs}<path d={`M${sx - 0.14} ${ey2 - 0.08} l-0.08 0.16 l0.22 -0.06 l0.22 0.06 l-0.08 -0.16 Z`} fill={col(L.accent, COL.red)} /></g>;
  };
  if (hair === "plaits" || hair === "pigtails") { braids.push(braid(-1.02, "bl", hair === "pigtails" ? 4 : 5)); braids.push(braid(1.02, "br", hair === "pigtails" ? 4 : 5)); }
  // hats & accessories
  const ac1 = col(L.accent, COL.red);
  const hats: El[] = [];
  if (acc.has("cap")) hats.push(<g key="cap"><path d="M-1.07 -0.32 C-1.07 -1.3 1.07 -1.3 1.07 -0.32 Z" fill={ac1} /><path d="M0.2 -0.4 Q0.95 -0.46 1.52 -0.26 Q0.95 -0.16 0.2 -0.26 Z" fill={shade(ac1, 0.8)} /><circle cx={0} cy={-1.04} r={0.08} fill={shade(ac1, 0.8)} /></g>);
  if (acc.has("police_cap")) hats.push(<g key="pc"><path d="M-1.02 -0.52 L-1.16 -1.04 Q0 -1.32 1.16 -1.04 L1.02 -0.52 Z" fill={col(L.top, COL.khaki)} /><path d="M-1.02 -0.52 L1.02 -0.52 L1.0 -0.7 L-1.0 -0.7 Z" fill="#3B3226" /><path d="M-0.75 -0.52 Q0.15 -0.3 0.98 -0.5 Q0.15 -0.42 -0.75 -0.52 Z" fill="#2A2420" /><circle cx={0.05} cy={-0.86} r={0.12} fill={COL.gold} /></g>);
  if (acc.has("pagdi")) {
    const pc = col(L.accent, COL.saffron);
    hats.push(<g key="pg"><path d="M-1.12 -0.2 C-1.28 -1.2 -0.5 -1.48 0 -1.45 C0.5 -1.48 1.28 -1.2 1.12 -0.2 C0.6 -0.5 -0.6 -0.5 -1.12 -0.2 Z" fill={pc} />
      <path d="M-1.05 -0.45 Q0 -0.95 1.06 -0.5 M-0.95 -0.78 Q0.1 -1.22 0.98 -0.86 M-0.6 -1.1 Q0.2 -1.36 0.62 -1.18" fill="none" stroke={shade(pc, 0.72)} strokeWidth={0.06} /></g>);
  }
  const cx0 = fx * 0.4;
  if (acc.has("mukut")) hats.push(<g key="mk" transform={`translate(${cx0} 0)`}>
    <path d="M-0.66 -0.74 Q-0.6 -1.18 -0.4 -1.38 Q-0.16 -1.56 0 -1.74 Q0.16 -1.56 0.4 -1.38 Q0.6 -1.18 0.66 -0.74 Z" fill={GOLD} />
    <path d="M0 -1.74 Q0.16 -1.56 0.4 -1.38 Q0.6 -1.18 0.66 -0.74 L0.3 -0.74 Q0.28 -1.2 0 -1.74 Z" fill={GOLD_D} stroke="none" />
    <path d="M-0.56 -1.08 Q0 -1.2 0.56 -1.08 M-0.36 -1.38 Q0 -1.46 0.36 -1.38" fill="none" stroke={GOLD_D} strokeWidth={0.05} />
    <path d="M-0.9 -0.48 Q0 -0.9 0.9 -0.48 L0.84 -0.72 Q0 -1.04 -0.84 -0.72 Z" fill={GOLD} />
    {[-0.6, -0.3, 0.3, 0.6].map((x) => <circle key={x} cx={x} cy={-0.7 + Math.abs(x) * 0.1} r={0.045} fill="#FFF4D2" stroke="none" />)}
    <path d="M0 -1.0 Q0.1 -0.86 0 -0.74 Q-0.1 -0.86 0 -1.0 Z" fill="#D8263C" strokeWidth={0.03} /><circle cx={0} cy={-1.5} r={0.06} fill="#2F8F7A" stroke="none" />
  </g>);
  if (acc.has("mukut_warrior")) hats.push(<g key="mw" transform={`translate(${cx0} 0)`}>
    <path d="M-0.74 -0.7 L-0.8 -1.12 L-0.5 -0.98 L-0.3 -1.3 L0 -1.5 L0.3 -1.3 L0.5 -0.98 L0.8 -1.12 L0.74 -0.7 Z" fill={GOLD} />
    <path d="M0 -1.5 L0.3 -1.3 L0.5 -0.98 L0.8 -1.12 L0.74 -0.7 L0.3 -0.7 Z" fill={GOLD_D} stroke="none" />
    <path d="M-0.9 -0.48 Q0 -0.88 0.9 -0.48 L0.84 -0.7 Q0 -1.0 -0.84 -0.7 Z" fill={GOLD} />
    <circle cx={0} cy={-0.98} r={0.08} fill="#D8263C" strokeWidth={0.03} />{[-0.5, 0.5].map((x) => <circle key={x} cx={x} cy={-0.66} r={0.05} fill="#2F8F7A" stroke="none" />)}
  </g>);
  if (acc.has("tiara")) hats.push(<g key="ti" transform={`translate(${cx0} 0)`}><path d="M-0.78 -0.62 Q0 -0.98 0.78 -0.62 L0.6 -0.9 L0.3 -0.86 L0 -1.16 L-0.3 -0.86 L-0.6 -0.9 Z" fill={GOLD} /><circle cx={0} cy={-0.88} r={0.065} fill="#D8263C" stroke="none" /></g>);
  if (acc.has("helmet")) hats.push(<g key="hm"><path d="M-1.06 -0.26 C-1.12 -1.3 1.12 -1.3 1.06 -0.26 Q0 -0.5 -1.06 -0.26 Z" fill="#B08A4A" /><path d="M-1.06 -0.26 Q0 -0.5 1.06 -0.26 L1.04 -0.4 Q0 -0.64 -1.04 -0.4 Z" fill="#8A6A36" />
    <path d="M-0.1 -1.02 Q-0.5 -1.5 -0.9 -1.3 Q-0.5 -1.3 -0.1 -0.98 Z" fill="#B5452F" /></g>);
  if (acc.has("peacock_feather")) hats.push(<g key="pf" transform={`translate(${cx0 - 0.18} -1.42) rotate(-24)`}>
    <path d="M0 0.1 Q0.02 -0.4 0 -0.66" fill="none" stroke="#5E7A3A" strokeWidth={0.05} />
    <path d="M0 -0.36 L-0.2 -0.5 M0 -0.46 L0.2 -0.6 M0 -0.24 L-0.18 -0.34 M0 -0.3 L0.17 -0.42" fill="none" stroke="#6FA34A" strokeWidth={0.035} />
    <ellipse cx={0} cy={-0.86} rx={0.22} ry={0.32} fill="#3C9A5F" strokeWidth={0.03} /><ellipse cx={0} cy={-0.83} rx={0.15} ry={0.22} fill={GOLD} stroke="none" />
    <ellipse cx={0} cy={-0.81} rx={0.11} ry={0.16} fill="#1D9AA6" stroke="none" /><ellipse cx={0} cy={-0.79} rx={0.065} ry={0.09} fill="#1E3F8F" stroke="none" /></g>);
  if (acc.has("crown")) hats.push(<g key="cr"><path d="M-0.72 -0.82 L-0.84 -1.42 L-0.44 -1.12 L0 -1.55 L0.44 -1.12 L0.84 -1.42 L0.72 -0.82 Z" fill={COL.gold} /><circle cx={0} cy={-1.0} r={0.1} fill={COL.red} /><circle cx={-0.42} cy={-0.95} r={0.07} fill={COL.teal} /><circle cx={0.42} cy={-0.95} r={0.07} fill={COL.teal} /></g>);
  const glasses = acc.has("glasses") ? (
    <g fill="#FFFFFF" fillOpacity={0.18} strokeWidth={sw * 1.05}>
      <circle cx={exs[0]} cy={ey} r={0.27} /><circle cx={exs[1]} cy={ey} r={0.27} /><path d={`M${exs[0] + 0.27} ${ey - 0.03} Q${fx} ${ey - 0.12} ${exs[1] - 0.27} ${ey - 0.03}`} fill="none" />
    </g>) : null;
  const mask = acc.has("mask") ? <path d={`M-0.98 -0.1 Q${fx} -0.3 0.98 -0.1 L0.98 0.2 Q${fx} 0.3 -0.98 0.2 Z`} fill={ac1} /> : null;

  const front = g(<>
    <circle cx={-0.97} cy={0.13} r={0.2} fill={skin} /><circle cx={0.97} cy={0.13} r={0.2} fill={skin} />
    <ellipse cx={0} cy={0} rx={1} ry={0.96} fill={skin} />
    <ellipse cx={fx - 0.56} cy={0.36} rx={0.15} ry={0.085} fill="#FF7B8A" opacity={calm ? 0.16 : 0.35} stroke="none" />
    <ellipse cx={fx + 0.58} cy={0.36} rx={0.15} ry={0.085} fill="#FF7B8A" opacity={calm ? 0.16 : 0.35} stroke="none" />
    {L.facial !== "beard" && L.facial !== "beard_long" && hair === "bald" ? <path d="M-0.5 -0.7 Q-0.2 -0.86 0.1 -0.82" fill="none" stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={0.07} /> : null}
    {beard}
    <path d={`M${fx + 0.03} 0.22 Q${fx + 0.15} 0.3 ${fx + 0.03} 0.37`} fill="none" stroke={shade(skin, 0.68)} strokeWidth={0.055} />
    {mouth}
    {mous}
    {mask}
    {eyes}
    {brows}
    {glasses}
    {acc.has("bindi") && <circle cx={fx} cy={-0.3} r={0.055} fill="#D8263C" stroke="none" />}
    {acc.has("tilak") && <g stroke="none"><path d={`M${fx - 0.1} -0.62 L${fx - 0.06} -0.3 Q${fx} -0.2 ${fx + 0.06} -0.3 L${fx + 0.1} -0.62 L${fx + 0.05} -0.62 L${fx + 0.025} -0.34 Q${fx} -0.3 ${fx - 0.025} -0.34 L${fx - 0.05} -0.62 Z`} fill="#FFF1C9" /><path d={`M${fx} -0.6 L${fx} -0.36`} stroke="#D8263C" strokeWidth={0.035} /></g>}
    {acc.has("tilak_line") && <path d={`M${fx} -0.58 L${fx} -0.34`} stroke="#D8263C" strokeWidth={0.05} />}
    {hairF}
    {hair === "bald_sides" && <path d="M-0.3 -0.92 Q0 -1.02 0.32 -0.9" fill="none" stroke="#FFFFFF" strokeOpacity={0.4} strokeWidth={0.06} />}
    {hats}
    {acc.has("earrings") && !acc.has("kundal") && <><circle cx={-0.98} cy={0.38} r={0.07} fill={COL.gold} /><circle cx={0.98} cy={0.38} r={0.07} fill={COL.gold} /></>}
    {acc.has("kundal") && <g fill="none"><circle cx={-0.98} cy={0.46} r={0.16} stroke={GOLD} strokeWidth={0.09} /><circle cx={0.98} cy={0.46} r={0.16} stroke={GOLD} strokeWidth={0.09} /><circle cx={0.93} cy={0.36} r={0.035} fill="#FFF4D2" stroke="none" /></g>}
    {acc.has("pallu_head") && <g><path d="M-1.18 0.32 C-1.3 -1.36 1.3 -1.36 1.18 0.32 C1.08 -0.5 0.66 -0.92 0 -0.94 C-0.66 -0.92 -1.08 -0.5 -1.18 0.32 Z" fill={col(L.bottom, COL.cream)} />
      <path d="M-1.1 0.3 C-1.0 -0.5 -0.62 -0.88 0 -0.9 C0.62 -0.88 1.0 -0.5 1.1 0.3" fill="none" stroke={col(L.accent, COL.gold)} strokeWidth={0.07} /></g>}
    {braids}
  </>, "hf");
  return { back: backEls.length ? g(<>{backEls}</>, "hb") : null, front };
}

/* ── body ── */
function drawChar(cs: CS, key: string): El {
  const L = cs.look, b = BUILDS[L.build] ?? BUILDS.adult, R = b.R;
  let p = cs.p;
  const of = OUTFITS[L.outfit] ?? OUTFITS.shirt;
  const skin = skinCol(L.skin), top = col(L.top, COL.sky), bot = col(L.bottom, COL.charcoal), ac = col(L.accent, COL.red), ac2 = col(L.accent2, COL.gold);
  const shoes = col(L.shoes, COL.brown);
  const acc = new Set(L.acc);
  const legs = L.bottomKind || (L.outfit === "school" ? "shorts" : of.legs);
  const leg = b.leg, hipY = -leg, shY = hipY - b.torso, a = b.shW / 2, waistY = hipY - 4;
  const hemY = of.hem < 0 ? hipY + 6 : hipY + 16 + of.hem * leg;
  const hemW = (of.hem > 0 ? b.hipW + 20 + of.hem * 40 : b.hipW + 6) / 2;
  const t = cs.t;
  const calm = calmOn();
  const breathe = (calm ? 1.3 : 2.2) * Math.sin((t * TAU) / (calm ? 4.2 : 3.3) + cs.seed);
  const emo = EMO[cs.emo] ?? EMO.neutral;
  const isHero = L.outfit === "hero";
  const lean = p.lean + b.stoop;

  // limbs
  const hx = b.hipW * 0.26;
  const legPts = (side: number, tg: Pt): Pt[] => {
    const H: Pt = [side * hx, hipY];
    const T: Pt = [side * (hx + tg[0] * leg) + p.legShift * leg, hipY + tg[1] * leg];
    const [K, F] = ik(H, T, leg * 0.5, leg * 0.5, p.kf ? 1 : side);
    return [H, K, F];
  };
  const shx = a - 13, shy = shY + 20 - p.shrug, armLen = b.up + b.fo;
  const armPts = (side: number, tg: Pt): Pt[] => {
    const S: Pt = [side * shx, shy];
    const T: Pt = [side * (shx + tg[0] * armLen), shy + tg[1] * armLen];
    const [E, H] = ik(S, T, b.up, b.fo, side);
    return [S, E, H];
  };
  const harm = cs.hold && PROPS[cs.hold.id]?.arm;
  if (harm && !OWN_ARMS.has(cs.pose)) p = { ...p, f: harm, hf: "fist", ly: undefined };
  const LF = legPts(1, p.lf), LB = legPts(-1, p.lb);
  const AF = armPts(1, p.f), AB = armPts(-1, p.b);
  const legCol = legs === "pants" ? bot : skin;
  const legEl = (pts: Pt[], k: string, side: number) => {
    const F = pts[2];
    const boots = isHero ? <Limb pts={along([pts[2], pts[1], pts[0]], 0.42)} w={b.legW + 3} c={ac} /> : null;
    const socks = L.outfit === "school" ? <Limb pts={along([pts[2], pts[1], pts[0]], 0.2)} w={b.legW} c="#F8F8F8" /> : null;
    const sandal = legs === "dhoti" || legs === "saree" || legs === "pitambar";
    const K = pts[1], dl = Math.hypot(F[0] - K[0], F[1] - K[1]) || 1, cut = b.legW * 0.55;
    const lp: Pt[] = [pts[0], K, [F[0] - ((F[0] - K[0]) / dl) * cut, F[1] - ((F[1] - K[1]) / dl) * cut]];
    return <g key={k}>
      <Limb pts={lp} w={b.legW} c={legCol} />
      {boots}{socks}
      <ellipse cx={F[0] + 9 + side * 2} cy={F[1] - 11} rx={b.legW * (sandal ? 0.78 : 0.9)} ry={b.legW * (sandal ? 0.36 : 0.48)} fill={sandal ? shade(shoes, 1) : isHero ? ac : shoes} stroke={OL} strokeWidth={OW} />
    </g>;
  };
  const handEl = (pts: Pt[], kind: string, k: string) => {
    const [, E, H] = pts; const r = b.arm * 0.64;
    const dx = H[0] - E[0], dy = H[1] - E[1], dl = Math.hypot(dx, dy) || 1;
    const hc = L.outfit === "robot" ? col(L.top, COL.silver) : skin;
    let finger: El = null;
    if (kind === "point") finger = <Limb pts={[H, [H[0] + (dx / dl) * r * 1.45, H[1] + (dy / dl) * r * 1.45]]} w={r * 0.62} c={hc} ow={4} />;
    if (kind === "point_up") finger = <Limb pts={[H, [H[0], H[1] - r * 1.5]]} w={r * 0.62} c={hc} ow={4} />;
    if (kind === "palm") return <g key={k}><ellipse cx={H[0]} cy={H[1] - r * 0.4} rx={r * 0.8} ry={r * 1.2} fill={hc} stroke={OL} strokeWidth={OW} />
      <ellipse cx={H[0] + r * 0.72} cy={H[1] + r * 0.05} rx={r * 0.3} ry={r * 0.5} transform={`rotate(-30 ${n1(H[0] + r * 0.72)} ${n1(H[1] + r * 0.05)})`} fill={hc} stroke={OL} strokeWidth={OW * 0.8} />
      <path d={`M${H[0] - r * 0.3} ${H[1] - r * 1.05} L${H[0] - r * 0.3} ${H[1] - r * 0.55} M${H[0] + r * 0.05} ${H[1] - r * 1.25} L${H[0] + r * 0.05} ${H[1] - r * 0.6} M${H[0] + r * 0.38} ${H[1] - r * 1.08} L${H[0] + r * 0.38} ${H[1] - r * 0.6}`} stroke={shade(hc, 0.78)} strokeWidth={OW * 0.45} /></g>;
    return <g key={k}>{finger}<circle cx={H[0]} cy={H[1]} r={r} fill={hc} stroke={OL} strokeWidth={OW} />
      {kind === "fist" && <path d={`M${H[0] - r * 0.45} ${H[1] - r * 0.1} Q${H[0]} ${H[1] + r * 0.25} ${H[0] + r * 0.45} ${H[1] - r * 0.1}`} fill="none" stroke={OL} strokeWidth={OW * 0.67} />}
    </g>;
  };
  const armEl = (pts: Pt[], kind: string, k: string) => {
    const sl = L.outfit === "robot" ? "long" : of.sleeve;
    const sleeveC = L.outfit === "coat" ? top : L.outfit === "saree" ? top : top;
    return <g key={k}>
      {sl === "long" ? <Limb pts={pts} w={b.arm} c={sleeveC} /> : <Limb pts={pts} w={b.arm} c={skin} />}
      {sl === "short" && <Limb pts={along(pts, 0.3)} w={b.arm + 5} c={sleeveC} />}
      {sl === "none" && acc.has("armbands") && <><Limb pts={[lerpP(pts[0], pts[1], 0.42), lerpP(pts[0], pts[1], 0.56)]} w={b.arm + 3} c={GOLD} ow={OW * 0.6} />
        <Limb pts={[lerpP(pts[1], pts[2], 0.8), lerpP(pts[1], pts[2], 0.9)]} w={b.arm + 2} c={GOLD} ow={OW * 0.6} /></>}
      {handEl(pts, kind, k + "h")}
    </g>;
  };
  const layer = (tg: Pt, i: number) => p.ly?.[i] ?? (tg[0] < -0.1 ? 1 : 0);
  const frontArm = (tg: Pt) => layer(tg, tg === p.f ? 0 : 1) === 1; // crosses the body -> in front of the torso
  const overHead = (tg: Pt) => layer(tg, tg === p.f ? 0 : 1) === 2; // hand at the face (think, cry) -> in front of the head

  // hold prop (in the front hand); bows have their own drawing for "hold_bow_ready" (drawn string + arrow) and "bow_drop" (slips and falls)
  let holdEl: El = null, groundEl: El = null;
  const propDraw = (id: string, sc: number, text?: string, c?: string) => PROPS[id].draw({ sw: SWB / sc, t, f: cs.f, c, text, night: false, wind: cs.wind, seed: cs.seed, e: null });
  const BOW_REST = 74;
  if (cs.dropped && PROPS[cs.dropped]) groundEl = <g transform={`translate(${n1(a * 0.7 + 14)} -6) rotate(${BOW_REST}) scale(${PROPS[cs.dropped].holdScale ?? 1})`}>{propDraw(cs.dropped, PROPS[cs.dropped].holdScale ?? 1)}</g>;
  if (cs.hold && PROPS[cs.hold.id] && cs.pose === "bow_drop") {
    const pr = PROPS[cs.hold.id], H = AF[2], sc = cs.hold.scale, k = ease(cl((cs.pk - 0.45) / 1.1)), hh = (pr.hold ?? pr.h * 0.5) * sc;
    const bx = lerp(H[0], a * 0.7 + 14, k), by = lerp(H[1] + hh, -6, k * k), shake = k === 0 ? 1.6 * Math.sin(cs.f * 1.9) : 0;
    groundEl = <g transform={`translate(${n1(bx + shake)} ${n1(by)}) rotate(${n1(BOW_REST * Math.pow(k, 1.6))}) scale(${sc})`}>{propDraw(cs.hold.id, sc, cs.hold.text, cs.hold.c)}</g>;
  } else if (cs.hold && cs.hold.id === "bow" && cs.pose === "hold_bow_ready") {
    const H = AF[2], HB = AB[2], sc = cs.hold.scale, gx = H[0] - 12 * sc, gy = H[1] + 150 * sc;
    const tt: Pt = [gx - 24 * sc, gy - 286 * sc], tb: Pt = [gx - 24 * sc, gy - 14 * sc], tipX = H[0] + 70 * sc;
    holdEl = <g>
      <g transform={`translate(${n1(gx)} ${n1(gy)}) scale(${sc})`}>{propDraw("bow", sc, "nostring", cs.hold.c)}</g>
      <path d={`M${n1(tt[0])} ${n1(tt[1])} L${n1(HB[0])} ${n1(HB[1])} L${n1(tb[0])} ${n1(tb[1])}`} fill="none" stroke="#F4EBD0" strokeWidth={2.2} />
      <path d={`M${n1(HB[0])} ${n1(HB[1])} L${n1(tipX)} ${n1(H[1] - 2)}`} stroke={OL} strokeWidth={6.5} strokeLinecap="round" /><path d={`M${n1(HB[0])} ${n1(HB[1])} L${n1(tipX)} ${n1(H[1] - 2)}`} stroke="#C8964A" strokeWidth={3} strokeLinecap="round" />
      <path d={`M${n1(tipX + 16)} ${n1(H[1] - 2)} L${n1(tipX - 4)} ${n1(H[1] - 10)} L${n1(tipX - 4)} ${n1(H[1] + 6)} Z`} fill="#C9CED6" stroke={OL} strokeWidth={OW * 0.6} />
      <path d={`M${n1(HB[0] - 6)} ${n1(HB[1] - 1)} l-16 -9 M${n1(HB[0] - 6)} ${n1(HB[1] + 1)} l-16 9`} stroke="#D8433F" strokeWidth={5} strokeLinecap="round" />
    </g>;
  } else if (cs.hold && PROPS[cs.hold.id]) {
    const pr = PROPS[cs.hold.id], H = AF[2], sc = cs.hold.scale;
    const overhead = H[1] < shy - armLen * 0.45;
    const y = overhead ? H[1] - b.arm * 0.64 * 1.4 : H[1] + (pr.hold ?? pr.h * 0.5) * sc;
    holdEl = <g transform={`translate(${n1(H[0])} ${n1(y)}) scale(${sc})`}>{pr.draw({ sw: SWB / sc, t, f: cs.f, c: cs.hold.c, text: cs.hold.text, night: false, wind: cs.wind, seed: cs.seed, e: null })}</g>;
  }

  const heldOver = cs.hold && PROPS[cs.hold.id]?.over ? holdEl : null; // tall held things (umbrella) go in front of the head
  // cape
  let cape: El = null;
  if (isHero || acc.has("cape")) {
    const cc = isHero ? ac : ac;
    const stream = cl(cs.moving + (p.lean > 8 ? 0.6 : 0)), fl = (i: number) => (5 + 9 * stream) * Math.sin(t * (4 + 4 * stream) + i * 1.7);
    const cy = hipY + leg * (0.8 - 0.25 * stream), back = -stream * 90, sw2 = a + 40;
    const d = `M${-a + 8} ${shY + 8} L${a - 8} ${shY + 8} C${a + 22} ${shY + 70} ${sw2 + back * 0.4} ${cy - 70} ${sw2 + back + fl(0)} ${cy + fl(1)} Q${back * 0.8 + sw2 * 0.35} ${cy + 22 + fl(2)} ${back} ${cy + fl(3)} Q${back * 0.8 - sw2 * 0.35} ${cy + 22 + fl(4)} ${-sw2 + back + fl(5)} ${cy + fl(1)} C${-sw2 + back * 0.4} ${cy - 70} ${-a - 22} ${shY + 70} ${-a + 8} ${shY + 8} Z`;
    cape = <g transform={`rotate(${lean} 0 ${hipY})`}><path d={d} fill={cc} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
      <path d={`M${back * 0.5 - 18} ${cy - 20} Q${back * 0.3 - 8} ${shY + 90} -10 ${shY + 30}`} fill="none" stroke={shade(cc, 0.8)} strokeWidth={5} strokeLinecap="round" /></g>;
  }

  // lower garments (skirt / dhoti / shorts / saree)
  let lower: El = null;
  if (legs === "skirt") {
    const sk = L.outfit === "dress" ? top : bot, len = hipY + leg * 0.5;
    lower = <g><path d={`M${-b.hipW / 2} ${waistY - 6} L${b.hipW / 2} ${waistY - 6} L${b.hipW / 2 + 26} ${len} Q0 ${len + 10} ${-b.hipW / 2 - 26} ${len} Z`} fill={sk} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
      <path d={`M-14 ${waistY + 8} L-20 ${len} M14 ${waistY + 8} L20 ${len}`} stroke={shade(sk, 0.82)} strokeWidth={4} /></g>;
  } else if (legs === "shorts") {
    lower = <g><Limb pts={along(LF, 0.36)} w={b.legW + 14} c={bot} /><Limb pts={along(LB, 0.36)} w={b.legW + 14} c={bot} />
      <rect x={-b.hipW / 2} y={waistY - 6} width={b.hipW} height={30} rx={10} fill={bot} stroke={OL} strokeWidth={OW} />
      <rect x={-b.hipW / 2 + 4.5} y={waistY + 10} width={b.hipW - 9} height={22} fill={bot} /></g>;
  } else if (legs === "dhoti") {
    const dc = bot;
    lower = <g><Limb pts={along(LF, 0.72)} w={b.legW + 26} c={dc} /><Limb pts={along(LB, 0.72)} w={b.legW + 26} c={dc} />
      <rect x={-b.hipW / 2 - 4} y={waistY - 6} width={b.hipW + 8} height={46} rx={14} fill={dc} stroke={OL} strokeWidth={OW} />
      <rect x={-b.hipW / 2 + 1} y={waistY + 20} width={b.hipW - 2} height={28} fill={dc} />
      <path d={`M-12 ${waistY + 4} Q-4 ${hipY + leg * 0.4} -16 ${hipY + leg * 0.66} L8 ${hipY + leg * 0.68} Q12 ${hipY + leg * 0.4} 8 ${waistY + 4} Z`} fill={shade(dc, 0.93)} stroke={OL} strokeWidth={3.5} strokeLinejoin="round" /></g>;
  } else if (legs === "pitambar") {
    // long royal dhoti to the ankles with a pleated front panel (Krishna's yellow pitambar, princes, Bhishma)
    const dc = bot, eF = along(LF, 0.9), eB = along(LB, 0.9), fF = eF[eF.length - 1], fB = eB[eB.length - 1];
    const px = (fF[0] + fB[0]) / 2, py = Math.max(fF[1], fB[1]) - 4;
    lower = <g><Limb pts={eB} w={b.legW + 20} c={shade(dc, 0.92)} /><Limb pts={eF} w={b.legW + 20} c={dc} />
      <rect x={-b.hipW / 2 - 4} y={waistY - 6} width={b.hipW + 8} height={44} rx={14} fill={dc} stroke={OL} strokeWidth={OW} />
      <rect x={-b.hipW / 2 + 1} y={waistY + 18} width={b.hipW - 2} height={26} fill={dc} />
      <path d={`M-10 ${waistY + 6} L10 ${waistY + 6} L${n1(px + 20)} ${n1(py)} L${n1(px - 18)} ${n1(py)} Z`} fill={shade(dc, 0.88)} stroke={OL} strokeWidth={OW * 0.8} strokeLinejoin="round" />
      <path d={`M0 ${waistY + 10} L${n1(px)} ${n1(py - 4)} M5 ${waistY + 10} L${n1(px + 10)} ${n1(py - 4)}`} stroke={shade(dc, 0.74)} strokeWidth={OW * 0.5} />
      <path d={`M${n1(px - 18)} ${n1(py - 7)} L${n1(px + 20)} ${n1(py - 7)}`} stroke={ac2} strokeWidth={5} /></g>;
  } else if (legs === "saree") {
    const y0 = waistY - 10, y1 = -16;
    lower = <g><path d={`M${-b.hipW / 2 - 2} ${y0} L${b.hipW / 2 + 2} ${y0} L${b.hipW / 2 + 28} ${y1} Q0 ${y1 + 8} ${-b.hipW / 2 - 28} ${y1} Z`} fill={bot} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
      <path d={`M${b.hipW / 2 + 24} ${y1 - 20} Q0 ${y1 - 12} ${-b.hipW / 2 - 24} ${y1 - 20}`} fill="none" stroke={ac} strokeWidth={12} />
      <path d={`M10 ${y0 + 20} L6 ${y1 - 26} M24 ${y0 + 20} L26 ${y1 - 26} M38 ${y0 + 22} L44 ${y1 - 26}`} stroke={shade(bot, 0.8)} strokeWidth={3.5} /></g>;
  }

  // torso + neckline + details
  const torsoFill = L.outfit === "saree" ? bot : L.outfit === "royal" ? skin : top;
  const halfW = (y: number) => lerp(a, (b.hipW - 4) / 2, cl((y - shY) / (waistY - shY)));
  const details: El[] = [];
  const nk = of.neck;
  if (nk === "crew") details.push(<path key="nk" d={`M${-R * 0.3} ${shY} Q0 ${shY + R * 0.32} ${R * 0.3} ${shY} Z`} fill={skin} />);
  if (nk === "v" || nk === "u") details.push(<path key="nk" d={nk === "v" ? `M${-R * 0.27} ${shY} L0 ${shY + R * 0.55} L${R * 0.27} ${shY} Z` : `M${-R * 0.34} ${shY} Q0 ${shY + R * 0.62} ${R * 0.34} ${shY} Z`} fill={skin} />);
  if (nk === "collar" || nk === "coat") {
    details.push(<path key="nk" d={`M${-R * 0.26} ${shY} L0 ${shY + R * 0.42} L${R * 0.26} ${shY} Z`} fill={skin} />);
    if (L.outfit === "school" || L.outfit === "uniform" || nk === "collar") {
      const cc = shade(top, 1.08);
      details.push(<path key="cl" d={`M${-R * 0.34} ${shY - 3} L${-R * 0.02} ${shY + R * 0.4} L${-R * 0.46} ${shY + R * 0.26} Z M${R * 0.34} ${shY - 3} L${R * 0.02} ${shY + R * 0.4} L${R * 0.46} ${shY + R * 0.26} Z`} fill={cc} />);
    }
  }
  if (nk === "round") details.push(<g key="nk"><path d={`M${-R * 0.3} ${shY} Q0 ${shY + R * 0.3} ${R * 0.3} ${shY} Z`} fill={skin} /><path d={`M${-R * 0.5} ${shY - 2} Q${-R * 0.42} ${shY + R * 0.36} 0 ${shY + R * 0.3} Q${R * 0.42} ${shY + R * 0.36} ${R * 0.5} ${shY - 2} Q0 ${shY + R * 0.14} ${-R * 0.5} ${shY - 2} Z`} fill="#FFFFFF" /></g>);
  if (nk === "band") details.push(<g key="nk"><rect x={-R * 0.3} y={shY - 8} width={R * 0.6} height={16} rx={6} fill={shade(top, 0.85)} />{[0, 1, 2, 3].map((i) => <circle key={i} cx={0} cy={shY + 26 + i * 30} r={5} fill={ac} />)}</g>);
  if (nk === "suit") details.push(<g key="nk">
    <path d={`M${-R * 0.34} ${shY} L0 ${shY + R * 1.02} L${R * 0.34} ${shY} Z`} fill="#FFFFFF" />
    <path d={`M-8 ${shY + 6} L8 ${shY + 6} L5 ${shY + 18} L-5 ${shY + 18} Z M-5 ${shY + 18} L5 ${shY + 18} L10 ${shY + R * 0.9} L0 ${shY + R * 1.02} L-10 ${shY + R * 0.9} Z`} fill={ac} />
    <path d={`M${-R * 0.38} ${shY} L-2 ${shY + R * 1.04} L${-R * 0.6} ${shY + R * 0.5} L${-R * 0.5} ${shY + 4} Z M${R * 0.38} ${shY} L2 ${shY + R * 1.04} L${R * 0.6} ${shY + R * 0.5} L${R * 0.5} ${shY + 4} Z`} fill={shade(top, top === COL.black ? 1.25 : 0.86)} />
    <circle cx={0} cy={shY + R * 1.25} r={5} fill={OL} /><circle cx={0} cy={shY + R * 1.55} r={5} fill={OL} /></g>);
  if (nk === "coat") details.push(<g key="ct"><path d={`M${-R * 0.3} ${shY} L-4 ${shY + R * 1.4} L-4 ${hemY} M${R * 0.3} ${shY} L4 ${shY + R * 1.4} L4 ${hemY}`} fill="none" stroke={OL} strokeWidth={3.5} />
    <path d={`M${-R * 0.42} ${shY + 30} q-6 40 10 60 q16 10 14 -14`} fill="none" stroke="#5B6170" strokeWidth={5} /><circle cx={-R * 0.12} cy={shY + 82} r={7} fill={COL.silver} />
    <rect x={a - 44} y={shY + 50} width={26} height={8} rx={3} fill={col(L.accent, COL.sky)} /></g>);
  if (nk === "hood") details.push(<g key="hd"><ellipse cx={0} cy={shY + 2} rx={R * 0.82} ry={R * 0.3} fill={shade(top, 0.84)} />
    <path d={`M-12 ${shY + 12} L-15 ${shY + 62} M12 ${shY + 12} L15 ${shY + 62}`} stroke="#FFFFFF" strokeWidth={5} /><circle cx={-15} cy={shY + 64} r={4.5} fill="#FFFFFF" stroke="none" /><circle cx={15} cy={shY + 64} r={4.5} fill="#FFFFFF" stroke="none" />
    <path d={`M${-a * 0.62} ${hemY - 10} L${-a * 0.5} ${hemY - 52} L${a * 0.5} ${hemY - 52} L${a * 0.62} ${hemY - 10} Z`} fill={shade(top, 0.92)} /></g>);
  if (L.outfit === "tshirt") { const y = shY + 52, hw = halfW(y + 8) - 2.5; details.push(<rect key="st" x={-hw} y={y} width={hw * 2} height={16} fill={ac} stroke="none" />); }
  if (L.outfit === "school") details.push(<path key="tie" d={`M-6 ${shY + R * 0.3} L6 ${shY + R * 0.3} L9 ${shY + 82} L0 ${shY + 94} L-9 ${shY + 82} Z`} fill={ac} />);
  if (L.outfit === "shirt" || L.outfit === "uniform") details.push(<g key="bt">{[0, 1, 2].map((i) => <circle key={i} cx={0} cy={shY + R * 0.62 + i * 30} r={4} fill={shade(top, 0.7)} stroke="none" />)}</g>);
  if (L.outfit === "uniform") details.push(<g key="un"><rect x={-a + 18} y={shY + 44} width={30} height={30} rx={4} fill={shade(top, 0.9)} /><rect x={a - 48} y={shY + 44} width={30} height={30} rx={4} fill={shade(top, 0.9)} />
    <path d={star5(11, 5)} transform={`translate(${-a + 33} ${shY + 30})`} fill={COL.gold} strokeWidth={2.5} /><rect x={-a + 2} y={shY + 2} width={30} height={12} rx={4} fill={shade(top, 0.75)} /><rect x={a - 32} y={shY + 2} width={30} height={12} rx={4} fill={shade(top, 0.75)} /></g>);
  if (L.outfit === "kurta" || L.outfit === "robe") details.push(<path key="pk" d={`M0 ${shY + R * 0.55} L0 ${shY + R * 1.2}`} stroke={shade(top, 0.75)} strokeWidth={4} />);
  if (L.outfit === "sherwani") details.push(<path key="hm" d={`M${-hemW + 6} ${hemY - 10} Q0 ${hemY - 4} ${hemW - 6} ${hemY - 10}`} fill="none" stroke={ac} strokeWidth={9} />);
  if (L.outfit === "uniform" || isHero || L.outfit === "school") details.push(<g key="bl"><rect x={-halfW(waistY) - 1} y={waistY - 10} width={halfW(waistY) * 2 + 2} height={15} fill={isHero ? ac2 : "#5A3A28"} />
    <rect x={-11} y={waistY - 13} width={22} height={21} rx={4} fill={isHero ? ac : COL.gold} /></g>);
  if (isHero) details.push(<g key="em" transform={`translate(0 ${shY + 54})`}><circle r={26} fill={ac2} /><path d={star5(17, 7.5)} fill="#FFFFFF" strokeWidth={OW * 0.67} /></g>);
  if (L.outfit === "robot") details.push(<g key="rb"><rect x={-a * 0.55} y={shY + 26} width={a * 1.1} height={56} rx={10} fill="#1E2B4A" />
    {[0, 1, 2].map((i) => <circle key={i} cx={-a * 0.3 + i * a * 0.3} cy={shY + 54} r={8} fill={Math.floor(t * 3 + i) % 3 === 0 ? ["#FF6B6B", "#F7C948", "#5CE1E6"][i] : "#3A4A6A"} stroke="none" />)}
    <path d={`M${-a + 8} ${waistY - 4} L${a - 8} ${waistY - 4}`} stroke={shade(top, 0.75)} strokeWidth={5} /></g>);
  if (L.outfit === "saree") details.push(<g key="pl">
    <path d={torsoD(a, shY, (b.hipW - 4) / 2, shY + b.torso * 0.5, (b.hipW - 4) / 2, shY + b.torso * 0.52)} fill={top} />
    <path d={`M${-a + 46} ${shY - 3} L${b.hipW / 2 + 4} ${waistY - 40} L${b.hipW / 2 + 7} ${waistY + 18} L${b.hipW / 2 - 30} ${waistY + 22} L${-a - 3} ${shY + 44} L${-a - 2} ${shY + 10} Z`} fill={bot} />
    <path d={`M${-a + 42} ${shY + 2} L${b.hipW / 2 + 2} ${waistY - 33}`} stroke={ac} strokeWidth={10} /></g>);
  if (acc.has("gamcha")) details.push(<g key="gm"><path d={`M${-a + 6} ${shY - 6} L${-a + 44} ${shY - 4} L${-a + 40} ${shY + 112} L${-a + 10} ${shY + 118} Z`} fill="#D8433F" />
    <path d={`M${-a + 19} ${shY - 2} L${-a + 18} ${shY + 114} M${-a + 31} ${shY - 2} L${-a + 30} ${shY + 113} M${-a + 9} ${shY + 30} L${-a + 42} ${shY + 30} M${-a + 9} ${shY + 64} L${-a + 41} ${shY + 64} M${-a + 9} ${shY + 96} L${-a + 40} ${shY + 96}`} stroke="#FFFFFF" strokeOpacity={0.75} strokeWidth={4} />
    <path d={`M${-a + 14} ${shY + 118} l-2 10 M${-a + 24} ${shY + 117} l0 10 M${-a + 34} ${shY + 115} l2 10`} strokeWidth={OW * 0.67} /></g>);
  if (acc.has("school_bag")) details.push(<path key="sb" d={`M${-a + 16} ${shY + 2} L${-a + 22} ${shY + 96} M${a - 16} ${shY + 2} L${a - 22} ${shY + 96}`} stroke={OL} strokeWidth={13} />, <path key="sb2" d={`M${-a + 16} ${shY + 2} L${-a + 22} ${shY + 96} M${a - 16} ${shY + 2} L${a - 22} ${shY + 96}`} stroke={col(L.accent2, COL.blue)} strokeWidth={5} />);
  // ── devotional costume pieces ──
  if (L.outfit === "armour") {
    const plate = acc.has("kavach") ? GOLD : ac2, bY = waistY - 24;
    details.push(<g key="ar">
      <path d={`M${-a + 12} ${shY + 6} L${a - 12} ${shY + 6} Q${a - 4} ${shY + 40} ${(b.hipW - 4) / 2 - 2} ${bY} Q0 ${bY + 14} ${-(b.hipW - 4) / 2 + 2} ${bY} Q${-a + 4} ${shY + 40} ${-a + 12} ${shY + 6} Z`} fill={plate} />
      <path d={`M0 ${shY + R * 0.5} L0 ${bY + 6} M${-a * 0.6} ${shY + 52} Q${-a * 0.3} ${shY + 70} -4 ${shY + 56} M${a * 0.6} ${shY + 52} Q${a * 0.3} ${shY + 70} 4 ${shY + 56}`} fill="none" stroke={shade(plate, 0.72)} strokeWidth={OW * 0.6} />
      <path d={`M${-R * 0.27} ${shY} L0 ${shY + R * 0.5} L${R * 0.27} ${shY} Z`} fill={skin} />
      {acc.has("kavach") && <g transform={`translate(0 ${shY + 74})`}><circle r={20} fill="#FFE9A6" />{Array.from({ length: 8 }, (_, i) => <path key={i} transform={`rotate(${i * 45})`} d="M0 -24 L0 -32" stroke={GOLD_D} strokeWidth={3} />)}</g>}
      {!acc.has("kavach") && <circle cx={0} cy={shY + 74} r={9} fill={ac} />}
      <ellipse cx={-a + 6} cy={shY + 10} rx={24} ry={17} fill={plate} /><ellipse cx={a - 6} cy={shY + 10} rx={24} ry={17} fill={plate} />
      <rect x={-halfW(waistY) - 2} y={waistY - 16} width={halfW(waistY) * 2 + 4} height={16} rx={4} fill={ac} /><rect x={-10} y={waistY - 19} width={20} height={22} rx={4} fill={GOLD} />
    </g>);
  }
  if (L.outfit === "royal") details.push(<g key="ry">
    <path d={`M${-a + 4} ${shY + 4} L${-a + 34} ${shY - 2} L${(b.hipW - 4) / 2 + 6} ${waistY - 22} L${(b.hipW - 4) / 2 + 2} ${waistY + 8} Z`} fill={ac} />
    <path d={`M${-a + 18} ${shY + 4} L${(b.hipW - 4) / 2 + 4} ${waistY - 8}`} stroke={shade(ac, 0.78)} strokeWidth={OW * 0.5} fill="none" />
    <rect x={-halfW(waistY) - 2} y={waistY - 14} width={halfW(waistY) * 2 + 4} height={14} rx={5} fill={ac2} />
    <path d={`M8 ${waistY - 4} q-6 26 -2 48 l12 -2 q-2 -22 4 -46 Z`} fill={ac2} /></g>);
  if (L.outfit === "kurti") details.push(<g key="kt"><path d={`M${-R * 0.27} ${shY} L0 ${shY + R * 0.55} L${R * 0.27} ${shY}`} fill="none" stroke={ac} strokeWidth={6} />
    <path d={`M${-hemW + 8} ${hemY - 12} Q0 ${hemY - 6} ${hemW - 8} ${hemY - 12}`} fill="none" stroke={ac} strokeWidth={6} /></g>);
  if (acc.has("necklace")) details.push(<g key="nl"><path d={`M${-R * 0.34} ${shY + 1} Q0 ${shY + R * 0.85} ${R * 0.34} ${shY + 1}`} fill="none" stroke={GOLD} strokeWidth={6} /><circle cx={0} cy={shY + R * 0.46} r={6} fill="#D8263C" stroke={GOLD_D} strokeWidth={2.5} /></g>);
  if (acc.has("sacred_thread")) details.push(<path key="st2" d={`M${-a + 14} ${shY + 2} L${(b.hipW - 4) / 2 - 2} ${waistY - 4}`} stroke="#F4EBD0" strokeWidth={3.2} fill="none" />);
  if (acc.has("sash")) details.push(<path key="sh" d={`M${-a + 10} ${shY + 3} L${(b.hipW - 4) / 2 - 1} ${waistY + 2}`} stroke={ac2} strokeWidth={10} fill="none" />);
  const mala = (k: string, depth: number, n: number, cs2: string[], r: number, strand: string) => {
    const P0: Pt = [-R * 0.36, shY + 2], P2: Pt = [R * 0.36, shY + 2], Cy = 2 * depth - shY - 2, out: El[] = [];
    for (let i = 0; i < n; i++) { const u = 0.06 + (0.88 * i) / (n - 1), x = (1 - u) * (1 - u) * P0[0] + 2 * u * (1 - u) * 0 + u * u * P2[0], y = (1 - u) * (1 - u) * P0[1] + 2 * u * (1 - u) * Cy + u * u * P2[1];
      out.push(<circle key={i} cx={n1(x)} cy={n1(y)} r={r} fill={cs2[i % cs2.length]} strokeWidth={OW * 0.45} />); }
    return <g key={k}><path d={`M${P0[0]} ${P0[1]} Q0 ${Cy} ${P2[0]} ${P2[1]}`} fill="none" stroke={strand} strokeWidth={4} />{out}</g>;
  };
  if (acc.has("garland")) details.push(mala("gl", hipY + 6, 17, ["#F7F3E8", "#E5484D", "#F5A524", "#F7F3E8", "#8A5CD1"], 7.5, "#3E8E4E"));
  if (acc.has("rudraksha")) details.push(mala("rd", shY + R * 1.3, 13, ["#7A3F22"], 5, "#5A3A28"));
  if (acc.has("laptop_bag")) details.push(<g key="lb"><path d={`M${-a + 12} ${shY + 3} L${(b.hipW - 4) / 2 + 6} ${waistY + 4}`} stroke="#3A2E28" strokeWidth={7} fill="none" />
    <rect x={(b.hipW - 4) / 2 - 26} y={waistY - 8} width={66} height={52} rx={7} fill="#3E4250" /><rect x={(b.hipW - 4) / 2 - 12} y={waistY + 4} width={38} height={8} rx={3} fill="#5A6070" stroke="none" /></g>);
  const backPieces: El[] = [];
  if (acc.has("quiver")) backPieces.push(<g key="qv" transform={`translate(${-a + 2} ${shY + 44}) rotate(-20)`}>
    {[-8, 2, 12].map((x, i) => <path key={i} d={`M${x} -78 L${x - 5} -100 L${x + 5} -100 Z`} fill={i === 1 ? "#F4EBD0" : "#D8433F"} stroke={OL} strokeWidth={OW * 0.6} />)}
    {[-8, 2, 12].map((x) => <path key={"s" + x} d={`M${x} -78 L${x} -64`} stroke="#8A6A3A" strokeWidth={3} />)}
    <rect x={-17} y={-66} width={34} height={150} rx={12} fill="#8A5A3B" stroke={OL} strokeWidth={OW} /><rect x={-17} y={-52} width={34} height={9} fill={GOLD} stroke="none" /><rect x={-17} y={60} width={34} height={9} fill={GOLD} stroke="none" /></g>);
  if (L.outfit === "royal") backPieces.push(<path key="ut" d={`M${-a - 4} ${shY + 34} C${-a - 30} ${hipY + 40} ${a + 30} ${hipY + 40} ${a + 4} ${shY + 34}`} fill="none" stroke={OL} strokeWidth={16 + OW * 2} strokeLinecap="round" />,
    <path key="ut2" d={`M${-a - 4} ${shY + 34} C${-a - 30} ${hipY + 40} ${a + 30} ${hipY + 40} ${a + 4} ${shY + 34}`} fill="none" stroke={ac} strokeWidth={16} strokeLinecap="round" />);
  if (acc.has("school_bag")) backPieces.push(<rect key="bg" x={-a - 16} y={shY + 8} width={2 * a + 32} height={b.torso * 0.85} rx={20} fill={col(L.accent2, COL.blue)} stroke={OL} strokeWidth={OW} />);
  if (L.outfit === "saree") backPieces.push(<path key="pb" d={`M${-a - 2} ${shY + 6} L${-a + 30} ${shY} L${-a - 6} ${hipY + 40} L${-a - 40} ${hipY + 30} Z`} fill={bot} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />);

  const head = drawHead(L, R, emo, cs.talk, cs.blink, t, cs.seed);
  const headY = shY - R * 0.86;
  const headT = `translate(0 ${n1(headY + breathe * 0.4)}) rotate(${n1(p.tilt + 1.2 * Math.sin(t * 1.3 + cs.seed))})`;
  const stick = acc.has("stick") && AB[2][1] > shy + armLen * 0.5
    ? <Limb pts={[[AB[2][0] - 3, AB[2][1] - 30], [AB[2][0] - 10, p.lift - breathe - 2]]} w={9} c="#8A5A3B" ow={3.5} /> : null;
  const seatY = hipY - p.lift + 8;
  const stool = p.sit > 0.5 && cs.seat ? (
    <g stroke={OL} strokeWidth={OW} strokeLinejoin="round">
      <path d={`M-62 ${seatY} L-54 0 M62 ${seatY} L54 0`} strokeWidth={15} /><path d={`M-62 ${seatY} L-54 0 M62 ${seatY} L54 0`} stroke="#8A5A3B" strokeWidth={6} />
      <rect x={-80} y={seatY - 4} width={160} height={22} rx={7} fill="#B97A4A" />
    </g>) : null;
  const jx = (p.jit ? p.jit * Math.sin(cs.f * 2.1) : 0) + (cs.trem ? cs.trem * (1.6 * Math.sin(cs.f * 1.9) + 0.8 * Math.sin(cs.f * 3.7)) : 0);
  const jy = cs.trem ? cs.trem * 0.7 * Math.sin(cs.f * 2.9) : 0;
  // props that belong to a pose (drawn in front of the face)
  let poseProp: El = null;
  const gm = geom(b);
  if (cs.pose === "conch_blow" && PROPS.conch) poseProp = <g transform={`translate(${n1(R * 0.3)} ${n1(gm.mouthY + R * 0.12 + breathe)}) rotate(-12)`}>{propDraw("conch", 0.62)}</g>;
  if (cs.pose === "flute" && PROPS.flute) poseProp = <g transform={`translate(${n1(R * 0.32)} ${n1(gm.mouthY + R * 0.05 + breathe)}) rotate(18) scale(${n1((R * 3.0) / 200 * 1000) / 1000})`}>{propDraw("flute", (R * 3.0) / 200)}</g>;
  const shadowW = 64 * (1 - cl(p.lift / 260) * 0.55) * (b.leg > 170 ? 0.85 : 1);

  return (
    <g key={key} opacity={cs.alpha}>
      {cs.shadow && <ellipse cx={cs.x} cy={cs.y + 4} rx={shadowW * cs.s * cs.pop} ry={13 * cs.s * cs.pop} fill="#000000" opacity={(calm ? 0.1 : 0.16) * (1 - cl(p.lift / 260) * 0.7)} />}
      <g transform={`translate(${n1(cs.x + jx)} ${n1(cs.y + jy)}) scale(${n1(cs.face * cs.s * cs.pop * 1000) / 1000} ${n1(cs.s * cs.pop * 1000) / 1000})`}>
        {stool}
        <g transform={`translate(0 ${n1(-p.lift)})`}>
          {cape}
          <g transform={`rotate(${n1(lean)} 0 ${hipY})`}>
            <g transform={`translate(0 ${n1(breathe)})`}>
              <g transform={headT}>{head.back}</g>
              {backPieces}
            </g>
          </g>
          {legEl(LB, "lb", -1)}{legEl(LF, "lf", 1)}
          <g transform={`rotate(${n1(lean)} 0 ${hipY})`}>
            <g transform={`translate(0 ${n1(breathe)})`}>
              {!frontArm(p.b) && !overHead(p.b) && armEl(AB, p.hb, "ab")}
              {!frontArm(p.f) && !overHead(p.f) && armEl(AF, p.hf, "af")}
              {stick}
              {lower}
              <rect x={-R * 0.26} y={headY + R * 0.5} width={R * 0.52} height={shY - headY - R * 0.5 + 10} fill={L.outfit === "robot" ? COL.grey : skin} stroke={OL} strokeWidth={OW} />
              <path d={torsoD(a, shY, (b.hipW - 4) / 2, waistY, hemW, hemY)} fill={torsoFill} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
              <g stroke={OL} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">{details}</g>
              {!heldOver && holdEl}
              {frontArm(p.b) && armEl(AB, p.hb, "ab")}
              {frontArm(p.f) && armEl(AF, p.hf, "af")}
              <g transform={headT}>{head.front}</g>
              {poseProp}
              {heldOver}
              {overHead(p.b) && armEl(AB, p.hb, "ab")}
              {overHead(p.f) && armEl(AF, p.hf, "af")}
            </g>
          </g>
        </g>
        {groundEl}
      </g>
    </g>
  );
}

/* ═════════ PROPS ═════════
   Ground props: origin = bottom-centre (they stand on the ground). Sky props (sky: true): origin = centre.
   h = rough height (for holding / bubbles). light = drawn after the night tint (glows at night). */
type PO = { sw: number; t: number; f: number; c?: string; text?: string; night: boolean; wind: number; seed: number; e: Env | null; moving?: number; p?: any; k?: number };
type PropDef = { draw: (o: PO) => El; h: number; sky?: boolean; y?: number; light?: boolean; hold?: number; drift?: number; over?: boolean; holdScale?: number; arm?: Pt };
const G: React.FC<{ sw: number; children: El; [k: string]: any }> = ({ sw, children, ...r }) => (
  <g stroke={OL} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" {...r}>{children}</g>
);
const wheel = (x: number, y: number, r: number, spin: number, sw: number, hub = "#C9CED6") => (
  <g transform={`translate(${x} ${y}) rotate(${spin})`}>
    <circle r={r} fill="#2E2A33" /><circle r={r * 0.45} fill={hub} />
    <path d={`M${-r * 0.42} 0 L${r * 0.42} 0 M0 ${-r * 0.42} L0 ${r * 0.42}`} strokeWidth={sw * 0.7} />
  </g>
);
const sparkleSteam = (x: number, y: number, t: number, n = 2) => (
  <g fill="none" stroke="#FFFFFF" strokeOpacity={0.75} strokeWidth={5} strokeLinecap="round">
    {Array.from({ length: n }, (_, i) => {
      const k = ((t * 0.6 + i / n) % 1);
      return <path key={i} opacity={1 - k} d={`M${x + i * 14 - 7} ${y - k * 50} q-8 -12 0 -22 t0 -22`} />;
    })}
  </g>
);
const windowsGrid = (x0: number, y0: number, cols: number, rows: number, w: number, h: number, gx: number, gy: number, night: boolean, seed: number) => {
  const r = rng(seed); const out: El[] = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const lit = night && r() > 0.35;
    out.push(<rect key={`${i}-${j}`} x={x0 + i * gx} y={y0 + j * gy} width={w} height={h} rx={3} fill={lit ? "#FFD66B" : "#CFEAF7"} />);
  }
  return out;
};

export const PROPS: Record<string, PropDef> = {
  tree: { h: 380, draw: (o) => {
    const g = col(o.c, "#4FB36A"), sw2 = Math.sin(o.t * 1.6 + o.seed) * (1 + o.wind * 5);
    return <G sw={o.sw}><path d="M-22 0 L-14 -165 Q0 -178 14 -165 L22 0 Z" fill="#8A5A3B" />
      <g transform={`rotate(${sw2} 0 -170)`}><Blob cs={[[-74, -215, 80], [74, -220, 82], [0, -292, 98], [0, -205, 88], [-40, -268, 70], [45, -272, 70]]} c={g} sw={o.sw} hl={shade(g, 1.2)} /></g></G>;
  } },
  banyan_tree: { h: 520, draw: (o) => {
    const g = col(o.c, "#3F9E5A"), sw2 = Math.sin(o.t * 1.2 + o.seed) * (0.6 + o.wind * 3);
    const roots = [-250, -200, -150, 150, 205, 255].map((x, i) => <path key={i} d={`M${x} -300 Q${x + 6 + sw2 * 3} -150 ${x + sw2 * 6} -40`} fill="none" stroke="#7A4E33" strokeWidth={6} />);
    return <G sw={o.sw}>
      <path d="M-175 0 L-165 -34 Q0 -50 165 -34 L175 0 Z" fill="#C9B79C" /><ellipse cx={0} cy={-36} rx={164} ry={15} fill="#E0D2B8" />
      <rect x={-232} y={-300} width={26} height={300} rx={8} fill="#7A4E33" /><rect x={208} y={-300} width={26} height={300} rx={8} fill="#7A4E33" />
      {roots}
      <path d="M-62 -40 C-52 -130 -76 -210 -120 -262 L-66 -275 C-34 -232 -12 -210 0 -180 C12 -210 34 -232 66 -276 L120 -262 C76 -210 52 -130 62 -40 Z" fill="#8A5A3B" />
      <path d="M-20 -60 Q-10 -130 -30 -190 M24 -70 Q30 -130 14 -170" fill="none" stroke="#6B432C" strokeWidth={4} />
      <g transform={`rotate(${sw2} 0 -300)`}><Blob cs={[[-270, -340, 95], [-160, -395, 122], [0, -425, 138], [160, -395, 122], [270, -340, 95], [-85, -322, 100], [85, -322, 100], [0, -330, 110]]} c={g} sw={o.sw} hl={shade(g, 1.18)} /></g>
    </G>;
  } },
  palm_tree: { h: 420, draw: (o) => {
    const sw2 = Math.sin(o.t * 1.5 + o.seed) * (2 + o.wind * 6);
    const fr = [-160, -120, -60, -20, 30].map((a, i) => <path key={i} transform={`rotate(${a + sw2} 30 -380)`} d="M30 -380 Q110 -420 190 -380 Q110 -395 30 -380 Z" fill="#4DB36B" />);
    return <G sw={o.sw}><path d="M-16 0 Q-10 -200 30 -380 L44 -376 Q12 -200 16 0 Z" fill="#B98A5A" />
      {[1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${-14 + i * 4} ${-i * 58} l26 -4`} fill="none" strokeWidth={o.sw * 0.6} />)}{fr}
      <circle cx={22} cy={-370} r={14} fill="#8A5A3B" /><circle cx={42} cy={-366} r={14} fill="#8A5A3B" /></G>;
  } },
  bush: { h: 100, draw: (o) => { const g = col(o.c, "#5CBF6E"); return <G sw={o.sw}><Blob cs={[[-48, -38, 42], [0, -58, 50], [48, -38, 42], [-20, -30, 38], [24, -28, 38]]} c={g} sw={o.sw} hl={shade(g, 1.2)} /></G>; } },
  flowers: { h: 70, draw: (o) => {
    const cs = [COL.pink, COL.yellow, "#FFFFFF", COL.red, COL.lavender];
    return <G sw={o.sw * 0.7}>{[-60, -30, 0, 30, 60].map((x, i) => { const y = -40 - (i % 2) * 22; return <g key={i}><path d={`M${x} 0 L${x + Math.sin(o.t * 2 + i) * 3} ${y}`} stroke="#3E8E4E" strokeWidth={5} />
      {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * 10} cy={y + Math.sin((a * Math.PI) / 180) * 10} r={8} fill={cs[i % cs.length]} />)}<circle cx={x} cy={y} r={6} fill={COL.saffron} /></g>; })}</G>;
  } },
  hut: { h: 270, draw: (o) => {
    const w = col(o.c, "#D9A066");
    return <G sw={o.sw}><path d="M-120 0 L-112 -150 L112 -150 L120 0 Z" fill={w} />
      <path d="M-80 -40 q20 -10 40 0 M40 -30 q20 -8 40 0" fill="none" stroke={shade(w, 0.8)} strokeWidth={o.sw * 0.8} />
      <path d="M-32 0 L-32 -86 Q0 -114 32 -86 L32 0 Z" fill="#6B3F2A" />
      <rect x={52} y={-118} width={40} height={36} fill={o.night ? "#FFD66B" : "#4A2E20"} /><path d="M65 -118 L65 -82 M79 -118 L79 -82" strokeWidth={o.sw * 0.7} />
      <path d="M-152 -136 Q-70 -250 0 -272 Q70 -250 152 -136 Q0 -152 -152 -136 Z" fill="#E7B85A" />
      <path d="M-100 -158 L-62 -214 M-44 -160 L-22 -240 M18 -160 L18 -248 M76 -158 L54 -226" fill="none" stroke="#B9862F" strokeWidth={o.sw * 0.8} /></G>;
  } },
  house: { h: 290, draw: (o) => {
    const c = col(o.c, "#F2B8A0");
    return <G sw={o.sw}><rect x={56} y={-292} width={56} height={52} rx={6} fill="#2F3E4F" /><rect x={-140} y={-222} width={280} height={222} fill={c} /><rect x={-152} y={-244} width={304} height={26} rx={5} fill={shade(c, 0.85)} />
      <rect x={-30} y={-112} width={60} height={112} fill="#7A4A33" /><circle cx={18} cy={-56} r={4} fill={COL.gold} />
      {[-112, 52].map((x) => <g key={x}><rect x={x} y={-184} width={60} height={56} fill={o.night ? "#FFD66B" : "#BFE6F7"} /><path d={`M${x + 30} -184 L${x + 30} -128 M${x} -156 L${x + 60} -156`} strokeWidth={o.sw * 0.7} /><rect x={x - 6} y={-128} width={72} height={9} fill={shade(c, 0.8)} /></g>)}
      <rect x={-46} y={-8} width={92} height={10} fill="#B9B2A8" /></G>;
  } },
  building: { h: 560, draw: (o) => {
    const c = col(o.c, "#9DB7D5");
    return <G sw={o.sw}><rect x={30} y={-610} width={70} height={56} rx={6} fill="#2F3E4F" /><rect x={-130} y={-560} width={260} height={560} fill={c} /><rect x={-138} y={-570} width={276} height={18} fill={shade(c, 0.82)} />
      <g strokeWidth={o.sw * 0.6}>{windowsGrid(-106, -530, 4, 7, 36, 44, 58, 66, o.night, o.seed)}</g>
      <rect x={-28} y={-74} width={56} height={74} fill="#5A6B80" /></G>;
  } },
  shop: { h: 300, draw: (o) => {
    const c = col(o.c, "#7FD6B6"), txt = o.text ?? "SHOP";
    return <G sw={o.sw}><rect x={-150} y={-240} width={300} height={240} fill="#F4E7CB" /><rect x={-120} y={-150} width={240} height={150} fill="#8C96A3" />
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M-120 ${-130 + i * 22} L120 ${-130 + i * 22}`} strokeWidth={o.sw * 0.5} />)}
      <path d="M-170 -170 L170 -170 L150 -210 L-150 -210 Z" fill={c} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${-170 + i * 48.6} -170 l24 0 l-6 -40 l-20 0 Z`} fill="#FFFFFF" strokeWidth={o.sw * 0.5} />)}
      <rect x={-130} y={-290} width={260} height={70} rx={10} fill={COL.yellow} /><text x={0} y={-242} textAnchor="middle" fontFamily={display} fontWeight={800} fontSize={44} fill={OL} stroke="none">{txt}</text></G>;
  } },
  tea_stall: { h: 400, draw: (o) => {
    const txt = o.text ?? "CHAI";
    return <G sw={o.sw}>
      <rect x={-182} y={-320} width={18} height={320} fill="#8A5A3B" /><rect x={164} y={-320} width={18} height={320} fill="#8A5A3B" />
      <rect x={-125} y={-410} width={250} height={70} rx={10} fill={COL.yellow} />
      <text x={0} y={-360} textAnchor="middle" fontFamily={display} fontWeight={800} fontSize={46} fill={OL} stroke="none">{txt}</text>
      <rect x={-205} y={-345} width={410} height={40} fill="#E5484D" />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${-205 + i * 51.25} -305 a25.6 22 0 0 0 51.25 0 Z`} fill={i % 2 ? "#FFFFFF" : "#E5484D"} />)}
      {Array.from({ length: 4 }, (_, i) => <rect key={i} x={-205 + i * 102.5 + 51.25} y={-345} width={51.25} height={40} fill="#FFFFFF" strokeWidth={o.sw * 0.6} />)}
      <rect x={-185} y={-130} width={370} height={130} fill="#B97A4A" />
      <path d="M-185 -88 L185 -88 M-185 -44 L185 -44" strokeWidth={o.sw * 0.6} />
      <rect x={-196} y={-146} width={392} height={20} rx={5} fill="#8A5A3B" />
      <rect x={-140} y={-170} width={74} height={24} rx={4} fill="#3E4250" />
      <g transform="translate(-103 -170)"><ellipse cx={0} cy={-28} rx={34} ry={30} fill="#CDD3DB" /><path d="M28 -36 L54 -56 L50 -44 L30 -26 Z" fill="#CDD3DB" /><path d="M-30 -40 Q-50 -30 -30 -12" fill="none" strokeWidth={o.sw * 1.1} /><ellipse cx={0} cy={-56} rx={16} ry={6} fill="#AEB6C0" /></g>
      {sparkleSteam(-50, -232, o.t, 3)}
      {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${10 + i * 34} -146)`}><path d="M-12 -34 L12 -34 L9 0 L-9 0 Z" fill="#FFFFFF" fillOpacity={0.55} /><path d="M-11 -22 L11 -22 L9 0 L-9 0 Z" fill="#C98B4A" stroke="none" /></g>)}
      <g transform="translate(152 -146)"><rect x={-22} y={-52} width={44} height={52} rx={10} fill="#BFE6F7" fillOpacity={0.7} /><circle cx={-6} cy={-16} r={8} fill="#D9A066" /><circle cx={8} cy={-26} r={8} fill="#D9A066" /><rect x={-16} y={-60} width={32} height={10} rx={3} fill={COL.red} /></g>
    </G>;
  } },
  car: { h: 150, draw: (o) => {
    const c = col(o.c, "#E5484D"), sp = (o.moving ?? 0) * o.f * 14;
    return <G sw={o.sw}><path d="M-152 -36 Q-154 -80 -120 -84 L-72 -88 L-42 -130 Q-32 -140 -12 -140 L60 -140 Q82 -138 96 -120 L122 -88 L142 -84 Q162 -80 160 -46 L158 -30 L-150 -28 Z" fill={c} />
      <path d="M-30 -126 L-58 -90 L10 -90 L10 -126 Z M24 -126 L24 -90 L106 -90 L86 -120 Q80 -126 70 -126 Z" fill="#BFE6F7" />
      <path d="M17 -88 L17 -34" strokeWidth={o.sw * 0.6} /><ellipse cx={150} cy={-66} rx={9} ry={12} fill={o.night ? "#FFF3B0" : COL.yellow} /><rect x={-158} y={-76} width={12} height={18} rx={4} fill={COL.red} />
      {wheel(-88, -28, 30, sp, o.sw)}{wheel(94, -28, 30, sp, o.sw)}</G>;
  } },
  bus: { h: 240, draw: (o) => {
    const c = col(o.c, "#F5A524"), sp = (o.moving ?? 0) * o.f * 12;
    return <G sw={o.sw}><rect x={-280} y={-236} width={560} height={204} rx={26} fill={c} /><rect x={-280} y={-108} width={560} height={22} fill={shade(c, 0.8)} strokeWidth={0} />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-256 + i * 84} y={-212} width={70} height={66} rx={8} fill="#BFE6F7" />)}
      <rect x={174} y={-212} width={50} height={160} rx={6} fill="#BFE6F7" /><path d="M199 -212 L199 -52" strokeWidth={o.sw * 0.6} />
      <rect x={236} y={-212} width={36} height={84} rx={8} fill="#BFE6F7" /><ellipse cx={272} cy={-70} rx={8} ry={12} fill={COL.yellow} />
      {o.text && <><rect x={-150} y={-280} width={300} height={44} rx={8} fill={COL.white} /><text x={0} y={-246} textAnchor="middle" fontFamily={display} fontWeight={800} fontSize={32} fill={OL} stroke="none">{o.text}</text></>}
      {wheel(-170, -32, 38, sp, o.sw)}{wheel(150, -32, 38, sp, o.sw)}</G>;
  } },
  auto_rickshaw: { h: 220, draw: (o) => {
    const c = col(o.c, "#F7C948"), sp = (o.moving ?? 0) * o.f * 14;
    return <G sw={o.sw}><path d="M-120 -40 L-120 -150 Q-118 -214 -50 -216 L60 -216 Q100 -212 104 -170 L104 -110 L132 -70 L132 -40 Z" fill="#2E9E5B" />
      <path d="M-124 -150 Q-120 -222 -50 -224 L62 -224 Q108 -220 110 -168 L-124 -160 Z" fill="#2E2A33" />
      <path d="M-120 -96 L132 -96 L132 -40 L-120 -40 Z" fill={c} /><path d="M40 -200 L96 -170 L96 -112 L40 -112 Z" fill="#BFE6F7" />
      <path d="M-100 -200 L-20 -200 L-20 -100 L-100 -100 Z" fill="#2E2A33" fillOpacity={0.35} />
      {wheel(-72, -30, 28, sp, o.sw)}{wheel(104, -28, 26, sp, o.sw)}</G>;
  } },
  bicycle: { h: 140, hold: 0, draw: (o) => {
    const c = col(o.c, "#3D83DB"), sp = (o.moving ?? 0) * o.f * 14;
    const frame = "M-70 -45 L-14 -45 L-34 -104 M-14 -45 L52 -100 L-34 -100 L-70 -45 M52 -100 L70 -45 M52 -100 L46 -122";
    return <G sw={o.sw}>
      {[-70, 70].map((x) => <g key={x} transform={`translate(${x} -45) rotate(${sp})`}><circle r={44} fill="none" stroke={OL} strokeWidth={o.sw * 2.4} /><circle r={44} fill="none" stroke="#555" strokeWidth={o.sw * 0.9} />
        <path d="M-42 0 L42 0 M0 -42 L0 42 M-30 -30 L30 30 M-30 30 L30 -30" strokeWidth={o.sw * 0.4} /><circle r={7} fill="#C9CED6" /></g>)}
      <path d={frame} fill="none" stroke={OL} strokeWidth={o.sw * 3.2} /><path d={frame} fill="none" stroke={c} strokeWidth={o.sw * 1.6} />
      <path d="M-50 -112 Q-34 -120 -18 -112 Q-34 -104 -50 -112 Z" fill="#2E2A33" /><path d="M34 -124 L60 -126" strokeWidth={o.sw * 1.6} />
      <circle cx={-14} cy={-45} r={9} fill="#C9CED6" /></G>;
  } },
  boat: { h: 120, draw: (o) => (
    <G sw={o.sw} transform={`rotate(${2 * Math.sin(o.t * 1.6 + o.seed)})`}><path d="M-170 -70 L170 -70 Q140 0 0 0 Q-140 0 -170 -70 Z" fill="#A86E46" /><path d="M-160 -56 L160 -56" stroke={COL.red} strokeWidth={o.sw * 1.4} />
      <path d="M40 -70 L90 -160" strokeWidth={o.sw * 1.2} /><ellipse cx={92} cy={-164} rx={12} ry={24} fill="#C98B4A" transform="rotate(30 92 -164)" /></G>
  ) },
  cup: { h: 50, draw: (o) => <G sw={o.sw}><path d="M-21 -46 L21 -46 L15 0 L-15 0 Z" fill="#B5643C" /><ellipse cx={0} cy={-46} rx={21} ry={7} fill="#C98B4A" /><path d="M-15 -30 L15 -30" stroke="#8E4A2A" strokeWidth={o.sw * 0.6} />{sparkleSteam(0, -54, o.t, 2)}</G> },
  kettle: { h: 90, draw: (o) => <G sw={o.sw}><path d="M34 -40 L66 -70 L60 -54 L36 -26 Z" fill="#CDD3DB" /><path d="M-30 -60 Q-62 -40 -30 -16" fill="none" strokeWidth={o.sw * 1.4} /><ellipse cx={0} cy={-36} rx={40} ry={36} fill="#CDD3DB" /><ellipse cx={0} cy={-70} rx={18} ry={7} fill="#AEB6C0" />{sparkleSteam(62, -80, o.t, 2)}</G> },
  phone: { h: 100, draw: (o) => <G sw={o.sw}><rect x={-27} y={-100} width={54} height={100} rx={10} fill="#2B2238" /><rect x={-21} y={-92} width={42} height={80} rx={5} fill="#5FC8F0" stroke="none" /><rect x={-14} y={-80} width={28} height={10} rx={3} fill="#FFFFFF" stroke="none" opacity={0.8} /><rect x={-14} y={-64} width={20} height={6} rx={3} fill="#FFFFFF" stroke="none" opacity={0.6} /><circle cx={0} cy={-6} r={3} fill="#666" stroke="none" /></G> },
  laptop: { h: 120, draw: (o) => <G sw={o.sw}><rect x={-74} y={-116} width={148} height={96} rx={8} fill="#2B2238" /><rect x={-64} y={-106} width={128} height={76} rx={4} fill="#7CC4F0" stroke="none" />
    <rect x={-50} y={-94} width={60} height={8} rx={4} fill="#FFFFFF" stroke="none" opacity={0.8} /><rect x={-50} y={-78} width={90} height={8} rx={4} fill="#FFFFFF" stroke="none" opacity={0.6} /><path d="M-92 -20 L92 -20 L104 0 L-104 0 Z" fill="#CDD3DB" /></G> },
  book: { h: 90, draw: (o) => { const c = col(o.c, "#3D83DB"); return <G sw={o.sw}><rect x={-44} y={-86} width={88} height={86} rx={6} fill="#FFFFFF" /><rect x={-48} y={-90} width={84} height={86} rx={6} fill={c} /><rect x={-48} y={-90} width={14} height={86} fill={shade(c, 0.78)} /><rect x={-22} y={-66} width={44} height={14} rx={4} fill="#FFFFFF" opacity={0.85} /></G>; } },
  school_bag: { h: 130, draw: (o) => { const c = col(o.c, "#E5484D"); return <G sw={o.sw}><path d="M-22 -122 Q0 -150 22 -122" fill="none" strokeWidth={o.sw * 1.6} /><rect x={-52} y={-124} width={104} height={124} rx={26} fill={c} /><rect x={-36} y={-62} width={72} height={48} rx={12} fill={shade(c, 0.85)} /><path d="M-36 -50 L36 -50" strokeWidth={o.sw * 0.7} /></G>; } },
  coin: { h: 60, draw: (o) => <G sw={o.sw}><g transform={`translate(0 -30) scale(${0.25 + 0.75 * Math.abs(Math.cos(o.t * 2 + o.seed))} 1)`}><circle r={30} fill="#F5C542" /><circle r={21} fill="none" stroke="#C99A1E" strokeWidth={o.sw * 0.9} /><path d="M-8 -14 L-8 14 M8 -14 L8 14" stroke="#C99A1E" strokeWidth={o.sw * 0.9} /></g></G> },
  money: { h: 80, draw: (o) => <G sw={o.sw}>{[0, 1, 2].map((i) => <rect key={i} x={-70 + i * 4} y={-28 - i * 16} width={120} height={28} rx={4} fill="#6CC08A" />)}<rect x={-20} y={-62} width={22} height={30} fill={COL.yellow} />
    <circle cx={74} cy={-18} r={18} fill="#F5C542" /><circle cx={92} cy={-30} r={18} fill="#F5C542" /></G> },
  chest: { h: 160, draw: (o) => <G sw={o.sw}><rect x={-110} y={-110} width={220} height={110} rx={8} fill="#A86E46" /><path d="M-110 -110 Q-110 -170 0 -172 Q110 -170 110 -110 Z" fill="#C2804F" />
    <rect x={-80} y={-172} width={24} height={172} fill="#E9B730" /><rect x={56} y={-172} width={24} height={172} fill="#E9B730" /><rect x={-18} y={-122} width={36} height={40} rx={6} fill="#E9B730" /><circle cx={0} cy={-104} r={6} fill={OL} /></G> },
  sun: { h: 200, sky: true, y: 0.16, light: true, draw: (o) => {
    const rays = Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30 + o.t * 8})`} d="M-14 -88 L0 -122 L14 -88 Z" fill="#FFC93C" />);
    return <G sw={o.sw}><circle r={120} fill="#FFE9A0" opacity={0.35} stroke="none" />{rays}<circle r={74} fill="#FFD84D" />
      <path d="M-30 -8 q8 -10 16 0 M14 -8 q8 -10 16 0 M-26 18 Q0 40 26 18" fill="none" strokeWidth={o.sw * 1.1} /><ellipse cx={-40} cy={14} rx={11} ry={7} fill="#FF9F7A" opacity={0.6} stroke="none" /><ellipse cx={40} cy={14} rx={11} ry={7} fill="#FF9F7A" opacity={0.6} stroke="none" /></G>;
  } },
  surya: { h: 200, sky: true, y: 0.16, light: true, draw: (o) => {   // dignified sun disc for devotional scenes (no cartoon face)
    const rays = Array.from({ length: 16 }, (_, i) => <path key={i} transform={`rotate(${i * 22.5 + o.t * 5})`} d="M-10 -86 L0 -128 L10 -86 Z" fill="#FFC93C" stroke="none" />);
    return <g><circle r={132} fill="#FFE9A0" opacity={0.28} /><circle r={104} fill="#FFE08A" opacity={0.3} />{rays}<circle r={76} fill="#FFD24D" />
      <circle r={60} fill="#FFE27A" /><circle r={46} fill="none" stroke="#F2B630" strokeWidth={3} opacity={0.8} /><circle r={24} fill="#FFF1B8" opacity={0.85} /></g>;
  } },
  moon: { h: 150, sky: true, y: 0.16, light: true, draw: (o) => <G sw={o.sw}><circle r={105} fill="#FFF6C8" opacity={0.16} stroke="none" /><circle r={78} fill="#FFF6C8" opacity={0.14} stroke="none" />
    <path d="M10 -62 A62 62 0 1 0 10 62 A50 62 0 1 1 10 -62 Z" fill="#FFF1B8" /><circle cx={-26} cy={-10} r={8} fill="#F1DE95" stroke="none" /><circle cx={-18} cy={24} r={5} fill="#F1DE95" stroke="none" /></G> },
  stars: { h: 0, sky: true, y: 0.2, light: true, draw: (o) => starField(o.e, o.f, o.seed, 46) },
  star: { h: 120, sky: true, y: 0.3, light: true, draw: (o) => <G sw={o.sw} transform={`rotate(${4 * Math.sin(o.t * 2)}) scale(${1 + 0.05 * Math.sin(o.t * 4)})`}><path d={star5(60, 27)} fill="#FFD84D" /><path d={star5(28, 13)} fill="#FFF3B0" stroke="none" /></G> },
  cloud: { h: 120, sky: true, y: 0.18, drift: 10, draw: (o) => <G sw={o.sw}><Blob cs={[[-72, 0, 46], [0, -26, 62], [72, 0, 48], [-26, 16, 40], [30, 16, 42]]} c="#FFFFFF" sw={o.sw} /></G> },
  rain_cloud: { h: 140, sky: true, y: 0.15, drift: 6, draw: (o) => {
    let d = ""; for (let i = 0; i < 9; i++) { const x = -80 + i * 20, k = ((o.f * 0.06 + i * 0.37) % 1); d += `M${x - k * 10} ${40 + k * 120} l-6 18 `; }
    return <G sw={o.sw}><path d={d} stroke="#7FB2E5" strokeWidth={o.sw * 0.9} /><Blob cs={[[-72, 0, 46], [0, -26, 62], [72, 0, 48], [-26, 16, 40], [30, 16, 42]]} c="#8C97A8" sw={o.sw} /></G>;
  } },
  lightning_bolt: { h: 240, sky: true, y: 0.32, light: true, draw: (o) => <G sw={o.sw}><path d="M-20 -110 L40 -110 L6 -22 L46 -22 L-36 120 L-6 10 L-46 10 Z" fill="#FFE14D" /></G> },
  rainbow: { h: 380, draw: () => <g fill="none" opacity={0.85}>{["#E5484D", "#F28C38", "#F7C948", "#4DB36B", "#3D83DB", "#8A5CD1"].map((c, i) => <path key={i} d={`M${-380 + i * 18} 0 A${380 - i * 18} ${380 - i * 18} 0 0 1 ${380 - i * 18} 0`} stroke={c} strokeWidth={19} />)}</g> },
  bridge: { h: 160, draw: (o) => <G sw={o.sw}><path d="M-380 -150 L380 -150 L380 0 L300 0 Q300 -100 0 -104 Q-300 -100 -300 0 L-380 0 Z" fill="#B9A58C" /><rect x={-390} y={-160} width={780} height={26} rx={6} fill="#9C8A72" />
    {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-372 + i * 92} y={-204} width={14} height={46} fill="#9C8A72" />)}<path d="M-372 -196 L372 -196" strokeWidth={o.sw * 1.6} /></G> },
  river: { h: 130, draw: (o) => {
    let d = ""; for (let i = 0; i < 14; i++) { const x = -760 + ((i * 117 + o.f * 1.5) % 1520), y = 10 + (i % 3) * 30; d += `M${x} ${y} q20 -10 40 0 `; }
    return <G sw={o.sw}><path d="M-800 -20 Q-400 -40 0 -22 Q400 -4 800 -24 L800 120 L-800 120 Z" fill="#5DA9E9" /><path d={d} fill="none" stroke="#D6EEFF" strokeWidth={o.sw * 0.9} /></G>;
  } },
  mountain: { h: 440, draw: (o) => <G sw={o.sw}><path d="M-420 0 L-200 -300 L20 0 Z" fill="#A8B8D8" /><path d="M-320 0 L0 -440 L320 0 Z" fill="#8FA3C8" /><path d="M-82 -328 L0 -440 L82 -328 L44 -340 L20 -312 L-10 -342 L-40 -318 Z" fill="#FFFFFF" /></G> },
  rocket: { h: 320, draw: (o) => {
    const fl = 1 + 0.25 * Math.sin(o.f * 1.3) + 0.15 * Math.sin(o.f * 2.9);
    const flame = (o.moving ?? 0) > 0 || o.text === "on";
    return <G sw={o.sw}>{flame && <g transform={`translate(0 -40) scale(1 ${fl})`}><path d="M-34 0 Q0 150 34 0 Z" fill="#F28C38" /><path d="M-18 0 Q0 90 18 0 Z" fill="#FFE14D" stroke="none" /></g>}
      <path d="M-46 -60 L-90 -20 L-84 -70 L-46 -110 Z M46 -60 L90 -20 L84 -70 L46 -110 Z" fill="#E5484D" /><path d="M-48 -40 L-48 -200 Q-46 -280 0 -320 Q46 -280 48 -200 L48 -40 Z" fill="#F4F4F8" />
      <path d="M-34 -250 Q0 -340 34 -250 Q0 -262 -34 -250 Z" fill="#E5484D" /><circle cx={0} cy={-170} r={26} fill="#7CC4F0" strokeWidth={o.sw * 1.4} /><rect x={-48} y={-58} width={96} height={18} fill="#C9CED6" /></G>;
  } },
  light_bulb: { h: 140, sky: true, y: 0.3, light: true, draw: (o) => {
    const k = 0.5 + 0.5 * Math.sin(o.t * 5);
    return <G sw={o.sw}><circle r={90} fill="#FFF3A0" opacity={0.25 + 0.15 * k} stroke="none" />{Array.from({ length: 8 }, (_, i) => <path key={i} transform={`rotate(${i * 45})`} d={`M0 -70 L0 ${-86 - 8 * k}`} stroke="#FFC93C" strokeWidth={o.sw * 1.4} />)}
      <path d="M-22 30 Q-22 12 -36 -6 Q-50 -26 -42 -46 Q-30 -70 0 -70 Q30 -70 42 -46 Q50 -26 36 -6 Q22 12 22 30 Z" fill="#FFE066" /><rect x={-22} y={30} width={44} height={26} rx={6} fill="#AEB6C0" /><path d="M-22 40 L22 40 M-22 48 L22 48" strokeWidth={o.sw * 0.6} /><path d="M-10 0 Q0 -20 10 0" fill="none" stroke="#F28C38" strokeWidth={o.sw * 0.9} /></G>;
  } },
  trophy: { h: 170, draw: (o) => <G sw={o.sw}><path d="M-58 -150 Q-96 -150 -88 -118 Q-80 -92 -46 -96 M58 -150 Q96 -150 88 -118 Q80 -92 46 -96" fill="none" strokeWidth={o.sw * 2.2} stroke={OL} /><path d="M-58 -150 Q-96 -150 -88 -118 Q-80 -92 -46 -96 M58 -150 Q96 -150 88 -118 Q80 -92 46 -96" fill="none" stroke="#F5C542" strokeWidth={o.sw * 1.1} />
    <path d="M-62 -164 L62 -164 Q62 -80 0 -70 Q-62 -80 -62 -164 Z" fill="#F5C542" /><rect x={-10} y={-72} width={20} height={36} fill="#E0A82E" /><rect x={-50} y={-38} width={100} height={38} rx={6} fill="#5A3A28" /><path d={star5(18, 8)} transform="translate(0 -124)" fill="#FFF3B0" strokeWidth={o.sw * 0.6} /></G> },
  heart: { h: 110, sky: true, y: 0.3, draw: (o) => <G sw={o.sw} transform={`scale(${1 + 0.08 * Math.max(0, Math.sin(o.t * 6))})`}><path d={heartD(60)} fill="#F0506E" /><ellipse cx={-26} cy={-28} rx={10} ry={7} fill="#FFFFFF" opacity={0.6} stroke="none" /></G> },
  signboard: { h: 260, draw: (o) => {
    const txt = o.text ?? "HELLO", fs = 46, bw = Math.max(220, txt.length * fs * 0.6 + 70);
    return <G sw={o.sw}><rect x={-bw / 2 + 30} y={-200} width={14} height={200} fill="#8A5A3B" /><rect x={bw / 2 - 44} y={-200} width={14} height={200} fill="#8A5A3B" />
      <rect x={-bw / 2} y={-270} width={bw} height={100} rx={12} fill={col(o.c, "#F7E2B0")} /><rect x={-bw / 2 + 10} y={-260} width={bw - 20} height={80} rx={8} fill="none" stroke="#C9A36A" strokeWidth={o.sw * 0.6} />
      <text x={0} y={-205} textAnchor="middle" fontFamily={display} fontWeight={800} fontSize={fs} fill={OL} stroke="none">{txt}</text></G>;
  } },
  lamp_post: { h: 400, light: true, draw: (o) => <G sw={o.sw}>{o.night && <><path d="M70 -350 L-10 0 L190 0 Z" fill="#FFE9A0" opacity={0.18} stroke="none" /><circle cx={70} cy={-352} r={60} fill="#FFE9A0" opacity={0.35} stroke="none" /></>}
    <rect x={-8} y={-380} width={16} height={380} fill="#4A5060" /><path d="M0 -376 Q0 -404 40 -400 L70 -396" fill="none" strokeWidth={o.sw * 2.4} /><path d="M0 -376 Q0 -404 40 -400 L70 -396" fill="none" stroke="#4A5060" strokeWidth={o.sw * 1.1} />
    <path d="M46 -396 L94 -396 L84 -364 L56 -364 Z" fill="#4A5060" /><ellipse cx={70} cy={-362} rx={14} ry={7} fill={o.night ? "#FFF3B0" : "#E8EEF4"} /><rect x={-20} y={-12} width={40} height={12} fill="#4A5060" /></G> },
  bench: { h: 130, draw: (o) => <G sw={o.sw}><rect x={-120} y={-130} width={240} height={22} rx={6} fill="#B97A4A" /><rect x={-120} y={-100} width={240} height={14} rx={5} fill="#B97A4A" /><rect x={-128} y={-62} width={256} height={20} rx={6} fill="#C98B5A" />
    <rect x={-110} y={-42} width={14} height={42} fill="#5A6070" /><rect x={96} y={-42} width={14} height={42} fill="#5A6070" /><rect x={-100} y={-108} width={10} height={48} fill="#5A6070" /><rect x={90} y={-108} width={10} height={48} fill="#5A6070" /></G> },
  well: { h: 230, draw: (o) => <G sw={o.sw}><rect x={-84} y={-230} width={14} height={140} fill="#8A5A3B" /><rect x={70} y={-230} width={14} height={140} fill="#8A5A3B" /><rect x={-96} y={-240} width={192} height={16} rx={5} fill="#8A5A3B" />
    <path d="M0 -224 L0 -150" strokeWidth={o.sw * 0.6} /><path d="M-14 -150 L14 -150 L10 -122 L-10 -122 Z" fill="#AEB6C0" />
    <rect x={-92} y={-110} width={184} height={110} rx={8} fill="#C46A4A" /><ellipse cx={0} cy={-110} rx={92} ry={18} fill="#A85A3E" /><ellipse cx={0} cy={-110} rx={70} ry={11} fill="#3A2A30" stroke="none" />
    <path d="M-92 -70 L92 -70 M-92 -34 L92 -34 M-40 -110 L-40 -70 M30 -110 L30 -70 M-10 -70 L-10 -34 M60 -70 L60 -34 M-60 -34 L-60 0 M20 -34 L20 0" strokeWidth={o.sw * 0.55} /></G> },
  cow: { h: 230, draw: (o) => {
    const tl = 10 * Math.sin(o.t * 2.2 + o.seed);
    return <G sw={o.sw}><path d={`M-130 -150 Q-170 -120 ${-160 + tl} -70`} fill="none" strokeWidth={o.sw * 1.4} /><circle cx={-160 + tl} cy={-66} r={10} fill="#5A3A28" />
      {[-100, -60, 60, 100].map((x) => <rect key={x} x={x - 14} y={-100} width={28} height={100} rx={10} fill="#F8F6F1" />)}{[-100, -60, 60, 100].map((x) => <rect key={"h" + x} x={x - 15} y={-16} width={30} height={16} rx={5} fill="#5A3A28" />)}
      <rect x={-140} y={-200} width={270} height={120} rx={56} fill="#F8F6F1" /><path d="M-90 -196 Q-60 -170 -40 -196 Z M20 -150 Q50 -120 80 -150 Q50 -170 20 -150 Z" fill="#8A5A3B" />
      <path d="M110 -230 Q96 -262 112 -270 M168 -230 Q182 -262 166 -270" fill="none" strokeWidth={o.sw * 2.4} /><path d="M110 -230 Q96 -262 112 -270 M168 -230 Q182 -262 166 -270" fill="none" stroke="#F4E7CB" strokeWidth={o.sw * 1.1} />
      <ellipse cx={100} cy={-214} rx={22} ry={12} fill="#F8F6F1" transform="rotate(-20 100 -214)" /><ellipse cx={180} cy={-214} rx={22} ry={12} fill="#F8F6F1" transform="rotate(20 180 -214)" />
      <rect x={104} y={-236} width={72} height={86} rx={32} fill="#F8F6F1" /><rect x={110} y={-180} width={62} height={40} rx={18} fill="#F7B6B0" /><circle cx={128} cy={-162} r={4} fill={OL} /><circle cx={154} cy={-162} r={4} fill={OL} />
      <circle cx={124} cy={-204} r={6} fill={OL} stroke="none" /><circle cx={158} cy={-204} r={6} fill={OL} stroke="none" /></G>;
  } },
  bird: { h: 60, sky: true, y: 0.24, drift: 40, draw: (o) => {
    const w = 22 * Math.sin(o.f * 0.55 + o.seed), c = col(o.c, "#3D83DB");
    return <G sw={o.sw}><path d={`M-6 -4 Q-30 ${-10 - w} -50 ${-6 - w * 1.2}`} fill="none" strokeWidth={o.sw * 2.4} /><path d={`M-6 -4 Q-30 ${-10 - w} -50 ${-6 - w * 1.2}`} fill="none" stroke={c} strokeWidth={o.sw} />
      <ellipse cx={0} cy={0} rx={26} ry={14} fill={c} /><path d="M24 -4 L38 0 L24 4 Z" fill={COL.saffron} /><circle cx={14} cy={-4} r={3} fill={OL} stroke="none" /></G>;
  } },
  kite: { h: 200, sky: true, y: 0.22, draw: (o) => {
    const s2 = 8 * Math.sin(o.t * 1.4 + o.seed), c = col(o.c, "#E5484D");
    return <G sw={o.sw} transform={`rotate(${s2})`}><path d="M0 70 Q-200 260 -420 420" fill="none" stroke="#FFFFFF" strokeWidth={2} strokeOpacity={0.8} />
      <path d={`M0 70 Q${20 + s2} 120 ${-10 - s2} 170`} fill="none" strokeWidth={o.sw * 0.6} /><path d="M0 -80 L60 0 L0 70 L-60 0 Z" fill={c} /><path d="M0 -80 L0 70 M-60 0 L60 0" strokeWidth={o.sw * 0.6} /><path d="M0 -80 L60 0 L0 0 Z" fill={shade(c, 0.85)} strokeWidth={o.sw * 0.6} /></G>;
  } },
  ball: { h: 50, draw: (o) => <G sw={o.sw}><circle cx={0} cy={-24} r={24} fill="#C8323C" /><path d="M-10 -46 Q-2 -24 -10 -2 M10 -46 Q2 -24 10 -2" fill="none" stroke="#FFFFFF" strokeWidth={o.sw * 0.5} strokeDasharray="3 4" /></G> },
  cricket_bat: { h: 200, draw: (o) => <G sw={o.sw}><rect x={-7} y={-200} width={14} height={70} rx={6} fill="#3E4250" /><path d="M-20 -134 L20 -134 L22 -8 Q0 4 -22 -8 Z" fill="#E8C98A" /><path d="M0 -120 L0 -20" stroke="#C9A36A" strokeWidth={o.sw * 0.6} /></G> },
  clock: { h: 150, sky: true, y: 0.25, draw: (o) => <G sw={o.sw}><circle r={70} fill="#FFFFFF" strokeWidth={o.sw * 1.6} />{Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30})`} d="M0 -58 L0 -50" strokeWidth={o.sw * 0.8} />)}
    <path transform={`rotate(${o.t * 30})`} d="M0 6 L0 -52" strokeWidth={o.sw * 0.9} /><path transform={`rotate(${o.t * 2.5 + 120})`} d="M0 6 L0 -34" strokeWidth={o.sw * 1.4} /><circle r={6} fill={COL.red} stroke="none" /></G> },
  gift: { h: 130, draw: (o) => { const c = col(o.c, "#E5484D"); return <G sw={o.sw}><rect x={-60} y={-100} width={120} height={100} rx={6} fill={c} /><rect x={-68} y={-122} width={136} height={30} rx={6} fill={shade(c, 0.88)} /><rect x={-12} y={-122} width={24} height={122} fill={COL.yellow} />
    <path d="M0 -122 Q-50 -170 -40 -130 Q-30 -118 0 -122 Q30 -118 40 -130 Q50 -170 0 -122 Z" fill={COL.yellow} /></G>; } },
  rock: { h: 150, draw: (o) => <G sw={o.sw}><path d="M-120 0 Q-130 -70 -80 -110 Q-30 -150 30 -138 Q100 -126 118 -60 Q126 -20 110 0 Z" fill="#9CA3AF" /><path d="M-60 -100 Q-20 -126 20 -120" fill="none" stroke="#C3C8D0" strokeWidth={o.sw * 1.4} /><path d="M10 -40 L30 -70 L20 -90" fill="none" strokeWidth={o.sw * 0.7} /></G> },
  umbrella: { h: 260, hold: 0, over: true, holdScale: 0.85, arm: [0.26, -0.16], draw: (o) => {
    const c = col(o.c, "#3D83DB");
    return <G sw={o.sw}><path d="M0 0 L0 -230" strokeWidth={o.sw * 1.3} /><path d="M0 10 Q0 30 -18 28" fill="none" strokeWidth={o.sw * 1.3} />
      <path d="M-150 -200 Q-140 -320 0 -326 Q140 -320 150 -200 Q125 -220 100 -200 Q75 -220 50 -200 Q25 -220 0 -200 Q-25 -220 -50 -200 Q-75 -220 -100 -200 Q-125 -220 -150 -200 Z" fill={c} />
      <path d="M0 -326 Q-40 -260 -50 -200 M0 -326 Q40 -260 50 -200" fill="none" stroke={shade(c, 0.75)} strokeWidth={o.sw * 0.8} /></G>;
  } },
  pot: { h: 130, draw: (o) => <G sw={o.sw}><path d="M-30 -118 L30 -118 L26 -100 Q74 -84 70 -44 Q64 0 0 0 Q-64 0 -70 -44 Q-74 -84 -26 -100 Z" fill="#C0683E" /><rect x={-36} y={-126} width={72} height={14} rx={6} fill="#A85A34" />
    <path d="M-62 -56 q15 -12 31 0 t31 0 t31 0 t31 0" fill="none" stroke="#F4E7CB" strokeWidth={o.sw * 0.9} /></G> },
  fire: { h: 160, light: true, draw: (o) => {
    const k = (i: number) => 1 + 0.12 * Math.sin(o.f * 0.9 + i) + 0.08 * Math.sin(o.f * 2.3 + i * 2);
    return <G sw={o.sw}><circle cx={0} cy={-60} r={120} fill="#FFB347" opacity={0.18} stroke="none" /><path d="M-70 -10 L70 -30 M-70 -30 L70 -10" strokeWidth={o.sw * 5} stroke={OL} /><path d="M-70 -10 L70 -30 M-70 -30 L70 -10" strokeWidth={o.sw * 3.4} stroke="#8A5A3B" />
      <path transform={`scale(1 ${k(0)})`} d="M-50 -24 Q-60 -90 -16 -130 Q-20 -90 0 -80 Q4 -130 30 -160 Q30 -100 54 -70 Q60 -40 46 -24 Z" fill="#F28C38" />
      <path transform={`scale(1 ${k(2)})`} d="M-26 -26 Q-30 -70 0 -100 Q0 -66 22 -56 Q30 -36 24 -26 Z" fill="#FFE14D" stroke="none" /></G>;
  } },
  basket: { h: 110, draw: (o) => <G sw={o.sw}><circle cx={-40} cy={-92} r={22} fill={COL.red} /><circle cx={0} cy={-100} r={24} fill={COL.orange} /><circle cx={40} cy={-92} r={22} fill={COL.green} /><circle cx={-18} cy={-80} r={20} fill={COL.yellow} /><circle cx={22} cy={-80} r={20} fill={COL.red} />
    <path d="M-80 -80 L80 -80 L64 0 L-64 0 Z" fill="#C98B4A" /><path d="M-76 -54 L76 -54 M-70 -28 L70 -28" strokeWidth={o.sw * 0.6} /></G> },
  // ── devotional / Mahabharat props ──
  chariot: { h: 720, draw: (o) => <g>{chariotBack(o)}{horses(o)}{chariotFront(o)}</g> },
  horse: { h: 470, draw: (o) => <G sw={o.sw}>{horseEl(0, 0, col(o.c, "#F4F1EA"), o.t, o.seed)}</G> },
  bow: { h: 300, arm: [0.2, 0.86], holdScale: 1, draw: (o) => {
    const d = "M-14 6 Q-30 -2 -24 -14 Q24 -80 12 -150 Q24 -220 -24 -286 Q-30 -298 -14 -306";
    return <G sw={o.sw}>{o.text !== "nostring" && <path d="M-24 -14 L-24 -286" stroke="#F4EBD0" strokeWidth={o.sw * 0.5} fill="none" />}
      <path d={d} fill="none" stroke={OL} strokeWidth={o.sw * 3.2} /><path d={d} fill="none" stroke={col(o.c, "#8A5A2B")} strokeWidth={o.sw * 1.7} />
      <rect x={4} y={-172} width={16} height={44} rx={5} fill={GOLD} strokeWidth={o.sw * 0.6} />
      <circle cx={-14} cy={6} r={o.sw * 1.1} fill={GOLD} stroke="none" /><circle cx={-14} cy={-306} r={o.sw * 1.1} fill={GOLD} stroke="none" /></G>;
  } },
  arrows: { h: 170, draw: (o) => <G sw={o.sw}>{[-24, 4, 30].map((x, i) => { const a = [-14, 4, 18][i]; return <g key={i} transform={`translate(${x} 0) rotate(${a})`}>
    <path d="M0 0 L0 -150" stroke={OL} strokeWidth={o.sw * 1.6} /><path d="M0 0 L0 -150" stroke="#C8964A" strokeWidth={o.sw * 0.7} />
    <path d="M0 -150 L-9 -134 L9 -134 Z M0 -150 L-6 -166 L6 -166 Z" fill={i === 1 ? "#F4EBD0" : "#D8433F"} strokeWidth={o.sw * 0.5} /></g>; })}</G> },
  quiver: { h: 200, draw: (o) => <G sw={o.sw} transform="rotate(-8)">
    {[-10, 0, 10].map((x, i) => <g key={i}><path d={`M${x} -150 L${x} -178`} stroke="#8A6A3A" strokeWidth={o.sw * 0.7} /><path d={`M${x} -178 L${x - 6} -200 L${x + 6} -200 Z`} fill={i === 1 ? "#F4EBD0" : "#D8433F"} strokeWidth={o.sw * 0.5} /></g>)}
    <rect x={-20} y={-160} width={40} height={160} rx={14} fill="#8A5A3B" /><rect x={-20} y={-146} width={40} height={10} fill={GOLD} stroke="none" /><rect x={-20} y={-24} width={40} height={10} fill={GOLD} stroke="none" /></G> },
  conch: { h: 70, hold: 30, draw: (o) => <G sw={o.sw}>
    <path d="M-60 -30 C-40 -52 0 -64 30 -58 C56 -52 66 -30 60 -12 C56 2 30 4 0 -6 C-24 -14 -44 -22 -60 -30 Z" fill="#F6EEDC" />
    <path d="M-8 -8 C14 -2 40 0 52 -10 C44 -20 24 -22 2 -16 Z" fill="#F2B8A8" strokeWidth={o.sw * 0.6} />
    <path d="M28 -54 Q46 -46 44 -32 Q40 -22 30 -26 Q24 -32 32 -38" fill="none" stroke="#C9B48A" strokeWidth={o.sw * 0.7} />
    <path d="M-60 -30 L-46 -40 L-42 -22 Z" fill={GOLD} strokeWidth={o.sw * 0.6} /></G> },
  flute: { h: 30, hold: 0, draw: (o) => <G sw={o.sw}>
    <rect x={0} y={-6} width={200} height={12} rx={6} fill="#D4A35A" />{[46, 64, 82, 100, 118, 136].map((x) => <circle key={x} cx={x} cy={0} r={2.6} fill="#5A3A28" stroke="none" />)}
    <path d="M24 -6 L24 6 M160 -6 L160 6" stroke="#9A6A2E" strokeWidth={o.sw * 0.8} />
    <path d={`M190 6 Q${192 + 4 * Math.sin(o.t * 1.6)} 30 ${188 + 6 * Math.sin(o.t * 1.6)} 52`} fill="none" stroke="#D8263C" strokeWidth={o.sw * 1.1} /><circle cx={190} cy={6} r={5} fill={GOLD} /></G> },
  diya: { h: 50, light: true, draw: (o) => {
    const k = 1 + 0.12 * Math.sin(o.f * 0.7 + o.seed) + 0.06 * Math.sin(o.f * 1.9 + o.seed);
    return <G sw={o.sw}><circle cx={0} cy={-40} r={70} fill="#FFC66B" opacity={0.13} stroke="none" /><circle cx={0} cy={-40} r={38} fill="#FFD98A" opacity={0.22} stroke="none" />
      <path d="M-34 -18 Q-30 0 0 0 Q30 0 34 -18 Q20 -10 0 -10 Q-20 -10 -34 -18 Z" fill={col(o.c, "#C0683E")} /><path d="M-34 -18 Q0 -26 34 -18" fill="none" stroke="#E8956A" strokeWidth={o.sw * 0.8} />
      <g transform={`translate(4 -20) scale(${n1(k * 100) / 100})`}><path d="M0 0 Q-9 -14 0 -34 Q9 -14 0 0 Z" fill="#FFB238" stroke="none" /><path d="M0 -2 Q-4 -10 0 -20 Q4 -10 0 -2 Z" fill="#FFF3B0" stroke="none" /></g></G>;
  } },
  lotus: { h: 90, draw: (o) => { const c = col(o.c, "#F28DB2"), c2 = shade(c, 1.25);
    return <G sw={o.sw}><ellipse cx={0} cy={-6} rx={70} ry={14} fill="#4E9A5A" />
      {[-56, -30, 30, 56].map((a) => <path key={a} transform={`rotate(${a} 0 -14)`} d="M0 -14 Q-20 -50 0 -82 Q20 -50 0 -14 Z" fill={c} />)}
      {[-14, 14].map((a) => <path key={a} transform={`rotate(${a} 0 -14)`} d="M0 -14 Q-18 -52 0 -88 Q18 -52 0 -14 Z" fill={c2} />)}
      <path d="M0 -14 Q-16 -54 0 -92 Q16 -54 0 -14 Z" fill={c2} /></G>; } },
  peacock_feather: { h: 220, hold: 150, draw: (o) => <G sw={o.sw} transform={`rotate(${3 * Math.sin(o.t * 1.2 + o.seed)} 0 0)`}>
    <path d="M0 0 Q6 -90 0 -160" fill="none" stroke="#6E7F3A" strokeWidth={o.sw * 0.9} />
    {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${i * 0.3} ${-60 - i * 14} l${i % 2 ? 22 : -22} -14`} stroke="#6FA34A" strokeWidth={o.sw * 0.5} />)}
    <ellipse cx={0} cy={-180} rx={34} ry={46} fill="#3C9A5F" /><ellipse cx={0} cy={-176} rx={22} ry={31} fill={GOLD} stroke="none" /><ellipse cx={0} cy={-173} rx={16} ry={22} fill="#1D9AA6" stroke="none" /><ellipse cx={0} cy={-170} rx={9} ry={13} fill="#1E3F8F" stroke="none" /></G> },
  garland: { h: 140, draw: (o) => { const out: El[] = []; for (let i = 0; i < 15; i++) { const u = i / 14, x = -60 + 120 * u, y = -140 + 260 * u * (1 - u) * 0.9 + 6; out.push(<circle key={i} cx={n1(x)} cy={n1(y)} r={8} fill={["#F7F3E8", "#E5484D", "#F5A524"][i % 3]} strokeWidth={o.sw * 0.45} />); }
    return <G sw={o.sw}><path d="M-60 -134 Q0 -12 60 -134" fill="none" stroke="#3E8E4E" strokeWidth={o.sw * 0.8} />{out}</G>; } },
  gita: { h: 110, draw: (o) => <G sw={o.sw}>
    <rect x={-56} y={-110} width={112} height={110} rx={8} fill="#F4E7CB" /><rect x={-60} y={-114} width={112} height={110} rx={8} fill={col(o.c, "#9E2B2B")} />
    <rect x={-50} y={-104} width={92} height={90} rx={5} fill="none" stroke={GOLD} strokeWidth={o.sw * 0.7} />
    <text x={-4} y={-50} textAnchor="middle" fontFamily={display} fontWeight={800} fontSize={o.text && o.text.length > 5 ? 20 : 30} fill={GOLD_L} stroke="none">{o.text ?? "गीता"}</text>
    <path d="M-30 -32 L22 -32" stroke={GOLD} strokeWidth={o.sw * 0.6} /></G> },
  scroll: { h: 120, draw: (o) => <G sw={o.sw}>
    <rect x={-50} y={-110} width={100} height={100} fill="#F4E2B8" /><rect x={-60} y={-122} width={120} height={18} rx={9} fill="#B98A4A" /><rect x={-60} y={-16} width={120} height={18} rx={9} fill="#B98A4A" />
    {o.text ? <text x={0} y={-56} textAnchor="middle" fontFamily={display} fontWeight={700} fontSize={22} fill="#5A3A28" stroke="none">{o.text}</text>
      : <path d="M-34 -84 L34 -84 M-34 -66 L28 -66 M-34 -48 L34 -48 M-34 -30 L20 -30" stroke="#C9A36A" strokeWidth={o.sw * 0.6} />}</G> },
  divine_disc: { h: 170, sky: true, y: 0.32, light: true, draw: (o) => {
    const rot = o.t * 50, teeth = Array.from({ length: 24 }, (_, i) => `M${n1(Math.cos((i / 24) * TAU) * 62)} ${n1(Math.sin((i / 24) * TAU) * 62)} L${n1(Math.cos(((i + 0.5) / 24) * TAU) * 78)} ${n1(Math.sin(((i + 0.5) / 24) * TAU) * 78)} L${n1(Math.cos(((i + 1) / 24) * TAU) * 62)} ${n1(Math.sin(((i + 1) / 24) * TAU) * 62)}`).join(" ");
    return <g><circle r={130} fill="#FFE9A0" opacity={0.14} /><circle r={95} fill="#FFE9A0" opacity={0.22} />
      <g transform={`rotate(${n1(rot % 360)})`}><path d={teeth + " Z"} fill="#FFD46B" stroke="#E9A23B" strokeWidth={2} /><circle r={62} fill="#FFE08A" stroke="#E9A23B" strokeWidth={3} />
        <circle r={42} fill="none" stroke="#F5B942" strokeWidth={5} />{Array.from({ length: 8 }, (_, i) => <path key={i} transform={`rotate(${i * 45})`} d="M0 -14 L0 -40" stroke="#F5B942" strokeWidth={4} />)}<circle r={14} fill="#FFF6D0" /></g></g>;
  } },
  crown: { h: 90, draw: (o) => <G sw={o.sw}><path d="M-54 0 L-60 -56 L-30 -36 L-14 -72 L0 -92 L14 -72 L30 -36 L60 -56 L54 0 Z" fill={GOLD} /><path d="M-56 -10 L56 -10" stroke={GOLD_D} strokeWidth={o.sw * 0.8} /><circle cx={0} cy={-42} r={9} fill="#D8263C" /><circle cx={-34} cy={-20} r={6} fill="#2F8F7A" /><circle cx={34} cy={-20} r={6} fill="#2F8F7A" /></G> },
  throne: { h: 360, draw: (o) => { const c = col(o.c, "#8E2C3A");
    return <G sw={o.sw}>
      <path d="M-110 -115 L-110 -300 Q-110 -360 0 -372 Q110 -360 110 -300 L110 -115 Z" fill={GOLD} /><path d="M-86 -125 L-86 -290 Q-86 -336 0 -346 Q86 -336 86 -290 L86 -125 Z" fill={c} />
      <path d="M0 -372 L0 -400" stroke={GOLD_D} strokeWidth={o.sw * 1.4} /><circle cx={0} cy={-404} r={10} fill={GOLD} />
      <rect x={-136} y={-130} width={272} height={30} rx={10} fill={GOLD} /><rect x={-120} y={-128} width={240} height={18} rx={8} fill={c} />
      <rect x={-150} y={-200} width={34} height={100} rx={12} fill={GOLD} /><rect x={116} y={-200} width={34} height={100} rx={12} fill={GOLD} />
      <path d="M-126 -100 L-116 0 L-96 0 L-100 -100 Z M126 -100 L116 0 L96 0 L100 -100 Z" fill={GOLD_D} /><rect x={-120} y={-100} width={240} height={30} fill={GOLD_D} /></G>; } },
  mace: { h: 230, hold: 40, arm: [0.3, 0.56], holdScale: 0.95, draw: (o) => <G sw={o.sw}>
    <rect x={-7} y={-150} width={14} height={150} rx={6} fill="#8A5A3B" /><rect x={-10} y={-24} width={20} height={14} rx={4} fill={GOLD} />
    <ellipse cx={0} cy={-190} rx={40} ry={46} fill={col(o.c, GOLD)} /><path d="M-38 -190 L38 -190 M0 -236 L0 -144 M-26 -222 L26 -158 M26 -222 L-26 -158" stroke={GOLD_D} strokeWidth={o.sw * 0.6} />
    <path d="M0 -236 L-8 -252 L0 -266 L8 -252 Z" fill={GOLD} /></G> },
  spear: { h: 420, hold: 150, arm: [0.32, 0.6], holdScale: 0.9, draw: (o) => <G sw={o.sw}>
    <rect x={-5} y={-380} width={10} height={380} rx={4} fill="#8A5A3B" /><path d="M0 -440 L-14 -384 L0 -376 L14 -384 Z" fill="#C9CED6" />
    <path d={`M-4 -372 q${-10 + 4 * Math.sin(o.t * 2)} 16 ${-6 + 4 * Math.sin(o.t * 2)} 34`} fill="none" stroke="#D8433F" strokeWidth={o.sw * 1.2} /></G> },
  flag: { h: 400, draw: (o) => { const w = (k: number) => 10 * Math.sin(o.t * 2.4 + k + o.seed);
    return <G sw={o.sw}><rect x={-6} y={-400} width={12} height={400} fill={GOLD_D} /><circle cx={0} cy={-404} r={9} fill={GOLD} />
      <path d={`M6 -392 Q70 ${-404 + w(0)} 150 ${-372 + w(1)} Q80 ${-352 + w(2)} 6 -320 Z`} fill={col(o.c, "#F08A24")} /></G>; } },
  lamp_stand: { h: 260, light: true, draw: (o) => { const fl = (i: number) => 1 + 0.12 * Math.sin(o.f * 0.8 + i * 2 + o.seed);
    return <G sw={o.sw}>{[-44, 0, 44].map((x, i) => <circle key={"g" + i} cx={x} cy={-236 + (i === 1 ? -20 : 0)} r={46} fill="#FFC66B" opacity={0.16} stroke="none" />)}
      <path d="M-40 0 L40 0 L22 -22 L-22 -22 Z" fill={GOLD_D} /><rect x={-7} y={-226} width={14} height={206} fill={GOLD} />
      <path d="M-58 -214 Q0 -192 58 -214 M-40 -150 Q0 -136 40 -150" fill="none" stroke={GOLD} strokeWidth={o.sw * 1.6} />
      {[-58, 0, 58].map((x, i) => { const y = i === 1 ? -246 : -220; return <g key={i}><path d={`M${x - 14} ${y + 8} Q${x} ${y + 18} ${x + 14} ${y + 8} Z`} fill={GOLD_D} />
        <g transform={`translate(${x} ${y + 6}) scale(${n1(fl(i) * 100) / 100})`}><path d="M0 0 Q-8 -12 0 -28 Q8 -12 0 0 Z" fill="#FFB238" stroke="none" /><path d="M0 -2 Q-3 -9 0 -16 Q3 -9 0 -2 Z" fill="#FFF3B0" stroke="none" /></g></g>; })}</G>; } },
  exam_paper: { h: 130, hold: 60, draw: (o) => <G sw={o.sw}><rect x={-46} y={-130} width={92} height={124} rx={4} fill="#FBFBF6" />
    {o.text ? <text x={0} y={-104} textAnchor="middle" fontFamily={display} fontWeight={800} fontSize={16} fill="#3A3F4E" stroke="none">{o.text}</text> : <rect x={-30} y={-116} width={60} height={8} rx={3} fill="#9AA3B2" stroke="none" />}
    {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M-34 ${-92 + i * 14} L${i % 2 ? 22 : 34} ${-92 + i * 14}`} stroke="#B9C0CC" strokeWidth={o.sw * 0.5} />)}</G> },
  alarm_clock: { h: 110, draw: (o) => <G sw={o.sw}>
    <path d="M-34 -6 L-44 6 M34 -6 L44 6" strokeWidth={o.sw * 1.4} /><circle cx={-34} cy={-88} r={16} fill={col(o.c, "#E5484D")} /><circle cx={34} cy={-88} r={16} fill={col(o.c, "#E5484D")} />
    <circle cx={0} cy={-50} r={48} fill={col(o.c, "#E5484D")} /><circle cx={0} cy={-50} r={38} fill="#FFFFFF" />
    <path transform={`rotate(${n1((o.t * 36) % 360)} 0 -50)`} d="M0 -50 L0 -80" strokeWidth={o.sw * 0.8} /><path transform={`rotate(${n1((o.t * 3 + 200) % 360)} 0 -50)`} d="M0 -50 L0 -70" strokeWidth={o.sw * 1.3} />
    <circle cx={0} cy={-50} r={4} fill={OL} /></G> },
};

function starField(e: Env | null, f: number, seed: number, n: number): El {
  if (!e) return null;
  const r = rng(seed + 77); const out: El[] = [];
  const top = e.vb.y, bot = e.GY - 230;
  for (let i = 0; i < n; i++) {
    const x = e.vb.x + r() * e.vb.w, y = top + r() * Math.max(60, bot - top), s = 5 + r() * 9, ph = r() * TAU;
    const k = 0.55 + 0.45 * Math.sin(f * 0.12 + ph);
    out.push(<path key={i} d={spark4(s * (0.7 + 0.3 * k))} transform={`translate(${n1(x)} ${n1(y)})`} fill="#FFF6C8" opacity={0.5 + 0.5 * k} />);
  }
  return <g>{out}</g>;
}

/* ═════════ DEVOTIONAL DRAWING HELPERS (chariot, horses, armies, skies) ═════════ */
function horseEl(x: number, y: number, fill: string, t: number, seed: number, k = 0): El {
  const far = shade(fill, 0.86), mane = shade(fill, 0.9), tl = 4 * Math.sin(t * 1.3 + seed), hb = 3 * Math.sin(t * 0.9 + seed * 0.7);
  return <g key={`h${k}`} transform={`translate(${n1(x)} ${n1(y)})`}>
    <Limb pts={[[-122, -200], [-142, -110], [-124, -8]]} w={22} c={far} /><Limb pts={[[150, -200], [160, -104], [150, -8]]} w={22} c={far} />
    <g transform={`rotate(${n1(tl)} -196 -262)`}><path d="M-196 -262 C-238 -250 -252 -188 -240 -116 C-226 -146 -214 -192 -196 -232 Z" fill={mane} /></g>
    <Limb pts={[[-150, -210], [-172, -112], [-152, -8]]} w={24} c={fill} /><Limb pts={[[118, -200], [126, -104], [120, -8]]} w={24} c={fill} />
    {[-152, 120].map((hx) => <rect key={hx} x={hx - 14} y={-14} width={28} height={14} rx={4} fill="#5A4A40" />)}
    <g transform={`translate(0 ${n1(hb * 0.3)})`}>
      <path d="M-196 -270 C-150 -300 -40 -292 60 -300 C110 -330 150 -380 196 -430 L214 -452 L224 -428 C262 -404 292 -372 300 -350 C306 -332 292 -318 276 -320 C250 -326 226 -336 200 -330 C180 -300 176 -270 170 -236 C166 -206 150 -190 120 -186 C40 -176 -60 -176 -120 -186 C-170 -192 -206 -214 -210 -244 Z" fill={fill} />
      <path d="M50 -302 C104 -334 146 -384 192 -432 L178 -440 C134 -398 96 -352 36 -310 Z" fill={mane} />
      <path d="M176 -250 Q120 -298 64 -300 M226 -404 Q246 -372 280 -338" fill="none" stroke="#B5452F" strokeWidth={7} />
      <circle cx={258} cy={-392} r={5.5} fill="#2A1E26" stroke="none" />
      <path d="M210 -446 Q196 -474 204 -496 Q214 -474 218 -448 Z" fill="#F08A24" />
    </g>
  </g>;
}
function horses(o: PO, ox = 580): El {
  const sh = (i: number) => shade("#F4F1EA", 1 - i * 0.045);
  return <G sw={o.sw}>
    <path d="M250 -250 Q480 -280 760 -300" fill="none" stroke={OL} strokeWidth={18} strokeLinecap="round" /><path d="M250 -250 Q480 -280 760 -300" fill="none" stroke="#6B3A22" strokeWidth={10} strokeLinecap="round" />
    {[3, 2, 1, 0].map((i) => horseEl(ox + i * 52, -i * 16, sh(i), o.t, o.seed + i * 3, i))}
    <path d={[0, 1, 2, 3].map((i) => `M250 -372 Q${430 + i * 40} ${-330 - i * 10} ${ox + 286 + i * 52} ${-336 - i * 16}`).join(" ")} fill="none" stroke="#5A3A28" strokeWidth={2.4} />
  </G>;
}
function chariotBack(o: PO): El {
  const w = (k: number) => 14 * Math.sin(o.t * 2.1 + k);
  return <G sw={o.sw}>
    <rect x={-258} y={-884} width={14} height={660} fill={GOLD_D} /><circle cx={-251} cy={-892} r={12} fill={GOLD} />
    <path d={`M-244 -876 Q-160 ${-890 + w(0)} -40 ${-846 + w(1)} Q-150 ${-818 + w(2)} -244 -776 Z`} fill={col(o.c === "plain" ? undefined : o.c, "#F08A24")} />
    <rect x={240} y={-384} width={14} height={160} fill={GOLD_D} />
    <rect x={-268} y={-246} width={536} height={24} rx={8} fill="#7A3E2A" />
  </G>;
}
function chariotFront(o: PO): El {
  const ring = "M-175 0 a175 175 0 1 0 350 0 a175 175 0 1 0 -350 0 Z M-148 0 a148 148 0 1 1 296 0 a148 148 0 1 1 -296 0 Z";
  return <G sw={o.sw}>
    <path d="M-262 -226 L-262 -332 Q-256 -352 -232 -350 Q-20 -336 170 -350 Q246 -356 276 -412 Q296 -392 290 -356 Q282 -300 262 -226 Z" fill="#8E2C2C" />
    <path d="M-246 -334 Q-20 -320 170 -334 Q236 -340 268 -392" fill="none" stroke={GOLD} strokeWidth={6} />
    <rect x={-262} y={-250} width={524} height={16} fill={GOLD} />
    {[-196, -76, 44, 160].map((x) => <g key={x}><circle cx={x} cy={-292} r={17} fill={GOLD} /><circle cx={x} cy={-292} r={7} fill="#C0473A" stroke="none" /></g>)}
    <g transform="translate(-40 -175)">
      <path d={ring} fill="#6B3A22" fillRule="evenodd" />
      <path d={Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * TAU; return `M${n1(Math.cos(a) * 26)} ${n1(Math.sin(a) * 26)} L${n1(Math.cos(a) * 150)} ${n1(Math.sin(a) * 150)}`; }).join(" ")} stroke="#6B3A22" strokeWidth={11} />
      <circle r={162} fill="none" stroke={GOLD} strokeWidth={4} /><circle r={30} fill={GOLD} /><circle r={11} fill="#6B3A22" />
    </g>
  </G>;
}
/** a row of an army seen from afar: helmets, spears, a few flags and elephants, as 3 cheap paths */
function armyRow(x0: number, x1: number, y: number, k: number, c: string, flagC: string, seed: number, dir: number): El {
  const r = rng(seed), sp = 15 * k, n = Math.ceil((x1 - x0) / sp);
  let d = `M${n1(x0)} ${n1(y + 46 * k)}`, sticks = "", flags = "";
  const eles: El[] = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + i * sp, hh = (r() * 7 - 3.5) * k;
    d += ` L${n1(x)} ${n1(y + hh)} a${n1(6.5 * k)} ${n1(7 * k)} 0 0 1 ${n1(13 * k)} 0`;
    if (r() < 0.38) sticks += `M${n1(x + 6 * k)} ${n1(y + hh)} L${n1(x + 6 * k + dir * 5 * k)} ${n1(y - (36 + r() * 34) * k)} `;
    if (r() < 0.05) { const fx = x + 6 * k, fy = y - (78 + r() * 20) * k; sticks += `M${n1(fx)} ${n1(y)} L${n1(fx)} ${n1(fy)} `; flags += `M${n1(fx)} ${n1(fy)} L${n1(fx + dir * 30 * k)} ${n1(fy + 9 * k)} L${n1(fx)} ${n1(fy + 18 * k)} Z `; }
    if (r() < 0.025) eles.push(<path key={i} d={`M${n1(x - 30 * k)} ${n1(y + 30 * k)} Q${n1(x - 34 * k)} ${n1(y - 40 * k)} ${n1(x)} ${n1(y - 44 * k)} Q${n1(x + 34 * k)} ${n1(y - 40 * k)} ${n1(x + 32 * k)} ${n1(y + 30 * k)} Z`} fill={c} />);
  }
  d += ` L${n1(x1)} ${n1(y + 46 * k)} Z`;
  return <g><path d={sticks} stroke={c} strokeWidth={2.4 * k} fill="none" />{eles}<path d={d} fill={c} /><path d={flags} fill={flagC} /></g>;
}
type BPal = { far: string; mid: string; near: string; g0: string; g1: string; haze: string; hills: string };
const BPALS: Record<string, BPal> = {
  dawn: { far: "#B48C8E", mid: "#8C6470", near: "#5E4252", g0: "#DDA87E", g1: "#B07A56", haze: "#F8D9B6", hills: "#C9A0A8" },
  day: { far: "#B8A78E", mid: "#8E7A62", near: "#5E4E3E", g0: "#E4C48E", g1: "#C29A64", haze: "#F6E6C6", hills: "#C8B8A0" },
  evening: { far: "#9A6E86", mid: "#6E4A66", near: "#46304A", g0: "#C98A64", g1: "#8E5A48", haze: "#F6BE90", hills: "#A87090" },
  night: { far: "#4A5280", mid: "#363C66", near: "#252A4A", g0: "#3A3A5E", g1: "#262840", haze: "#8C93C8", hills: "#3E4878" },
  sil: { far: "#7A4C6C", mid: "#4A2A4C", near: "#2A1734", g0: "#2C1830", g1: "#150B1A", haze: "#F2A66A", hills: "#8A5470" },
};
const bpal = (e: Env) => (e.sil ? BPALS.sil : BPALS[e.time] ?? BPALS.day);
/** calm-style skies (top → horizon); silhouette skies are drawn by the scene itself */
const DSKY: Record<string, string[]> = {
  dawn: ["#7F84C0", "#E7A7A6", "#FCDDB0"], day: ["#A9CBE0", "#DCE6E2", "#F6E5C6"],
  evening: ["#433676", "#B65E7C", "#F29A62", "#FAD08C"], night: ["#0E1434", "#1E2A5E", "#34437E"],
};
const SILSKY: Record<string, string[]> = {
  evening: ["#1A1540", "#47296A", "#B04E6A", "#F2884E", "#FDC870"], dawn: ["#1E234E", "#5E4484", "#DE7F7C", "#FFD49A"],
  day: ["#4E3F86", "#C2607A", "#F49A60", "#FDD08A"], night: ["#060A1E", "#18194A", "#3A2C6A", "#6A3E7A"],
};
const tk = (e: Env) => (e.time in DSKY ? e.time : "day");
function gradV(id: string, stops: string[], y0?: number, y1?: number): El {
  return <linearGradient id={id} x1="0" y1={y0 ?? 0} x2="0" y2={y1 ?? 1} gradientUnits={y0 !== undefined ? "userSpaceOnUse" : "objectBoundingBox"}>
    {stops.map((c, i) => <stop key={i} offset={stops.length > 1 ? i / (stops.length - 1) : 0} stopColor={c} />)}</linearGradient>;
}
const bigRect = (e: Env, fill: string, y0?: number, y1?: number, op?: number) => {
  const a = y0 ?? e.vb.y - 400, b2 = y1 ?? e.vb.y + e.vb.h + 400;
  return <rect x={e.vb.x - 400} y={n1(a)} width={e.vb.w + 800} height={n1(b2 - a)} fill={fill} opacity={op} />;
};
/** sky gradient from the top of the frame to the horizon line hz */
function skyFill(e: Env, id: string, hz: number, stops?: string[]): El {
  const st = stops ?? (e.sil ? SILSKY[tk(e)] ?? SILSKY.evening : DSKY[tk(e)]);
  return <><defs>{gradV(e.uid + id, st, e.vb.y, hz)}</defs>{bigRect(e, `url(#${e.uid + id})`)}</>;
}
function sunDisk(x: number, y: number, r: number, c = "#FFE6A6", glow = "#FFD27A", key = "sd"): El {
  return <g key={key}><circle cx={x} cy={y} r={r * 2.4} fill={glow} opacity={0.1} /><circle cx={x} cy={y} r={r * 1.6} fill={glow} opacity={0.16} /><circle cx={x} cy={y} r={r * 1.18} fill={glow} opacity={0.3} /><circle cx={x} cy={y} r={r} fill={c} /></g>;
}
const moonDisk = (x: number, y: number, r: number, key = "md") => sunDisk(x, y, r, "#FBF6E6", "#E8ECFF", key);
/** silhouette colours: the figure (sd) is one dark ink, the rim copy behind it (rim) is warm light; open strokes stay open */
const SIL_INK = "#140C1C", SIL_RIM = "#FFC98A";
const SIL_CSS = (uid: string) => `.${uid}sd, .${uid}sd * { fill: ${SIL_INK} !important; stroke: ${SIL_INK} !important; }
.${uid}rim, .${uid}rim * { fill: ${SIL_RIM} !important; stroke: ${SIL_RIM} !important; }
.${uid}sd [fill="none"], .${uid}rim [fill="none"] { fill: none !important; }
.${uid}sd text, .${uid}rim text { display: none; }`;
/** silhouette treatment for a figure (dark fill + a thin rim of light on the side that faces the sun) */
function silFig(e: Env, el: El, x: number, key: string): El {
  if (!e.sil) return <g key={key}>{el}</g>;
  const dx = x < e.sunX ? 4.5 : -4.5;
  return <g key={key}><g className={`${e.uid}rim`} transform={`translate(${dx} -3)`}>{el}</g><g className={`${e.uid}sd`}>{el}</g></g>;
}
function battlefield(e: Env, hz: number, rows: number, gap: [number, number]): El {
  const P = bpal(e), s = e.lay.wide ? 1 : 0.85, L0 = e.vb.x - 60, R1 = e.vb.x + e.vb.w + 60, gl = e.X(gap[0]), gr = e.X(gap[1]);
  const rowsEl: El[] = [];
  const rowDef: [number, number, string][] = [[0, 0.55, P.far], [24, 0.8, P.mid], [58, 1.1, P.near]];
  rowDef.slice(0, rows).forEach(([dy, k, c], i) => {
    rowsEl.push(<g key={"l" + i}>{armyRow(L0, gl - i * 40, hz + dy * s, k * s, c, e.sil ? c : "#E9A23B", e.seed + 11 + i, 1)}</g>);
    rowsEl.push(<g key={"r" + i}>{armyRow(gr + i * 40, R1, hz + dy * s, k * s, c, e.sil ? c : "#C0473A", e.seed + 31 + i, -1)}</g>);
  });
  const hz2 = hz + 50 * s;
  const drift = (i: number) => ((e.t * (8 + i * 3) + i * 400) % (e.vb.w + 1200)) - 600;
  return <g>
    <defs>{gradV(e.uid + "bg", [P.g0, P.g1], hz, e.vb.y + e.vb.h)}<radialGradient id={e.uid + "hz"}><stop offset="0" stopColor={P.haze} stopOpacity={0.7} /><stop offset="1" stopColor={P.haze} stopOpacity={0} /></radialGradient></defs>
    {hills(e, hz + 6, 46, P.hills, e.seed + 3, 7)}
    {bigRect(e, `url(#${e.uid}bg)`, hz)}
    {rowsEl}
    {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={n1(e.vb.x + drift(i))} cy={n1(hz2 + (i % 2) * 30)} rx={520} ry={70} fill={`url(#${e.uid}hz)`} />)}
  </g>;
}

/* ═════════ SETTINGS (backgrounds) ═════════ */
type Env = {
  f: number; t: number; lay: { W: number; H: number; wide: boolean; tall: boolean; feed: boolean; square: boolean };
  vb: { x: number; y: number; w: number; h: number }; X: (x: number) => number; GY: number; ss: number; cs: number;
  time: string; weather: string; wind: number; night: boolean; evening: boolean; storm: boolean; seed: number; bare: boolean; uid: string;
  style: string; calm: boolean; sil: boolean; sunX: number; opt: any; at?: (o: any, def: number) => number; // opt = the scene's v (setting options)
};
/** tinted: the setting paints its own time-of-day palette (no extra night/evening overlay) · silSafe: draws its own silhouette version
 *  charY / charS / place: where characters stand (e.g. on the chariot floor), their size factor, and how x maps to the world */
type SetOut = { back: El; lights?: El; front?: El; ownSky?: boolean; indoor?: boolean; tinted?: boolean; silSafe?: boolean; charY?: number; charS?: number; place?: (x: number) => number };
const put = (e: Env, id: string, x: number, y: number, s: number, o: Partial<PO> = {}, key?: string) => {
  const pr = PROPS[id]; if (!pr) return null;
  return <g key={key ?? `${id}${Math.round(x)}_${Math.round(y)}`} transform={`translate(${n1(x)} ${n1(y)}) scale(${n1(s * 1000) / 1000})`}>
    {pr.draw({ sw: SWB / s, t: e.t, f: e.f, night: e.night, wind: e.wind, seed: hash(id + Math.round(x)), e, ...o })}</g>;
};
const ground = (e: Env, c: string, top = e.GY - 70) => <rect x={e.vb.x - 400} y={top} width={e.vb.w + 800} height={e.vb.y + e.vb.h - top + 400} fill={c} />;
const wallRect = (e: Env, c: string, bottom = e.GY - 70) => <rect x={e.vb.x - 400} y={e.vb.y - 400} width={e.vb.w + 800} height={bottom - e.vb.y + 400} fill={c} />;
function hills(e: Env, base: number, amp: number, c: string, seed: number, n = 6, sw = 0): El {
  const r = rng(seed); const x0 = -400, x1 = 2320, st = (x1 - x0) / n;
  const pts: Pt[] = []; for (let i = 0; i <= n; i++) pts.push([x0 + i * st, base - amp * (0.45 + 0.55 * r())]);
  let d = `M${x0} ${base + 600} L${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < n; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; d += ` Q${pts[i][0]} ${pts[i][1]} ${mx} ${my}`; }
  d += ` L${x1} ${pts[n][1]} L${x1} ${base + 600} Z`;
  return <path d={d} fill={c} stroke={sw ? OL : "none"} strokeWidth={sw} />;
}
function clouds(e: Env, n: number, seed: number, dark = false): El {
  const r = rng(seed); const out: El[] = [];
  const top = e.vb.y + 40, span = Math.max(200, e.GY - 380 - top);
  for (let i = 0; i < n; i++) {
    const x0 = r() * 2600 - 340, y = top + r() * span, s = 0.55 + r() * 0.5, sp = 6 + r() * 10;
    const x = ((x0 + e.t * sp) % 2600) - 340;
    out.push(put(e, dark ? "rain_cloud" : "cloud", x, y, s * (dark ? 1.3 : 1), {}, `cl${i}`));
  }
  return <g opacity={e.night ? 0.55 : 1}>{out}</g>;
}
const skyWindow = (e: Env) => (e.night ? "#22305E" : e.evening ? "#F5A86C" : e.storm ? "#8C99A8" : "#9ED8F5");
const outdoor = (e: Env, nClouds = 3) => <>{!e.storm && clouds(e, nClouds, e.seed + 5)}{e.storm || e.weather === "rain" ? clouds(e, 6, e.seed + 9, true) : null}</>;
const nightStars = (e: Env) => (e.night && !e.storm ? starField(e, e.f, e.seed, 40) : null);
const trees = (e: Env, xs: number[], y: number, s: number, c?: string) => <>{xs.map((x, i) => put(e, "tree", e.X(x), y, s * e.ss * (0.9 + 0.2 * ((i * 7) % 3) / 2), c ? { c } : {}, `tr${i}`))}</>;

function buildingRow(e: Env, y: number, s: number, seed: number): El {
  const cs = ["#F2B8A0", "#9DB7D5", "#F7D98B", "#B9E3C6", "#D9C2F0", "#F4C7D9"]; const r = rng(seed); const out: El[] = [];
  for (let i = 0; i < 7; i++) out.push(put(e, "building", e.X(-0.04 + i * 0.18), y, s * e.ss * (0.7 + 0.3 * r()), { c: cs[i % cs.length] }, `bd${i}`));
  return <>{out}</>;
}
function skyline(e: Env, y: number, c: string, seed: number): El {
  const r = rng(seed); let d = `M-400 ${y}`; let x = -400;
  while (x < 2320) { const w = 60 + r() * 110, h = 90 + r() * 260; d += ` L${x} ${y - h} L${x + w} ${y - h}`; x += w; }
  d += ` L2320 ${y} Z`; return <path d={d} fill={c} />;
}
const curtainPleats = (x: number, y0: number, y1: number, w: number, c: string, dir: number) => {
  const n = 5, out: El[] = [];
  for (let i = 0; i < n; i++) out.push(<rect key={i} x={x + (dir > 0 ? i : -i - 1) * (w / n)} y={y0} width={w / n} height={y1 - y0} fill={i % 2 ? shade(c, 0.82) : c} stroke="none" />);
  return <g>{out}<rect x={dir > 0 ? x : x - w} y={y0} width={w} height={y1 - y0} fill="none" stroke={OL} strokeWidth={5} /></g>;
};

export const SETTINGS: Record<string, (e: Env) => SetOut> = {
  village: (e) => ({ back: <>
    {outdoor(e)}
    {hills(e, e.GY - 170, 130, "#A9D9A0", e.seed + 1)}{hills(e, e.GY - 70, 100, "#8ACB7D", e.seed + 2, 5)}
    {ground(e, "#8BCB6B")}
    <path d={`M${e.X(0.42)} ${e.GY - 70} Q${e.X(0.5)} ${e.GY + 20} ${e.X(0.34)} ${e.vb.y + e.vb.h + 60} L${e.X(0.66)} ${e.vb.y + e.vb.h + 60} Q${e.X(0.6)} ${e.GY + 20} ${e.X(0.5)} ${e.GY - 70} Z`} fill="#DCC294" />
    {put(e, "hut", e.X(0.27), e.GY - 95, 0.5 * e.ss)}{put(e, "well", e.X(0.62), e.GY - 92, 0.45 * e.ss)}
    {put(e, "hut", e.X(0.07), e.GY - 50, 0.82 * e.ss)}{put(e, "bush", e.X(0.4), e.GY - 80, 0.55 * e.ss)}
    {put(e, "banyan_tree", e.X(0.86), e.GY - 50, 0.9 * e.ss)}{put(e, "flowers", e.X(0.18), e.GY + 70, 0.8)}
  </>, lights: nightStars(e) }),
  tea_stall: (e) => ({ back: <>
    {outdoor(e)}
    {hills(e, e.GY - 170, 120, "#A9D9A0", e.seed + 3)}{ground(e, "#8BCB6B", e.GY - 120)}
    <rect x={e.vb.x - 400} y={e.GY - 70} width={e.vb.w + 800} height={170} fill="#DCC294" />
    {put(e, "hut", e.X(0.2), e.GY - 120, 0.45 * e.ss)}{put(e, "hut", e.X(0.4), e.GY - 125, 0.38 * e.ss)}{put(e, "tree", e.X(0.03), e.GY - 70, 0.95 * e.ss)}
    {put(e, "tea_stall", e.X(0.77), e.GY - 50, 0.95 * e.ss)}{put(e, "pot", e.X(0.95), e.GY - 30, 0.6 * e.ss)}
  </>, lights: nightStars(e) }),
  city_street: (e) => ({ back: <>
    {outdoor(e, 2)}
    {skyline(e, e.GY - 90, "#B9CFE8", e.seed + 4)}
    {buildingRow(e, e.GY - 80, 0.92, e.seed + 5)}
    <rect x={e.vb.x - 400} y={e.GY - 90} width={e.vb.w + 800} height={130} fill="#D4CCC0" />
    <path d={Array.from({ length: 30 }, (_, i) => `M${-400 + i * 100} ${e.GY - 90} L${-430 + i * 100} ${e.GY + 40}`).join(" ")} stroke="#BDB4A6" strokeWidth={3} />
    <rect x={e.vb.x - 400} y={e.GY + 40} width={e.vb.w + 800} height={16} fill="#9A948C" />
    <rect x={e.vb.x - 400} y={e.GY + 56} width={e.vb.w + 800} height={e.vb.y + e.vb.h - e.GY + 400} fill="#5B5F6B" />
    <path d={Array.from({ length: 26 }, (_, i) => `M${-400 + i * 110} ${e.GY + 150} l60 0`).join(" ")} stroke="#F4F4F4" strokeWidth={10} />
  </>, lights: <>{nightStars(e)}{put(e, "lamp_post", e.X(0.3), e.GY - 84, 0.85 * e.ss)}{put(e, "lamp_post", e.X(0.76), e.GY - 84, 0.85 * e.ss)}</> }),
  classroom: (e) => ({ indoor: true, back: <>
    {wallRect(e, "#F6E7C8")}<rect x={e.vb.x - 400} y={e.GY - 250} width={e.vb.w + 800} height={180} fill="#E2C49A" /><rect x={e.vb.x - 400} y={e.GY - 256} width={e.vb.w + 800} height={12} fill="#C9A36A" />
    {ground(e, "#C8996A")}
    <path d={Array.from({ length: 8 }, (_, i) => `M${e.vb.x - 400} ${e.GY - 30 + i * 60} L${e.vb.x + e.vb.w + 400} ${e.GY - 30 + i * 60}`).join(" ")} stroke="#B3865A" strokeWidth={3} />
    <g transform={`translate(${e.X(0.1)} 250) scale(${e.ss})`}><rect x={-100} y={0} width={200} height={240} rx={6} fill={skyWindow(e)} stroke={OL} strokeWidth={6} /><path d="M0 0 L0 240 M-100 120 L100 120" stroke={OL} strokeWidth={6} /><rect x={-112} y={236} width={224} height={14} rx={4} fill="#C9A36A" stroke={OL} strokeWidth={4} /></g>
    {!e.bare && <g transform={`translate(${e.X(0.5)} 0) scale(${e.ss} 1)`}>
      <rect x={-390} y={196} width={780} height={370} rx={10} fill="#A8794E" stroke={OL} strokeWidth={6} /><rect x={-372} y={214} width={744} height={334} fill="#2F5D50" />
      <text x={-320} y={300} fontFamily={display} fontWeight={700} fontSize={64} fill="#F4F1E8" opacity={0.85}>A B C</text>
      <text x={40} y={300} fontFamily={display} fontWeight={700} fontSize={56} fill="#F4F1E8" opacity={0.85}>2 + 2 = 4</text>
      <path d="M-320 400 q40 -40 80 0 t80 0 t80 0 M60 380 L260 380 M60 430 L220 430 M60 480 L240 480" fill="none" stroke="#F4F1E8" strokeOpacity={0.6} strokeWidth={6} strokeLinecap="round" />
      <rect x={-380} y={562} width={760} height={14} rx={4} fill="#8A5A3B" stroke={OL} strokeWidth={4} /></g>}
    {put(e, "clock", e.X(0.88), 240, 0.75 * e.ss)}
    <g stroke={OL} strokeWidth={4}><rect x={e.X(0.86) - 60 * e.ss} y={340} width={120 * e.ss} height={150} rx={6} fill="#B9E3C6" /><rect x={e.X(0.86) - 40 * e.ss} y={370} width={80 * e.ss} height={14} rx={6} fill="#4DB36B" stroke="none" /><rect x={e.X(0.86) - 40 * e.ss} y={400} width={60 * e.ss} height={12} rx={6} fill="#3D83DB" stroke="none" /></g>
  </> }),
  home: (e) => {
    const fanA = e.t * 300;
    return { indoor: true, back: <>
      {wallRect(e, "#F9DCC6")}{ground(e, "#D9A877")}<rect x={e.vb.x - 400} y={e.GY - 82} width={e.vb.w + 800} height={14} fill="#C68E5C" />
      <path d={Array.from({ length: 30 }, (_, i) => `M${-400 + i * 100} ${e.GY - 70} L${-480 + i * 100} ${e.vb.y + e.vb.h + 100}`).join(" ")} stroke="#C8955F" strokeWidth={3} />
      <ellipse cx={e.X(0.5)} cy={e.GY + 40} rx={380 * e.ss} ry={56} fill="#E07A5F" stroke={OL} strokeWidth={5} /><ellipse cx={e.X(0.5)} cy={e.GY + 40} rx={330 * e.ss} ry={40} fill="none" stroke="#F4C7A0" strokeWidth={6} />
      <g transform={`translate(${e.X(0.18)} 240) scale(${e.ss})`}><rect x={-110} y={0} width={220} height={250} rx={6} fill={skyWindow(e)} stroke={OL} strokeWidth={6} /><path d="M0 0 L0 250 M-110 125 L110 125" stroke={OL} strokeWidth={6} />
        <path d="M-150 -20 L-80 -20 Q-110 120 -70 270 L-150 270 Z M150 -20 L80 -20 Q110 120 70 270 L150 270 Z" fill="#E5484D" stroke={OL} strokeWidth={5} /><rect x={-170} y={-34} width={340} height={16} rx={6} fill="#8A5A3B" stroke={OL} strokeWidth={4} /></g>
      <g stroke={OL} strokeWidth={5}><rect x={e.X(0.5) - 120 * e.ss} y={230} width={100 * e.ss} height={80} rx={4} fill="#F7C948" /><rect x={e.X(0.5) - 110 * e.ss} y={240} width={80 * e.ss} height={60} fill="#7CC4F0" />
        <rect x={e.X(0.5) + 20 * e.ss} y={210} width={90 * e.ss} height={110} rx={4} fill="#8A5A3B" /><rect x={e.X(0.5) + 30 * e.ss} y={220} width={70 * e.ss} height={90} fill="#B9E3C6" /></g>
      <g transform={`translate(${e.X(0.78)} ${e.GY - 60}) scale(${e.ss})`} stroke={OL} strokeWidth={5} strokeLinejoin="round"><rect x={-200} y={-230} width={400} height={150} rx={36} fill="#5B8DD9" /><rect x={-210} y={-110} width={420} height={70} rx={20} fill="#6E9EE6" />
        <rect x={-250} y={-170} width={70} height={140} rx={26} fill="#4A7BC4" /><rect x={180} y={-170} width={70} height={140} rx={26} fill="#4A7BC4" /><rect x={-210} y={-40} width={16} height={40} fill="#5A3A28" /><rect x={194} y={-40} width={16} height={40} fill="#5A3A28" />
        <rect x={-120} y={-200} width={90} height={70} rx={16} fill="#F7C948" transform="rotate(-8 -75 -165)" /></g>
      {put(e, "bush", e.X(0.96), e.GY - 120, 0.7 * e.ss, { c: "#4DB36B" })}{put(e, "pot", e.X(0.96), e.GY - 50, 0.75 * e.ss)}
      <g transform={`translate(${e.X(0.5)} ${e.vb.y + 10})`} stroke={OL} strokeWidth={4}><rect x={-5} y={-60} width={10} height={80} fill="#5A5F6E" /><ellipse cx={0} cy={26} rx={30} ry={14} fill="#5A5F6E" />
        {[0, 120, 240].map((a) => { const r2 = ((fanA + a) * Math.PI) / 180; return <ellipse key={a} cx={Math.cos(r2) * 110} cy={26 + Math.sin(r2) * 18} rx={95 * Math.abs(Math.cos(r2)) + 14} ry={9} fill="#E8E2D6" />; })}</g>
    </> };
  },
  office: (e) => ({ indoor: true, back: <>
    {wallRect(e, "#E6EEF6")}{ground(e, "#AEB9C6")}
    <g transform={`translate(${e.X(0.3)} 0) scale(${e.ss} 1)`}><rect x={-360} y={170} width={720} height={420} fill={skyWindow(e)} stroke={OL} strokeWidth={6} />
      <path d={(() => { const r = rng(9); let d = "M-360 590"; let x = -360; while (x < 360) { const w = 50 + r() * 70, h = 80 + r() * 220; d += ` L${x} ${590 - h} L${Math.min(360, x + w)} ${590 - h}`; x += w; } return d + " L360 590 Z"; })()} fill={e.night ? "#2C3A66" : "#9FB6D6"} />
      <path d="M-120 170 L-120 590 M120 170 L120 590" stroke={OL} strokeWidth={6} /><rect x={-372} y={584} width={744} height={14} fill="#C9D2DC" stroke={OL} strokeWidth={4} /></g>
    <g transform={`translate(${e.X(0.82)} ${e.GY - 60}) scale(${e.ss})`} stroke={OL} strokeWidth={5} strokeLinejoin="round">
      <rect x={-60} y={-330} width={170} height={110} rx={8} fill="#2B2238" /><rect x={-50} y={-320} width={150} height={88} rx={4} fill="#7CC4F0" /><rect x={20} y={-222} width={14} height={30} fill="#5A5F6E" />
      <rect x={-200} y={-196} width={380} height={24} rx={6} fill="#C98B5A" /><rect x={-186} y={-172} width={20} height={172} fill="#8A5A3B" /><rect x={146} y={-172} width={20} height={172} fill="#8A5A3B" /></g>
    {put(e, "bush", e.X(0.62), e.GY - 150, 0.6 * e.ss)}{put(e, "pot", e.X(0.62), e.GY - 70, 0.7 * e.ss, {})}
  </> }),
  heritage: (e) => {
    const s = e.ss, cx = e.X(0.5), by = e.GY - 80;
    return { back: <>
      {outdoor(e)}{hills(e, e.GY - 160, 90, "#B7DDB0", e.seed + 6)}{ground(e, "#E8D3A6")}
      {trees(e, [0.04, 0.96], e.GY - 60, 1)}
      <g transform={`translate(${cx} ${by}) scale(${s})`} stroke={OL} strokeWidth={5} strokeLinejoin="round">
        <rect x={-380} y={-20} width={760} height={30} fill="#D9B98C" /><rect x={-350} y={-50} width={700} height={32} fill="#E2C49A" />
        <rect x={-320} y={-290} width={640} height={242} fill="#E8B97A" />
        {[-200, 0, 200].map((x) => <path key={x} d={`M${x - 58} -50 L${x - 58} -170 Q${x} -240 ${x + 58} -170 L${x + 58} -50 Z`} fill="#8A5A3B" />)}
        <rect x={-336} y={-312} width={672} height={26} fill="#D9A866" />
        <path d="M-170 -312 Q-170 -520 0 -540 Q170 -520 170 -312 Z" fill="#F2D29B" /><path d="M0 -540 L0 -610" strokeWidth={8} /><circle cx={0} cy={-614} r={12} fill={COL.gold} />
        {[-290, 290].map((x) => <g key={x}><rect x={x - 46} y={-400} width={12} height={90} fill="#E8B97A" /><rect x={x + 34} y={-400} width={12} height={90} fill="#E8B97A" /><path d={`M${x - 60} -398 Q${x} -470 ${x + 60} -398 Z`} fill="#F2D29B" /><path d={`M${x} -455 L${x} -490`} strokeWidth={6} /></g>)}
        <path d="M-290 -480 Q-150 -420 0 -470 Q150 -420 290 -480" fill="none" strokeWidth={3} />
        {Array.from({ length: 10 }, (_, i) => { const x = -260 + i * 58; const y = -470 + Math.abs(Math.sin((i / 9) * Math.PI)) * 26 + (i % 2 ? 10 : 0); return <path key={i} d={`M${x} ${y - 8} l26 0 l-13 ${30 + 3 * Math.sin(e.t * 3 + i)} Z`} fill={[COL.red, COL.saffron, COL.green, COL.blue, COL.pink][i % 5]} strokeWidth={3} />; })}
      </g>
    </>, lights: nightStars(e) };
  },
  market: (e) => {
    const pairs = [["#E5484D", "#FFFFFF"], ["#4DB36B", "#FFFFFF"], ["#F7C948", "#F28C38"], ["#3D83DB", "#FFFFFF"]];
    const produce = [["#E5484D", "#F28C38"], ["#4DB36B", "#9ED36A"], ["#F7C948", "#E9B730"], ["#8A5CD1", "#E5484D"]];
    return { back: <>
      {outdoor(e, 2)}{skyline(e, e.GY - 200, "#CFE0EE", e.seed + 7)}{ground(e, "#E2C99A")}
      {[0.12, 0.37, 0.63, 0.88].map((x, i) => <g key={i} transform={`translate(${e.X(x)} ${e.GY - 70}) scale(${e.ss * 0.92})`} stroke={OL} strokeWidth={5} strokeLinejoin="round">
        <rect x={-130} y={-300} width={14} height={300} fill="#8A5A3B" /><rect x={116} y={-300} width={14} height={300} fill="#8A5A3B" />
        <path d="M-160 -300 L160 -300 L140 -360 L-140 -360 Z" fill={pairs[i][0]} />
        {Array.from({ length: 6 }, (_, k) => <path key={k} d={`M${-160 + k * 53.3} -300 l26.6 0 l-3 -60 l-20 0 Z`} fill={pairs[i][1]} strokeWidth={3} />)}
        {Array.from({ length: 6 }, (_, k) => <path key={"s" + k} d={`M${-160 + k * 53.3} -300 a26.6 22 0 0 0 53.3 0 Z`} fill={k % 2 ? pairs[i][1] : pairs[i][0]} strokeWidth={4} />)}
        <rect x={-150} y={-120} width={300} height={120} fill="#C98B5A" /><path d="M-150 -60 L150 -60" strokeWidth={3} />
        {Array.from({ length: 7 }, (_, k) => <circle key={"p" + k} cx={-110 + k * 36} cy={-136 - (k % 2) * 14} r={20} fill={produce[i][k % 2]} strokeWidth={4} />)}
      </g>)}
      <path d={`M${e.X(0) - 100} 150 Q${e.X(0.5)} 230 ${e.X(1) + 100} 150`} fill="none" stroke={OL} strokeWidth={3} />
      {Array.from({ length: 16 }, (_, i) => { const u = i / 15, x = lerp(e.X(0) - 60, e.X(1) + 60, u), y = 150 + 80 * 4 * u * (1 - u) * 0.98; return <path key={i} d={`M${x - 20} ${y} l40 0 l-20 ${42 + 4 * Math.sin(e.t * 3 + i)} Z`} fill={[COL.red, COL.yellow, COL.green, COL.blue, COL.pink, COL.saffron][i % 6]} stroke={OL} strokeWidth={3} strokeLinejoin="round" />; })}
    </>, lights: nightStars(e) };
  },
  road: (e) => ({ back: <>
    {outdoor(e)}{hills(e, e.GY - 200, 130, "#A9D9A0", e.seed + 8)}{hills(e, e.GY - 150, 60, "#93CF7E", e.seed + 9, 4)}
    <rect x={e.vb.x - 400} y={e.GY - 160} width={e.vb.w + 800} height={100} fill="#B5D86A" /><path d={Array.from({ length: 5 }, (_, i) => `M${e.vb.x - 400} ${e.GY - 140 + i * 18} L${e.vb.x + e.vb.w + 400} ${e.GY - 140 + i * 18}`).join(" ")} stroke="#97C255" strokeWidth={4} />
    {put(e, "tree", e.X(0.36), e.GY - 130, 0.45 * e.ss)}{put(e, "tree", e.X(0.8), e.GY - 130, 0.5 * e.ss)}
    {[0.12, 0.55, 0.95].map((x, i) => <g key={i} transform={`translate(${e.X(x)} ${e.GY - 70})`} stroke={OL} strokeWidth={4}><rect x={-7} y={-330 * e.ss} width={14} height={330 * e.ss} fill="#8C8F99" /><rect x={-40} y={-318 * e.ss} width={80} height={10} fill="#8C8F99" /></g>)}
    <path d={`M${e.X(0.12) - 36} ${e.GY - 70 - 312 * e.ss} Q${(e.X(0.12) + e.X(0.55)) / 2} ${e.GY - 70 - 260 * e.ss} ${e.X(0.55) - 36} ${e.GY - 70 - 312 * e.ss} Q${(e.X(0.55) + e.X(0.95)) / 2} ${e.GY - 70 - 260 * e.ss} ${e.X(0.95) - 36} ${e.GY - 70 - 312 * e.ss} M${e.X(0.12) + 36} ${e.GY - 70 - 312 * e.ss} Q${(e.X(0.12) + e.X(0.55)) / 2} ${e.GY - 70 - 255 * e.ss} ${e.X(0.55) + 36} ${e.GY - 70 - 312 * e.ss}`} fill="none" stroke={OL} strokeWidth={2.5} />
    {ground(e, "#8BCB6B", e.GY - 66)}<rect x={e.vb.x - 400} y={e.GY - 66} width={e.vb.w + 800} height={150} fill="#6A6F7B" />
    <rect x={e.vb.x - 400} y={e.GY - 66} width={e.vb.w + 800} height={8} fill="#F4F4F4" /><rect x={e.vb.x - 400} y={e.GY + 76} width={e.vb.w + 800} height={8} fill="#F4F4F4" />
    <path d={Array.from({ length: 26 }, (_, i) => `M${-400 + i * 110} ${e.GY + 10} l60 0`).join(" ")} stroke="#F7C948" strokeWidth={9} />
  </>, lights: nightStars(e) }),
  bridge: (e) => {
    const water = e.storm ? "#4A7FA8" : "#5DA9E9";
    let wv = ""; for (let i = 0; i < 30; i++) { const x = -400 + ((i * 97 + e.f * (e.storm ? 4 : 1.5)) % 2720), y = e.GY - 150 + (i % 5) * 70 + (i % 2) * 300; wv += `M${x} ${y} q20 -12 40 0 t40 0 `; }
    const posts = (y: number, h: number) => Array.from({ length: 24 }, (_, i) => <rect key={i} x={-380 + i * 110} y={y - h} width={16} height={h} fill="#9C8A72" />);
    return { back: <>
      {outdoor(e, 2)}{hills(e, e.GY - 270, 110, "#A9D9A0", e.seed + 10)}
      <rect x={e.vb.x - 400} y={e.GY - 280} width={e.vb.w + 800} height={30} fill="#86C77A" />
      <rect x={e.vb.x - 400} y={e.GY - 250} width={e.vb.w + 800} height={e.vb.y + e.vb.h - e.GY + 700} fill={water} />
      <path d={wv} fill="none" stroke="#D6EEFF" strokeOpacity={0.7} strokeWidth={5} strokeLinecap="round" />
      <g stroke={OL} strokeWidth={4}>{posts(e.GY - 70, 80)}<rect x={-400} y={e.GY - 150} width={2720} height={12} fill="#9C8A72" /><rect x={-400} y={e.GY - 112} width={2720} height={10} fill="#9C8A72" /></g>
      <rect x={-400} y={e.GY - 72} width={2720} height={96} fill="#9C8A72" stroke={OL} strokeWidth={5} /><rect x={-400} y={e.GY - 72} width={2720} height={14} fill="#B9A58C" stroke={OL} strokeWidth={4} />
      <rect x={-400} y={e.GY + 24} width={2720} height={36} fill="#7E6E5A" stroke={OL} strokeWidth={5} />
      {[0.12, 0.5, 0.88].map((x, i) => <path key={i} d={`M${e.X(x) - 60} ${e.GY + 60} L${e.X(x) - 70} ${e.vb.y + e.vb.h + 300} L${e.X(x) + 70} ${e.vb.y + e.vb.h + 300} L${e.X(x) + 60} ${e.GY + 60} Z`} fill="#8C7A64" stroke={OL} strokeWidth={5} />)}
    </>, front: <g stroke={OL} strokeWidth={4}>{posts(e.GY + 26, 74)}<rect x={-400} y={e.GY - 40} width={2720} height={12} fill="#B9A58C" /><rect x={-400} y={e.GY - 4} width={2720} height={10} fill="#B9A58C" /></g>, lights: nightStars(e) };
  },
  river: (e) => {
    let wv = ""; for (let i = 0; i < 22; i++) { const x = -400 + ((i * 131 + e.f * 1.4) % 2720), y = e.GY - 210 + (i % 4) * 38; wv += `M${x} ${y} q20 -10 40 0 `; }
    return { back: <>
      {outdoor(e)}{hills(e, e.GY - 300, 110, "#A9D9A0", e.seed + 11)}
      <rect x={e.vb.x - 400} y={e.GY - 300} width={e.vb.w + 800} height={60} fill="#86C77A" />
      {put(e, "hut", e.X(0.2), e.GY - 250, 0.32 * e.ss)}{put(e, "tree", e.X(0.32), e.GY - 248, 0.4 * e.ss)}{put(e, "tree", e.X(0.7), e.GY - 248, 0.36 * e.ss)}{put(e, "hut", e.X(0.82), e.GY - 250, 0.3 * e.ss)}
      <rect x={e.vb.x - 400} y={e.GY - 245} width={e.vb.w + 800} height={200} fill={e.storm ? "#4A7FA8" : "#5DA9E9"} /><path d={wv} fill="none" stroke="#D6EEFF" strokeOpacity={0.75} strokeWidth={5} strokeLinecap="round" />
      <path d={`M-400 ${e.GY - 70} Q400 ${e.GY - 100} 960 ${e.GY - 72} Q1500 ${e.GY - 50} 2320 ${e.GY - 80} L2320 ${e.vb.y + e.vb.h + 400} L-400 ${e.vb.y + e.vb.h + 400} Z`} fill="#8BCB6B" stroke={OL} strokeWidth={5} />
      {[0.05, 0.08, 0.93, 0.96].map((x, i) => <path key={i} d={`M${e.X(x)} ${e.GY - 40} q-6 -60 ${i % 2 ? 10 : -10} -110`} fill="none" stroke="#4E8F4A" strokeWidth={7} strokeLinecap="round" />)}
    </>, lights: nightStars(e) };
  },
  forest: (e) => ({ back: <>
    {outdoor(e, 2)}
    <Blob cs={Array.from({ length: 16 }, (_, i) => [-400 + i * 170, e.GY - 300 - (i % 3) * 40, 120])} c="#7DB892" sw={4} />
    <Blob cs={Array.from({ length: 13 }, (_, i) => [-360 + i * 210, e.GY - 190 - (i % 2) * 50, 130])} c="#5FA374" sw={4} />
    {ground(e, "#6FAE5C")}
    <path d={`M${e.X(0.45)} ${e.GY - 70} Q${e.X(0.55)} ${e.GY + 40} ${e.X(0.4)} ${e.vb.y + e.vb.h + 60} L${e.X(0.64)} ${e.vb.y + e.vb.h + 60} Q${e.X(0.62)} ${e.GY + 40} ${e.X(0.53)} ${e.GY - 70} Z`} fill="#B9A06E" />
    {!e.night && <g opacity={0.12} fill="#FFFFFF">{[0.2, 0.45, 0.7].map((x, i) => <path key={i} d={`M${e.X(x)} ${e.vb.y - 50} L${e.X(x) + 90} ${e.vb.y - 50} L${e.X(x) + 300} ${e.GY} L${e.X(x) + 120} ${e.GY} Z`} />)}</g>}
    {put(e, "tree", e.X(0.02), e.GY - 30, 1.35 * e.ss, { c: "#3E8E4E" })}{put(e, "tree", e.X(0.98), e.GY - 30, 1.4 * e.ss, { c: "#3E8E4E" })}
    {put(e, "bush", e.X(0.25), e.GY - 60, 0.8 * e.ss)}{put(e, "bush", e.X(0.78), e.GY - 64, 0.7 * e.ss)}
    {[0.15, 0.7, 0.86].map((x, i) => <g key={i} transform={`translate(${e.X(x)} ${e.GY + 50 + i * 10})`} stroke={OL} strokeWidth={4}><rect x={-6} y={-26} width={12} height={26} fill="#F4E7CB" /><path d="M-24 -22 Q0 -56 24 -22 Z" fill="#E5484D" /><circle cx={-6} cy={-34} r={4} fill="#FFFFFF" stroke="none" /></g>)}
  </>, lights: nightStars(e) }),
  field: (e) => ({ back: <>
    {outdoor(e)}{hills(e, e.GY - 180, 140, "#B4DFA6", e.seed + 12)}{hills(e, e.GY - 80, 90, "#96D184", e.seed + 13, 4)}{ground(e, "#8BCB6B")}
    {put(e, "tree", e.X(0.86), e.GY - 100, 0.7 * e.ss)}
    <g stroke={OL} strokeWidth={4}>{[0.02, 0.08, 0.14, 0.2].map((x, i) => <rect key={i} x={e.X(x) - 7} y={e.GY - 150} width={14} height={90} fill="#C98B5A" />)}
      <rect x={e.X(0.0)} y={e.GY - 140} width={e.X(0.22) - e.X(0.0)} height={10} fill="#C98B5A" /><rect x={e.X(0.0)} y={e.GY - 105} width={e.X(0.22) - e.X(0.0)} height={10} fill="#C98B5A" /></g>
    {put(e, "flowers", e.X(0.3), e.GY + 60, 0.8)}{put(e, "flowers", e.X(0.72), e.GY + 90, 0.9)}
  </>, lights: nightStars(e) }),
  hilltop: (e) => ({ back: <>
    {outdoor(e, 2)}{hills(e, e.GY - 140, 80, "#9FCFA0", e.seed + 14, 7)}
    <path d={`M-400 ${e.GY + 120} Q${e.X(0.5)} ${e.GY - 150} 2320 ${e.GY + 120} L2320 ${e.vb.y + e.vb.h + 400} L-400 ${e.vb.y + e.vb.h + 400} Z`} fill="#7CC36A" stroke={OL} strokeWidth={5} />
    {put(e, "tree", e.X(0.8), e.GY - 20, 0.85 * e.ss)}
  </>, lights: <>{nightStars(e)}</> }),
  sky: (e) => {
    const layer = (n: number, sd: number, sp: number, s0: number, y0: number, y1: number, op: number) => {
      const r = rng(sd); const out: El[] = [];
      for (let i = 0; i < n; i++) { const x0 = r() * 2800, y = lerp(y0, y1, r()), s = s0 * (0.7 + 0.5 * r()); const x = 2400 - ((x0 + e.t * sp) % 2800); out.push(put(e, "cloud", x, y, s, {}, `sk${sd}${i}`)); }
      return <g opacity={op}>{out}</g>;
    };
    return { back: <>{layer(6, 21, 60, 0.6, e.vb.y + 60, e.GY + 200, 0.6)}{layer(5, 22, 160, 1.0, e.vb.y + 100, e.vb.y + e.vb.h - 100, 0.95)}</>,
      front: layer(3, 23, 420, 1.7, e.GY - 60, e.vb.y + e.vb.h, 0.85), lights: nightStars(e) };
  },
  space: (e) => ({ ownSky: true, back: <>
    <rect x={e.vb.x - 400} y={e.vb.y - 400} width={e.vb.w + 800} height={e.vb.h + 800} fill={`url(#${e.uid}space)`} />
    {starField(e, e.f, e.seed + 3, 90)}
    <g transform={`translate(${e.X(0.84)} ${e.vb.y + 260}) scale(${e.ss})`} stroke={OL} strokeWidth={5}><circle r={110} fill="#F28C38" /><path d="M-60 -60 Q0 -40 70 -70 M-90 10 Q0 30 100 0" fill="none" stroke="#F7C948" strokeWidth={10} /><ellipse rx={190} ry={36} fill="none" stroke={OL} strokeWidth={16} transform="rotate(-14)" /><ellipse rx={190} ry={36} fill="none" stroke="#F7E2B0" strokeWidth={8} transform="rotate(-14)" /></g>
    <circle cx={e.X(0.12)} cy={e.vb.y + 170} r={46 * e.ss} fill="#7FD6B6" stroke={OL} strokeWidth={5} />
    <path d={`M-400 ${e.GY - 40} Q${e.X(0.5)} ${e.GY - 110} 2320 ${e.GY - 40} L2320 ${e.vb.y + e.vb.h + 400} L-400 ${e.vb.y + e.vb.h + 400} Z`} fill="#B8B9C6" stroke={OL} strokeWidth={5} />
    {[[0.15, 40, 60], [0.42, 90, 40], [0.7, 30, 70], [0.9, 110, 45]].map(([x, dy, r], i) => <ellipse key={i} cx={e.X(x)} cy={e.GY + dy} rx={r} ry={r * 0.3} fill="#9C9DAD" stroke={OL} strokeWidth={4} />)}
  </> }),
  lab: (e) => ({ indoor: true, back: <>
    {wallRect(e, "#E3F1F4")}
    <path d={Array.from({ length: 40 }, (_, i) => `M${-400 + i * 70} ${e.vb.y - 400} L${-400 + i * 70} ${e.GY - 70}`).join(" ") + " " + Array.from({ length: 30 }, (_, i) => `M-400 ${e.GY - 70 - i * 70} L2320 ${e.GY - 70 - i * 70}`).join(" ")} stroke="#CFE3E8" strokeWidth={3} />
    {ground(e, "#C3D3D8")}
    <g transform={`translate(${e.X(0.34)} 0) scale(${e.ss} 1)`} stroke={OL} strokeWidth={5} strokeLinejoin="round">
      {[300, 440].map((y, j) => <g key={y}><rect x={-230} y={y} width={460} height={16} rx={4} fill="#C98B5A" />
        {[-170, -80, 10, 100, 180].map((x, i) => { const c = [COL.green, COL.pink, COL.sky, COL.yellow, COL.purple][(i + j) % 5]; const b = ((e.t * 0.8 + i * 0.3) % 1); return <g key={x}>
          {i % 2 ? <><path d={`M${x - 14} ${y - 70} L${x + 14} ${y - 70} L${x + 14} ${y - 40} L${x + 34} ${y} L${x - 34} ${y} L${x - 14} ${y - 40} Z`} fill="#FFFFFF" fillOpacity={0.7} /><path d={`M${x - 24} ${y - 20} L${x + 24} ${y - 20} L${x + 34} ${y} L${x - 34} ${y} Z`} fill={c} stroke="none" /></>
            : <><rect x={x - 18} y={y - 80} width={36} height={80} rx={10} fill="#FFFFFF" fillOpacity={0.7} /><rect x={x - 15} y={y - 44} width={30} height={42} rx={8} fill={c} stroke="none" /></>}
          <circle cx={x + 4} cy={y - 30 - b * 70} r={6} fill={c} opacity={1 - b} stroke="none" /></g>; })}</g>)}
    </g>
    <g transform={`translate(${e.X(0.8)} ${e.GY - 70}) scale(${e.ss})`} stroke={OL} strokeWidth={5}><rect x={-230} y={-120} width={460} height={120} fill="#9AA6B2" /><rect x={-240} y={-136} width={480} height={20} rx={4} fill="#5A6070" />
      <rect x={-150} y={-260} width={150} height={124} rx={10} fill="#2B2238" /><path d={`M-140 -200 ${Array.from({ length: 13 }, (_, i) => `L${-140 + i * 10} ${-200 + 30 * Math.sin(e.t * 4 + i * 0.8)}`).join(" ")}`} fill="none" stroke="#5CE1E6" strokeWidth={4} />
      {[0, 1, 2].map((i) => <circle key={i} cx={60 + i * 40} cy={-170} r={12} fill={Math.floor(e.t * 3 + i) % 3 === 0 ? ["#FF6B6B", "#F7C948", "#5CE1E6"][i] : "#3A4A6A"} />)}</g>
  </> }),
  stage: (e) => ({ indoor: true, ownSky: true, back: <>
    <rect x={e.vb.x - 400} y={e.vb.y - 400} width={e.vb.w + 800} height={e.vb.h + 800} fill="#3A2547" />
    <path d={Array.from({ length: 40 }, (_, i) => `M${-400 + i * 70} ${e.vb.y - 400} L${-400 + i * 70} ${e.GY}`).join(" ")} stroke="#432C52" strokeWidth={26} />
    {ground(e, "#B9844F")}<path d={Array.from({ length: 8 }, (_, i) => `M-400 ${e.GY - 40 + i * 50} L2320 ${e.GY - 40 + i * 50}`).join(" ")} stroke="#A0703F" strokeWidth={3} />
  </>, lights: <g opacity={0.9}>{[0.3, 0.7].map((x, i) => <g key={i}><path d={`M${e.X(x) - 30} ${e.vb.y} L${e.X(x) + 30} ${e.vb.y} L${e.X(x) + 230} ${e.GY + 20} L${e.X(x) - 230} ${e.GY + 20} Z`} fill="#FFF3C4" opacity={0.13} /><ellipse cx={e.X(x)} cy={e.GY + 20} rx={240} ry={50} fill="#FFF3C4" opacity={0.22} /></g>)}</g>,
    front: <>{curtainPleats(e.vb.x - 30, e.vb.y - 20, e.GY + 40, 230 * e.ss, "#C8283C", 1)}{curtainPleats(e.vb.x + e.vb.w + 30, e.vb.y - 20, e.GY + 40, 230 * e.ss, "#C8283C", -1)}
      <rect x={e.vb.x - 100} y={e.vb.y - 400} width={e.vb.w + 200} height={490} fill="#A81F33" stroke={OL} strokeWidth={5} />
      <path d={Array.from({ length: 24 }, (_, i) => `M${e.vb.x - 100 + i * 100} ${e.vb.y + 90} a50 40 0 0 0 100 0`).join(" ")} fill="#A81F33" stroke={OL} strokeWidth={5} /></> }),
  plain: (e) => ({ ownSky: true, back: <>
    <rect x={e.vb.x - 400} y={e.vb.y - 400} width={e.vb.w + 800} height={e.vb.h + 800} fill={`url(#${e.uid}plain)`} />
    {Array.from({ length: 14 }, (_, i) => { const r = rng(e.seed + i); const x = e.vb.x + r() * e.vb.w, y = e.vb.y + r() * (e.GY - e.vb.y - 200); return <circle key={i} cx={x} cy={y + 8 * Math.sin(e.t + i)} r={10 + r() * 26} fill={[COL.yellow, COL.pink, COL.sky, COL.mint][i % 4]} opacity={0.35} />; })}
    <rect x={e.vb.x - 400} y={e.GY - 40} width={e.vb.w + 800} height={e.vb.y + e.vb.h - e.GY + 440} fill={e.night ? "#3A3F6E" : "#F6D9B8"} />
  </> }),
  school: (e) => ({ back: <>
    {outdoor(e, 2)}{hills(e, e.GY - 180, 90, "#B4DFA6", e.seed + 15)}{ground(e, "#C9B48A")}
    <g transform={`translate(${e.X(0.5)} ${e.GY - 170}) scale(${e.ss})`} stroke={OL} strokeWidth={5} strokeLinejoin="round">
      <rect x={-470} y={-330} width={940} height={330} fill="#F7D98B" /><rect x={-490} y={-352} width={980} height={30} fill="#E5484D" />
      {[0, 1].map((r2) => Array.from({ length: 8 }, (_, i) => <rect key={`${r2}${i}`} x={-440 + i * 112} y={-300 + r2 * 140} width={70} height={80} rx={4} fill={e.night ? "#FFD66B" : "#CFEAF7"} />))}
      <rect x={-130} y={-440} width={260} height={90} rx={10} fill="#FFFFFF" /><text x={0} y={-380} textAnchor="middle" fontFamily={display} fontWeight={800} fontSize={52} fill={OL} stroke="none">SCHOOL</text></g>
    <rect x={e.vb.x - 400} y={e.GY - 170} width={e.vb.w + 800} height={100} fill="#E8D3B0" stroke={OL} strokeWidth={5} />
    <path d={Array.from({ length: 30 }, (_, i) => `M${-400 + i * 90} ${e.GY - 170} L${-400 + i * 90} ${e.GY - 70}`).join(" ")} stroke="#CDB58E" strokeWidth={4} />
    {trees(e, [0.04, 0.96], e.GY - 110, 0.9)}
  </>, lights: nightStars(e) }),
  beach: (e) => {
    let wv = ""; for (let i = 0; i < 18; i++) { const x = -400 + ((i * 151 + e.f * 1.2) % 2720), y = e.GY - 230 + (i % 4) * 40; wv += `M${x} ${y} q20 -10 40 0 `; }
    return { back: <>
      {outdoor(e)}
      <rect x={e.vb.x - 400} y={e.GY - 260} width={e.vb.w + 800} height={220} fill="#4FB3E8" /><path d={wv} fill="none" stroke="#E8F7FF" strokeOpacity={0.8} strokeWidth={5} strokeLinecap="round" />
      <path d={`M-400 ${e.GY - 60} Q200 ${e.GY - 90 + 8 * Math.sin(e.t * 1.5)} 960 ${e.GY - 66} Q1600 ${e.GY - 40} 2320 ${e.GY - 70} L2320 ${e.vb.y + e.vb.h + 400} L-400 ${e.vb.y + e.vb.h + 400} Z`} fill="#F4DDA6" stroke={OL} strokeWidth={5} />
      {put(e, "palm_tree", e.X(0.9), e.GY - 30, 0.95 * e.ss)}
      {[0.2, 0.6].map((x, i) => <path key={i} d={`M${e.X(x)} ${e.GY + 70} q12 -24 24 0 Z`} fill="#F7B6B0" stroke={OL} strokeWidth={4} />)}
    </>, lights: nightStars(e) };
  },
  // ═════ devotional / Mahabharat settings (own sky + time palette; silhouette-aware) ═════
  kurukshetra: (e) => {
    const hz = e.GY - 170, night = e.time === "night";
    return { ownSky: true, tinted: true, silSafe: true, back: <>
      {!e.sil && skyFill(e, "ks", hz)}
      {!e.sil && (night ? moonDisk(e.X(0.74), e.vb.y + e.vb.h * 0.16, 52) : sunDisk(e.X(0.7), e.time === "day" ? e.vb.y + e.vb.h * 0.14 : hz - 120, e.time === "day" ? 60 : 92))}
      {battlefield(e, hz, 3, [0.4, 0.6])}
      {[0.08, 0.9].map((x, i) => <g key={i} transform={`translate(${n1(e.X(x))} ${n1(e.GY + 46 + i * 14)}) scale(${e.ss})`}><path d="M-30 0 L-14 -26 L4 -10 L22 -34 L40 0 Z" fill={shade(bpal(e).g1, 0.85)} /></g>)}
    </>, lights: night && !e.sil ? starField(e, e.f, e.seed, 36) : null };
  },
  kurukshetra_center: (e) => {
    const wideShot = e.opt?.shot === "wide", k = e.lay.wide ? 0.82 : wideShot ? 0.7 : 1, ox = e.lay.wide ? e.X(0.36) : wideShot ? e.X(0.25) : e.X(0.42);
    const hz = e.GY - 300 * k, night = e.time === "night", floor = e.GY - 230 * k;
    const o: PO = { sw: SWB / k, t: e.t, f: e.f, night: e.night, wind: e.wind, seed: 7, e, c: e.opt?.flag };
    const at = (el: El) => <g transform={`translate(${n1(ox)} ${n1(e.GY)}) scale(${k})`}>{el}</g>;
    return { ownSky: true, tinted: true, silSafe: true, charY: floor, charS: k, place: (x: number) => ox + (-230 + 460 * x) * k,
      back: <>
        {!e.sil && skyFill(e, "kc", hz)}
        {!e.sil && (night ? moonDisk(e.X(0.8), e.vb.y + e.vb.h * 0.15, 50) : sunDisk(e.X(0.8), e.time === "day" ? e.vb.y + e.vb.h * 0.12 : hz - 150, e.time === "day" ? 56 : 84))}
        {battlefield(e, hz, 2, [0.47, 0.53])}
        {silFig(e, at(<>{chariotBack(o)}{horses(o)}</>), ox, "cb")}
      </>,
      front: silFig(e, at(chariotFront(o)), ox, "cf"),
      lights: night && !e.sil ? starField(e, e.f, e.seed, 30) : null };
  },
  hastinapur_palace: (e) => {
    const night = e.time === "night", ev = e.time === "evening", fl = e.GY - 70, s = e.ss, cx = e.X(0.5);
    const wall = night ? ["#3A335E", "#4C4372"] : ev ? ["#F3CFA0", "#E0AE7C"] : ["#F8EDD6", "#ECD5AA"];
    const pil = night ? "#6A5E8A" : ev ? "#EBC08A" : "#F3DDB0", pilD = shade(pil, 0.86);
    const win = night ? "#1D2A5C" : ev ? "#F6B07A" : "#BFE1EE", wy = fl - 520 * s, wr = 200 * s;
    const pillar = (x: number, key: string) => <g key={key}><rect x={x - 34 * s} y={e.vb.y - 400} width={68 * s} height={fl - e.vb.y + 400} fill={pil} /><rect x={x + 10 * s} y={e.vb.y - 400} width={24 * s} height={fl - e.vb.y + 400} fill={pilD} />
      <rect x={x - 46 * s} y={fl - 30} width={92 * s} height={30} rx={4} fill={pilD} /><path d={`M${x - 56 * s} ${fl - 600 * s} L${x + 56 * s} ${fl - 600 * s} L${x + 36 * s} ${fl - 560 * s} L${x - 36 * s} ${fl - 560 * s} Z`} fill={GOLD} opacity={0.85} /></g>;
    return { ownSky: true, tinted: true, indoor: true, back: <>
      <defs>{gradV(e.uid + "pw", wall)}{gradV(e.uid + "pf", night ? ["#4A3F62", "#2E2840"] : ["#DDB887", "#C2915D"])}</defs>
      {bigRect(e, `url(#${e.uid}pw)`, e.vb.y - 400, fl + 2)}
      <circle cx={cx} cy={wy} r={wr + 18 * s} fill={GOLD} opacity={0.75} /><circle cx={cx} cy={wy} r={wr} fill={win} />
      {night && moonDisk(cx + wr * 0.35, wy - wr * 0.3, 34 * s)}{night && <g opacity={0.8}>{[[-0.5, 0.3], [-0.2, -0.55], [0.45, 0.4], [0.1, 0.62]].map(([a, b2], i) => <circle key={i} cx={cx + a * wr} cy={wy + b2 * wr} r={3} fill="#FFF6C8" />)}</g>}
      <path d={`M${e.X(0.12)} ${fl - 650 * s} Q${cx} ${fl - 520 * s} ${e.X(0.88)} ${fl - 650 * s}`} fill="none" stroke={GOLD} strokeWidth={5} />
      {Array.from({ length: 9 }, (_, i) => { const u = (i + 1) / 10, x = lerp(e.X(0.12), e.X(0.88), u), y = fl - 650 * s + 4 * u * (1 - u) * 130 * s; return <g key={i}><path d={`M${n1(x)} ${n1(y)} L${n1(x)} ${n1(y + 34 * s)}`} stroke={GOLD} strokeWidth={2.5} /><circle cx={n1(x)} cy={n1(y + 40 * s)} r={7 * s} fill={GOLD} /></g>; })}
      {[0.07, 0.25, 0.75, 0.93].map((x, i) => pillar(e.X(x), "pl" + i))}
      {bigRect(e, `url(#${e.uid}pf)`, fl)}
      <path d={`M${cx - 150 * s} ${fl} L${cx + 150 * s} ${fl} L${cx + 520 * s} ${e.vb.y + e.vb.h + 50} L${cx - 520 * s} ${e.vb.y + e.vb.h + 50} Z`} fill={night ? "#5A2A44" : "#8E2C3A"} opacity={0.9} />
      <path d={`M${cx - 130 * s} ${fl + 6} L${cx - 480 * s} ${e.vb.y + e.vb.h + 50} M${cx + 130 * s} ${fl + 6} L${cx + 480 * s} ${e.vb.y + e.vb.h + 50}`} stroke={GOLD} strokeWidth={5} opacity={0.8} />
      {e.opt?.throne !== false && <g><rect x={cx - 220 * s} y={fl - 36} width={440 * s} height={36} fill={pilD} /><rect x={cx - 170 * s} y={fl - 62} width={340 * s} height={28} fill={pil} />
        {put(e, "throne", cx, fl - 60, 0.72 * s)}</g>}
    </>, lights: <>{put(e, "lamp_stand", e.X(0.16), fl + 30, 0.9 * s)}{put(e, "lamp_stand", e.X(0.84), fl + 30, 0.9 * s)}</> };
  },
  forest_ashram: (e) => {
    const night = e.time === "night", P = e.sil ? ["#3A2244", "#2A1834", "#22142C", "#140C1C"] : night ? ["#1D3A3A", "#16302E", "#2A4A3A", "#1B2F24"] : e.time === "evening" ? ["#5E5A6E", "#4A5A50", "#5A7A4A", "#3F5E36"] : ["#6E9E78", "#4F8A5E", "#7CA85A", "#5E8E46"];
    const hutW = e.sil ? "#1E1228" : night ? "#7A5A48" : "#C9A06E", hutR = e.sil ? "#24162E" : night ? "#8A6A3A" : "#D9A85A", hutL = e.sil ? "#2E1C38" : night ? "#6A4E2A" : "#B98A3A";
    const hz = e.GY - 120, s = e.ss;
    const canopy = (y: number, r: number, c: string, sd: number, n: number) => { const q = rng(sd); return <g fill={c}>{Array.from({ length: n }, (_, i) => <circle key={i} cx={n1(e.vb.x - 200 + (i / (n - 1)) * (e.vb.w + 400))} cy={n1(y - q() * 60)} r={n1(r * (0.8 + q() * 0.4))} />)}</g>; };
    const fireflies = night ? Array.from({ length: 14 }, (_, i) => { const q = rng(e.seed + i * 7); const x = e.vb.x + q() * e.vb.w + 30 * Math.sin(e.t * 0.4 + i), y = hz - 60 - q() * 260 + 20 * Math.sin(e.t * 0.6 + i * 2); const k = 0.5 + 0.5 * Math.sin(e.f * 0.15 + i); return <circle key={i} cx={n1(x)} cy={n1(y)} r={4} fill="#FFF2A0" opacity={0.3 + 0.6 * k} />; }) : null;
    return { ownSky: true, tinted: true, silSafe: true, back: <>
      {skyFill(e, "fs", e.sil ? hz : hz - 200)}
      {e.sil ? (night ? moonDisk(e.sunX, hz - 230, 150) : sunDisk(e.sunX, hz - 190, 165, "#FFE2A0", "#FFB86A"))
        : night ? moonDisk(e.X(0.72), e.vb.y + e.vb.h * 0.17, 56) : e.time === "evening" ? sunDisk(e.X(0.7), hz - 300, 70) : null}
      {e.sil ? <>{canopy(hz - 20, 95, P[0], e.seed + 1, 13)}{canopy(hz + 30, 80, P[1], e.seed + 2, 15)}</>   // low tree line: the big sun stays visible
        : <>{canopy(hz - 230, 150, P[0], e.seed + 1, 9)}{canopy(hz - 120, 140, P[1], e.seed + 2, 10)}</>}
      <defs>{gradV(e.uid + "fg", [P[2], P[3]], hz, e.vb.y + e.vb.h)}</defs>{bigRect(e, `url(#${e.uid}fg)`, hz)}
      <g transform={`translate(${n1(e.X(0.17))} ${n1(e.GY - 30)}) scale(${n1(0.95 * s * 100) / 100})`}>
        <rect x={-120} y={-150} width={240} height={150} fill={hutW} /><path d="M-30 0 L-30 -90 Q0 -112 30 -90 L30 0 Z" fill={e.sil ? "#0E0814" : "#3A2A22"} />
        <path d="M-160 -132 Q-60 -268 0 -282 Q60 -268 160 -132 Q0 -150 -160 -132 Z" fill={hutR} /><path d="M-96 -160 L-60 -220 M-30 -160 L-12 -250 M30 -160 L22 -250 M90 -160 L60 -224" stroke={hutL} strokeWidth={4} /></g>
      <g fill={P[0]}><rect x={e.X(0.93) - 22} y={e.vb.y - 100} width={44} height={e.GY - e.vb.y + 60} /><circle cx={e.X(0.9)} cy={e.vb.y + 60} r={190} /><circle cx={e.X(1.0)} cy={e.vb.y + 220} r={170} /></g>
    </>, lights: <>{night && starField(e, e.f, e.seed, 28)}{e.opt?.fire !== false && put(e, "fire", e.X(e.opt?.fire_x ?? 0.5), e.GY + 20, 0.62 * s)}{fireflies}</> };
  },
  river_ghat: (e) => {
    const hz = e.GY - 330, wl = e.GY - 150, s = e.ss, night = e.time === "night";
    const water = night ? ["#2A3566", "#1A2248"] : e.time === "evening" ? ["#E29A78", "#5E5A8E"] : e.time === "dawn" ? ["#F0B490", "#7E9AC0"] : ["#9CC6DC", "#5E94BC"];
    const bank = night ? "#232A50" : e.time === "day" ? "#8A9A84" : "#7E6A86";
    const sunX = e.X(0.3), q = rng(e.seed + 5);
    let shim = ""; for (let i = 0; i < 9; i++) { const y = hz + 20 + i * 16, w = 70 - i * 5, o = 10 * Math.sin(e.t * 1.2 + i); shim += `M${n1(sunX - w + o)} ${y} L${n1(sunX + w + o)} ${y} `; }
    const spire = (x: number, h: number, k: number) => <path key={k} d={`M${x - 34} ${hz} L${x - 30} ${hz - h * 0.55} Q${x - 22} ${hz - h * 0.95} ${x} ${hz - h} Q${x + 22} ${hz - h * 0.95} ${x + 30} ${hz - h * 0.55} L${x + 34} ${hz} Z M${x} ${hz - h} L${x} ${hz - h - 26} L${x + 18} ${hz - h - 20} L${x} ${hz - h - 14}`} fill={bank} />;
    const steps = [0, 1, 2, 3].map((i) => { const y0 = wl + i * 34; return <g key={i}><rect x={e.vb.x - 400} y={y0} width={e.vb.w + 800} height={14} fill={night ? "#6A6478" : "#D9C3A0"} /><rect x={e.vb.x - 400} y={y0 + 14} width={e.vb.w + 800} height={20} fill={night ? "#4E4860" : "#B89C78"} /></g>; });
    return { ownSky: true, tinted: true, back: <>
      {skyFill(e, "rs", hz)}
      {night ? moonDisk(e.X(0.3), e.vb.y + e.vb.h * 0.16, 50) : sunDisk(sunX, hz - (e.time === "day" ? 420 : 90), e.time === "day" ? 56 : 80)}
      <rect x={e.vb.x - 400} y={hz - 26} width={e.vb.w + 800} height={30} fill={bank} />{[0.62, 0.72, 0.84].map((x, i) => spire(e.X(x), [120, 160, 110][i] * s, i))}
      {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={e.X(0.04 + i * 0.05)} cy={hz - 16 - q() * 20} r={30 + q() * 20} fill={bank} />)}
      <defs>{gradV(e.uid + "rw", water, hz, wl)}</defs><rect x={e.vb.x - 400} y={hz} width={e.vb.w + 800} height={wl - hz} fill={`url(#${e.uid}rw)`} />
      {!night && <path d={shim} stroke="#FFE7B0" strokeWidth={5} strokeLinecap="round" opacity={0.6} />}
      {steps}
      <defs>{gradV(e.uid + "rg", night ? ["#5E5870", "#3A3448"] : ["#D3BC96", "#B99E78"], e.GY - 14, e.vb.y + e.vb.h)}</defs>{bigRect(e, `url(#${e.uid}rg)`, e.GY - 14)}
    </>, lights: <>{Array.from({ length: 6 }, (_, i) => { const x = e.vb.x + ((i * 230 + e.t * 9) % (e.vb.w + 200)) - 100, y = hz + 40 + (i % 3) * 36; return <g key={i}>{put(e, "diya", x, y, 0.42 * s, {}, `fd${i}`)}</g>; })}
      {[0.12, 0.36, 0.64, 0.88].map((x, i) => <g key={"d" + i}>{put(e, "diya", e.X(x), wl + 14, 0.5 * s, {}, `sd${i}`)}</g>)}{night && starField(e, e.f, e.seed, 30)}</> };
  },
  night_sky_divine: (e) => {
    const cx = e.X(0.5), cy = e.GY - 420, rot = e.t * 3;
    return { ownSky: true, tinted: true, silSafe: true, back: <>
      <defs>{gradV(e.uid + "ns", ["#0E0626", "#2A0F4E", "#5A2884", "#2A1050"], e.vb.y, e.vb.y + e.vb.h)}
        <radialGradient id={e.uid + "nsg"}><stop offset="0" stopColor="#F6D7FF" stopOpacity={0.55} /><stop offset="0.4" stopColor="#B07CE0" stopOpacity={0.22} /><stop offset="1" stopColor="#B07CE0" stopOpacity={0} /></radialGradient></defs>
      {bigRect(e, `url(#${e.uid}ns)`)}
      {[[-0.3, -0.2, 380], [0.35, 0.1, 320], [0, 0.5, 420]].map(([a, b2, r], i) => <circle key={i} cx={cx + a * e.vb.w} cy={cy + b2 * 600} r={r} fill="#B07CE0" opacity={0.07} />)}
      <circle cx={cx} cy={cy} r={560} fill={`url(#${e.uid}nsg)`} />
      <g transform={`rotate(${n1(rot % 360)} ${cx} ${cy})`} fill="none" stroke="#F3D9A0">{[200, 290, 380, 470].map((r, i) => <circle key={r} cx={cx} cy={cy} r={r} strokeWidth={i % 2 ? 1.5 : 3} opacity={0.22 - i * 0.03} strokeDasharray={i % 2 ? "4 18" : undefined} />)}
        {Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30} ${cx} ${cy})`} d={`M${cx} ${cy - 210} L${cx} ${cy - 460}`} strokeWidth={1.5} opacity={0.12} />)}</g>
      <g fill="#9C7CD0" opacity={0.45}>{Array.from({ length: 14 }, (_, i) => <circle key={i} cx={n1(e.vb.x - 100 + i * (e.vb.w + 200) / 13)} cy={n1(e.GY + 40 + 22 * Math.sin(i * 1.7))} r={110} />)}</g>
      <g fill="#C4A8EC" opacity={0.35}>{Array.from({ length: 12 }, (_, i) => <circle key={i} cx={n1(e.vb.x - 40 + i * (e.vb.w + 80) / 11 + 20 * Math.sin(e.t * 0.3 + i))} cy={n1(e.GY + 10 + 16 * Math.cos(i * 2.1))} r={80} />)}</g>
    </>, lights: starField(e, e.f, e.seed + 9, 70) };
  },
  modern_bedroom: (e) => {
    const night = e.time === "night" || e.time === "evening", s = e.ss, fl = e.GY - 60;
    const wall = night ? ["#2E3358", "#3C4370"] : ["#F2E6D6", "#E6D3BC"];
    const wx = e.X(0.72), wy = fl - 560 * s;
    return { ownSky: true, tinted: true, indoor: true, back: <>
      <defs>{gradV(e.uid + "bw", wall)}{gradV(e.uid + "bf", night ? ["#4A3E48", "#33293A"] : ["#C99A6A", "#A87A50"])}</defs>
      {bigRect(e, `url(#${e.uid}bw)`, e.vb.y - 400, fl + 2)}
      <rect x={wx - 150 * s} y={wy} width={300 * s} height={300 * s} rx={8} fill={night ? "#141A3E" : "#BFE1EE"} stroke="#F4F1EA" strokeWidth={12} />
      {night && <>{moonDisk(wx + 70 * s, wy + 70 * s, 26 * s)}<path d={`M${wx - 150 * s} ${wy + 300 * s} L${wx - 150 * s} ${wy + 220 * s} L${wx - 100 * s} ${wy + 220 * s} L${wx - 100 * s} ${wy + 190 * s} L${wx - 40 * s} ${wy + 190 * s} L${wx - 40 * s} ${wy + 240 * s} L${wx + 30 * s} ${wy + 240 * s} L${wx + 30 * s} ${wy + 200 * s} L${wx + 150 * s} ${wy + 200 * s} L${wx + 150 * s} ${wy + 300 * s} Z`} fill="#232A52" />
        {Array.from({ length: 8 }, (_, i) => <rect key={i} x={wx - 130 * s + i * 34 * s} y={wy + 250 * s + (i % 2) * 18} width={8} height={10} fill="#FFD66B" opacity={0.85} />)}</>}
      <path d={`M${wx} ${wy} L${wx} ${wy + 300 * s} M${wx - 150 * s} ${wy + 150 * s} L${wx + 150 * s} ${wy + 150 * s}`} stroke="#F4F1EA" strokeWidth={8} />
      {[[0.3, "#C8553D"], [0.44, "#3E6FB0"]].map(([x, c], i) => <rect key={i} x={e.X(x as number) - 50 * s} y={fl - (480 - i * 30) * s} width={100 * s} height={130 * s} rx={6} fill={c as string} opacity={night ? 0.55 : 0.8} />)}
      {bigRect(e, `url(#${e.uid}bf)`, fl)}
      <ellipse cx={e.X(0.5)} cy={e.GY + 70} rx={340 * s} ry={50} fill={night ? "#5A4A6A" : "#D98E6E"} opacity={0.7} />
      <g transform={`translate(${n1(e.X(0.86))} ${n1(fl + 40)}) scale(${s})`}><rect x={-230} y={-250} width={30} height={250} rx={8} fill="#8A5A3B" /><rect x={-210} y={-120} width={440} height={80} rx={14} fill="#F4F1EA" />
        <rect x={-210} y={-104} width={440} height={64} rx={14} fill={night ? "#4A5A9A" : "#7FA6D9"} /><rect x={-190} y={-150} width={110} height={40} rx={16} fill="#FBFBF6" /><rect x={-210} y={-40} width={440} height={40} fill="#6B4A32" /></g>
      <g transform={`translate(${n1(e.X(0.12))} ${n1(fl + 20)}) scale(${s})`}><rect x={-130} y={-200} width={260} height={18} rx={4} fill="#9A6A42" /><rect x={-120} y={-182} width={14} height={182} fill="#7A4E30" /><rect x={106} y={-182} width={14} height={182} fill="#7A4E30" />
        <rect x={-90} y={-250} width={26} height={50} fill="#C8553D" /><rect x={-62} y={-244} width={22} height={44} fill="#3E6FB0" /><rect x={-38} y={-252} width={24} height={52} fill="#F2C14E" />
        <path d="M60 -200 L60 -300 L20 -330" fill="none" stroke="#3A3F4E" strokeWidth={6} /><path d="M0 -326 L40 -350 L56 -320 Z" fill="#3A3F4E" /></g>
    </>, lights: night ? <g><circle cx={e.X(0.12) + 28 * s} cy={fl + 20 - 312 * s} r={120 * s} fill="#FFD98A" opacity={0.18} /><circle cx={e.X(0.12) + 28 * s} cy={fl + 20 - 312 * s} r={50 * s} fill="#FFE9B0" opacity={0.3} /></g> : null };
  },
  exam_hall: (e) => {
    const s = e.ss, fl = e.GY - 120;
    const student = (x: number, y: number, k: number, c: string, i: number) => <g key={i} transform={`translate(${n1(x)} ${n1(y)}) scale(${n1(k * 100) / 100})`}>
      <path d="M-46 0 L-40 -70 Q0 -88 40 -70 L46 0 Z" fill={c} /><circle cx={0} cy={-104} r={30} fill="#2A2229" /><rect x={-80} y={-6} width={160} height={16} rx={3} fill="#A8794E" /><rect x={-74} y={10} width={10} height={60} fill="#7A5A3A" /><rect x={64} y={10} width={10} height={60} fill="#7A5A3A" /></g>;
    const cols = ["#9CC3E6", "#F2F0E6", "#C9B79C", "#D9A7B0", "#A8C8A0"];
    return { ownSky: true, tinted: true, indoor: true, back: <>
      <defs>{gradV(e.uid + "ew", ["#E6EBDC", "#D3DBC6"])}{gradV(e.uid + "ef", ["#C9C2B0", "#ADA590"], fl, e.vb.y + e.vb.h)}</defs>
      {bigRect(e, `url(#${e.uid}ew)`, e.vb.y - 400, fl + 2)}
      <rect x={e.X(0.5) - 330 * s} y={fl - 560 * s} width={660 * s} height={250 * s} rx={8} fill="#2F4D44" stroke="#8A6A4A" strokeWidth={10} />
      {e.opt?.board_text && <text x={e.X(0.5)} y={fl - 420 * s} textAnchor="middle" fontFamily={display} fontWeight={700} fontSize={56 * s} fill="#F4F1E8" opacity={0.9}>{e.opt.board_text}</text>}
      {put(e, "clock", e.X(0.86), fl - 520 * s, 0.7 * s)}
      {bigRect(e, `url(#${e.uid}ef)`, fl)}
      {Array.from({ length: 5 }, (_, i) => student(e.X(0.1 + i * 0.2), fl + 40, 0.55 * s, cols[i % 5], i))}
      {Array.from({ length: 4 }, (_, i) => student(e.X(0.2 + i * 0.2 + (i > 1 ? 0.06 : -0.06)), fl + 110, 0.72 * s, cols[(i + 2) % 5], 10 + i))}
    </>, front: e.opt?.desk === false ? null : <g transform={`translate(${n1(e.X(e.opt?.desk_x ?? 0.5))} ${n1(e.GY)}) scale(${s})`}>
      <path d="M-170 -206 L170 -206 L190 -186 L-190 -186 Z" fill="#B88A5A" /><path d="M-60 -204 L40 -210 L70 -192 L-30 -188 Z" fill="#FBFBF6" />
      <rect x={-190} y={-186} width={380} height={18} fill="#9A6A42" /><rect x={-170} y={-168} width={340} height={130} fill="#A8794E" /><rect x={-170} y={-38} width={22} height={38} fill="#7A5A3A" /><rect x={148} y={-38} width={22} height={38} fill="#7A5A3A" /></g> };
  },
  city_night: (e) => {
    const hz = e.GY - 70, q = rng(e.seed + 3), s = e.ss;
    let far = `M${e.vb.x - 400} ${hz}`, x = e.vb.x - 400; while (x < e.vb.x + e.vb.w + 400) { const w = 60 + q() * 90, h = 220 + q() * 380; far += ` L${n1(x)} ${n1(hz - h)} L${n1(x + w)} ${n1(hz - h)}`; x += w; } far += ` L${x} ${hz} Z`;
    const near: El[] = []; x = e.vb.x - 60; let i = 0;
    while (x < e.vb.x + e.vb.w + 60) { const w = 120 + q() * 100, h = 160 + q() * 260; const wins: El[] = [];
      for (let yy = hz - h + 24; yy < hz - 30; yy += 38) for (let xx = x + 16; xx < x + w - 24; xx += 30) if (q() > 0.55) wins.push(<rect key={`${n1(xx)}${n1(yy)}`} x={n1(xx)} y={n1(yy)} width={12} height={16} fill="#FFD98A" opacity={0.85} />);
      near.push(<g key={i++}><rect x={n1(x)} y={n1(hz - h)} width={n1(w - 6)} height={n1(h)} fill="#1E2444" />{wins}</g>); x += w; }
    return { ownSky: true, tinted: true, back: <>
      {skyFill(e, "cs", hz, ["#0C1230", "#1E2A5E", "#3E3A7A"])}
      {moonDisk(e.X(0.78), e.vb.y + e.vb.h * 0.15, 48)}
      <path d={far} fill="#2E3466" />{near}
      <rect x={e.vb.x - 400} y={hz} width={e.vb.w + 800} height={60} fill="#3A3E5A" /><rect x={e.vb.x - 400} y={hz + 60} width={e.vb.w + 800} height={e.vb.y + e.vb.h - hz + 340} fill="#262A40" />
      <path d={Array.from({ length: 26 }, (_, j) => `M${-400 + j * 110} ${e.GY + 150} l60 0`).join(" ")} stroke="#6A6E86" strokeWidth={8} />
    </>, lights: <>{starField(e, e.f, e.seed, 24)}{put(e, "lamp_post", e.X(0.2), hz + 50, 0.85 * s)}{put(e, "lamp_post", e.X(0.8), hz + 50, 0.85 * s)}</> };
  },
  phone_screen_closeup: (e) => {
    const sc = e.opt?.screen ?? {}, Hf = e.vb.h, W0 = Math.min(e.vb.w * 0.74, Hf * 0.62 / 2.0);
    const W = W0, H = W * 2.0, cx = e.X(0.5), top = e.vb.y + Hf * 0.07, l = cx - W / 2, fs = W * 0.06;
    const shown = e.at ? e.at(sc, 0) : 0, k = ease((e.f - shown) / 12);
    const body = wrapText(sc.body ?? "We regret to inform you that your application was not selected.", Math.floor(W / (fs * 0.56)) - 2);
    const accent = sc.accent ?? "#3E6FB0";
    const bokeh = Array.from({ length: 9 }, (_, i) => { const q = rng(e.seed + i); return <circle key={i} cx={n1(e.vb.x + q() * e.vb.w)} cy={n1(e.vb.y + q() * Hf)} r={n1(40 + q() * 90)} fill={["#F2C14E", "#E5576E", "#7CA6E0"][i % 3]} opacity={0.08} />; });
    return { ownSky: true, tinted: true, silSafe: true, indoor: true, back: <>
      <defs>{gradV(e.uid + "ph", ["#1A1C2E", "#2C2F48", "#1A1C2E"])}</defs>{bigRect(e, `url(#${e.uid}ph)`)}{bokeh}
      <rect x={l - 14} y={top - 14} width={W + 28} height={H + 28} rx={W * 0.12} fill="#0E0F16" stroke="#3A3E52" strokeWidth={3} />
      <rect x={l} y={top} width={W} height={H} rx={W * 0.09} fill="#F6F7FA" />
      <rect x={cx - W * 0.16} y={top + 12} width={W * 0.32} height={fs * 0.9} rx={fs * 0.45} fill="#0E0F16" />
      <text x={l + W * 0.08} y={top + fs * 1.3} fontFamily={display} fontWeight={700} fontSize={fs * 0.8} fill="#2A2E3A">{sc.time ?? "9:41"}</text>
      <rect x={l} y={top + fs * 2.2} width={W} height={fs * 2.2} fill={accent} /><text x={l + W * 0.08} y={top + fs * 3.6} fontFamily={display} fontWeight={800} fontSize={fs * 1.05} fill="#FFFFFF">{sc.app ?? "Inbox"}</text>
      <g opacity={k} transform={`translate(0 ${n1((1 - k) * 30)})`}>
        <circle cx={l + W * 0.15} cy={top + fs * 6.4} r={fs * 1.1} fill={accent} opacity={0.85} /><text x={l + W * 0.15} y={top + fs * 6.8} textAnchor="middle" fontFamily={display} fontWeight={800} fontSize={fs * 1.1} fill="#FFFFFF">{String(sc.from ?? "A").slice(0, 1)}</text>
        <text x={l + W * 0.3} y={top + fs * 6.1} fontFamily={display} fontWeight={800} fontSize={fs} fill="#1E2230">{sc.from ?? "Admissions Office"}</text>
        <text x={l + W * 0.3} y={top + fs * 7.3} fontFamily={display} fontWeight={500} fontSize={fs * 0.75} fill="#6A7080">{sc.when ?? "now"}</text>
        <text x={l + W * 0.08} y={top + fs * 9.6} fontFamily={display} fontWeight={800} fontSize={fs * 1.15} fill={sc.subject_color ?? "#1E2230"}>{sc.subject ?? "Application status"}</text>
        {body.map((ln, i) => <text key={i} x={l + W * 0.08} y={top + fs * (11.4 + i * 1.45)} fontFamily={display} fontWeight={500} fontSize={fs * 0.92} fill="#3A3F4E">{ln}</text>)}
      </g>
      {sc.hands !== false && <g fill={skinCol(sc.skin ?? "wheat")} stroke={OL} strokeWidth={OW * 0.6}><path d={`M${l - 30} ${top + H * 0.78} Q${l - 40} ${top + H + 60} ${l + W * 0.2} ${top + H + 80} L${l + W * 0.06} ${top + H * 0.86} Q${l + 30} ${top + H * 0.74} ${l - 30} ${top + H * 0.78} Z`} />
        <path d={`M${l + W + 30} ${top + H * 0.74} Q${l + W + 44} ${top + H + 60} ${l + W * 0.8} ${top + H + 80} L${l + W * 0.94} ${top + H * 0.84} Q${l + W - 26} ${top + H * 0.7} ${l + W + 30} ${top + H * 0.74} Z`} /></g>}
    </> };
  },
  stage_spotlight: (e) => {
    const s = e.ss, sx = e.X(e.opt?.spot_x ?? 0.5), stage = e.GY + 110;
    const heads = Array.from({ length: 16 }, (_, i) => { const x = e.vb.x - 40 + i * (e.vb.w + 80) / 15, y = stage + 150 + (i % 2) * 18; return <g key={i}><circle cx={n1(x)} cy={n1(y)} r={34} /><rect x={n1(x - 56)} y={n1(y + 26)} width={112} height={200} rx={40} /></g>; });
    const pleats = (x: number, w: number, dir: number) => Array.from({ length: 6 }, (_, i) => <rect key={i} x={n1(dir > 0 ? x + i * w / 6 : x - (i + 1) * w / 6)} y={e.vb.y - 50} width={n1(w / 6 + 1)} height={stage - e.vb.y + 50} fill={i % 2 ? "#6A1020" : "#841828"} />);
    return { ownSky: true, tinted: true, indoor: true, back: <>
      <defs>{gradV(e.uid + "sw", ["#120A1C", "#2E1A3A", "#3A2244"], e.vb.y, stage)}{gradV(e.uid + "sf", ["#6B3E2A", "#3E2418"], e.GY - 60, stage)}</defs>
      {bigRect(e, `url(#${e.uid}sw)`)}
      {bigRect(e, `url(#${e.uid}sf)`, e.GY - 60, stage)}<rect x={e.vb.x - 400} y={stage} width={e.vb.w + 800} height={14} fill="#2A160E" />
      {bigRect(e, "#0E0812", stage + 14)}
    </>, lights: <g>
      <defs><linearGradient id={e.uid + "sb"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF3D0" stopOpacity={0.4} /><stop offset="1" stopColor="#FFF3D0" stopOpacity={0.1} /></linearGradient></defs>
      <path d={`M${sx - 46} ${e.vb.y} L${sx + 46} ${e.vb.y} L${sx + 270 * s} ${e.GY + 30} L${sx - 270 * s} ${e.GY + 30} Z`} fill={`url(#${e.uid}sb)`} />
      <ellipse cx={sx} cy={e.GY + 20} rx={280 * s} ry={56} fill="#FFF3D0" opacity={0.28} /></g>,
      front: <>{pleats(e.vb.x - 20, 200 * s, 1)}{pleats(e.vb.x + e.vb.w + 20, 200 * s, -1)}<g fill="#1E1428">{heads}</g></> };
  },
};
SETTINGS.night_sky = SETTINGS.hilltop;
SETTINGS.temple = SETTINGS.heritage;

/* ═════════ COMEDY CHANNEL (style "katha_comic"): the Idea_001 look for a family cast ═════════
   Soft gradient sets (no thick outlines), modern home props and Sheru the dog. Strategy: strategy/21_comedy_channel_plan.md */
BUILDS.slim_kid = { R: 58, torso: 110, shW: 76, hipW: 68, leg: 118, up: 54, fo: 50, arm: 17, legW: 19, stoop: 0 };
Object.assign(PRESETS, {
  // the family (keep these exact looks in every episode)
  mom: { build: "slim_woman", skin: "wheat", hair: "bun", outfit: "saree", top: "#E2A33B", bottom: "#2F8A84", accent: "#F2C76B", accent2: "#F2C76B", acc: ["bindi", "earrings"], shoes: "brown" },
  papa: { build: "slim", skin: "tan", hair: "side_part", outfit: "shirt", top: "#86A9D6", bottom: "#4A4F5E", accent: "#5A3A28", facial: "moustache", shoes: "brown" },
  pinky: { build: "teen", skin: "wheat", hair: "ponytail", hairColor: "dark", outfit: "hoodie", top: "#A58BD8", bottom: "#2E3A55", accent: "#F6C1D4", acc: ["earrings"], shoes: "white" },
  chintu: { build: "slim_kid", skin: "wheat", hair: "spiky", outfit: "tshirt", top: "#F08A3C", bottom: "#2E3A55", bottomKind: "shorts", accent: "#FFE08A", shoes: "red" },
  dadi: { build: "slim_elder", skin: "wheat", hair: "bun", hairColor: "white", outfit: "saree", top: "#8E3B4E", bottom: "#E9D7E4", accent: "#8E3B4E", accent2: "#8E3B4E", acc: ["glasses", "bindi", "stick"], shoes: "brown" },
} as Record<string, Partial<Look>>);

const SOFT = "#5A4652"; // soft outline for home props in the Idea_001 look
const GS: React.FC<{ sw: number; children: El; [k: string]: any }> = ({ sw, children, ...r }) => (
  <g stroke={SOFT} strokeWidth={sw * 0.6} strokeLinejoin="round" strokeLinecap="round" {...r}>{children}</g>
);
const laddooEl = (x: number, y: number, r: number, key: string, glow = false) => <g key={key}>
  {glow && <circle cx={x} cy={y} r={r * 2.6} fill="#FFE39A" opacity={0.35} stroke="none" />}
  <circle cx={x} cy={y} r={r} fill="#F2A23A" /><circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.35} fill="#FFC870" stroke="none" opacity={0.8} />
  {[[0.3, 0.1], [-0.2, 0.4], [0.5, -0.3], [-0.5, 0], [0.1, -0.55], [0.2, 0.55]].map(([a, b], i) => <circle key={i} cx={x + a * r} cy={y + b * r} r={r * 0.08} fill="#C9721E" stroke="none" />)}
</g>;

Object.assign(PROPS, {
  laddoo: { h: 50, hold: 24, draw: (o: PO) => <GS sw={o.sw}>{laddooEl(0, -24, 24, "l", o.p?.glow)}</GS> },
  sweet_box: { h: 90, draw: (o: PO) => {   // open sweet box; "n": laddoos inside (0-6), "glow": true = holy light on them
    const n = Math.max(0, Math.min(6, o.p?.n ?? 6)), pos = [[-60, -40], [0, -40], [60, -40], [-60, -14], [0, -14], [60, -14]];
    return <GS sw={o.sw}>
      <path d="M-100 -70 L-110 -150 L110 -150 L100 -70 Z" fill="#F3D9A4" /><text x={0} y={-104} textAnchor="middle" fontFamily={display} fontWeight={800} fontSize={26} fill="#B5452F" stroke="none">{o.text ?? "SWEETS"}</text>
      <rect x={-102} y={-72} width={204} height={72} rx={6} fill="#D9572F" /><rect x={-94} y={-66} width={188} height={56} rx={4} fill="#F7E7C6" />
      {pos.slice(0, n).map(([x, y], i) => laddooEl(x, y, 22, "b" + i, o.p?.glow))}
      {n === 0 && <path d="M-60 -30 l4 2 M10 -24 l3 -2 M40 -36 l3 1" stroke="#C9721E" strokeWidth={4} />}
    </GS>;
  } },
  dining_table: { h: 200, draw: (o: PO) => { const c = col(o.c, "#B98258"); return <GS sw={o.sw}>
    <rect x={-250} y={-200} width={500} height={26} rx={8} fill={shade(c, 1.08)} /><path d="M-250 -186 L-262 -120 L262 -120 L250 -186 Z" fill="#F4ECDD" />
    <path d="M-230 -120 Q-200 -108 -170 -120 Q-140 -108 -110 -120 Q-80 -108 -50 -120 Q-20 -108 10 -120 Q40 -108 70 -120 Q100 -108 130 -120 Q160 -108 190 -120 Q220 -108 250 -120" fill="none" stroke="#E2D4BC" strokeWidth={4} />
    <rect x={-226} y={-120} width={20} height={120} rx={5} fill={shade(c, 0.85)} /><rect x={206} y={-120} width={20} height={120} rx={5} fill={shade(c, 0.85)} />
  </GS>; } },
  door: { h: 440, draw: (o: PO) => {   // "open": 0 (closed) … 1 (open), or "opens": [{on, d, to, dur}] to swing it
    const k = o.k ?? 0, W = 210, H = 430, c = col(o.c, "#A8794E");
    return <GS sw={o.sw}>
      <rect x={-W / 2 - 18} y={-H - 18} width={W + 36} height={H + 18} rx={6} fill="#EDE2D2" />
      <defs><linearGradient id={"dh" + o.seed} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3B3550" /><stop offset="1" stopColor="#5A4E66" /></linearGradient></defs>
      <rect x={-W / 2} y={-H} width={W} height={H} fill={`url(#dh${o.seed})`} stroke="none" />
      <g transform={`translate(${-W / 2} 0) scale(${n1(Math.max(0.12, 1 - 0.88 * k) * 1000) / 1000} 1)`}>
        <rect x={0} y={-H} width={W} height={H} rx={4} fill={c} /><rect x={24} y={-H + 30} width={W - 48} height={150} rx={6} fill={shade(c, 1.1)} /><rect x={24} y={-H + 210} width={W - 48} height={180} rx={6} fill={shade(c, 1.1)} />
        <circle cx={W - 26} cy={-H * 0.47} r={10} fill="#E9B949" />
      </g>
    </GS>;
  } },
  fridge: { h: 400, draw: (o: PO) => { const c = col(o.c, "#E4ECEF"); return <GS sw={o.sw}>
    <rect x={-110} y={-400} width={220} height={392} rx={22} fill={c} /><path d="M-110 -250 L110 -250" /><rect x={84} y={-360} width={10} height={80} rx={5} fill="#B9C4CA" /><rect x={84} y={-226} width={10} height={110} rx={5} fill="#B9C4CA" />
    <rect x={-80} y={-210} width={46} height={34} rx={4} fill="#F6C1D4" stroke="none" /><circle cx={-20} cy={-330} r={14} fill="#F2C14E" stroke="none" /><rect x={-70} y={-160} width={40} height={50} rx={4} fill="#FBFBF6" stroke="none" transform="rotate(-6 -50 -135)" />
    <rect x={-96} y={-8} width={192} height={8} fill="#8C9AA2" stroke="none" />
  </GS>; } },
  sofa: { h: 210, draw: (o: PO) => { const c = col(o.c, "#4E8C9A"), d = shade(c, 0.86); return <GS sw={o.sw}>
    <rect x={-250} y={-210} width={500} height={130} rx={40} fill={d} /><rect x={-262} y={-110} width={524} height={76} rx={24} fill={c} />
    <rect x={-290} y={-160} width={70} height={130} rx={28} fill={d} /><rect x={220} y={-160} width={70} height={130} rx={28} fill={d} />
    <rect x={-160} y={-190} width={120} height={80} rx={20} fill="#F2C14E" transform="rotate(-8 -100 -150)" /><rect x={-242} y={-34} width={16} height={34} fill="#5A3A28" /><rect x={226} y={-34} width={16} height={34} fill="#5A3A28" />
  </GS>; } },
  tv: { h: 300, draw: (o: PO) => {   // TV on a low cabinet; "on": false = screen off
    const on = o.p?.on !== false, fl = 0.85 + 0.15 * Math.sin(o.f * 0.9 + o.seed);
    return <GS sw={o.sw}>
      <rect x={-200} y={-110} width={400} height={110} rx={10} fill="#9A6A42" /><path d="M-200 -56 L200 -56 M0 -110 L0 0" stroke="#7A5234" strokeWidth={4} />
      <rect x={-150} y={-300} width={300} height={176} rx={10} fill="#22252E" /><rect x={-138} y={-288} width={276} height={152} rx={4} fill={on ? "#7FC2D9" : "#3A3F4E"} stroke="none" opacity={on ? fl : 1} />
      {on && <><circle cx={-60} cy={-220} r={26} fill="#F6C1D4" stroke="none" opacity={0.9} /><rect x={-20} y={-240} width={120} height={14} rx={7} fill="#FFFFFF" stroke="none" opacity={0.7} /><rect x={-20} y={-212} width={80} height={12} rx={6} fill="#FFFFFF" stroke="none" opacity={0.5} /></>}
      <rect x={-20} y={-124} width={40} height={14} fill="#22252E" />
    </GS>;
  } },
  newspaper: { h: 110, hold: 56, draw: (o: PO) => <GS sw={o.sw}><rect x={-70} y={-110} width={140} height={104} rx={3} fill="#F4F1EA" /><rect x={-58} y={-98} width={116} height={16} fill="#3A3F4E" stroke="none" />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={-58} y={-74 + i * 16} width={i % 2 ? 50 : 116} height={8} fill="#B9B4AA" stroke="none" />)}<rect x={8} y={-58} width={50} height={40} fill="#C9C2B4" stroke="none" /></GS> },
  teeth_glass: { h: 90, draw: (o: PO) => <GS sw={o.sw}><path d="M-34 -90 L34 -90 L28 0 L-28 0 Z" fill="#DDF1F7" opacity={0.85} /><path d="M-31 -60 L31 -60 L28 0 L-28 0 Z" fill="#AEDCEB" opacity={0.8} stroke="none" />
    <path d="M-20 -30 Q0 -52 20 -30 Q0 -40 -20 -30 Z" fill="#F4A3AE" /><path d="M-16 -32 L-12 -24 L-6 -33 L0 -24 L6 -33 L12 -24 L16 -32" fill="#FFFFFF" strokeWidth={o.sw * 0.4} />
    {o.f % 40 < 20 && <circle cx={12} cy={-50} r={4} fill="#FFFFFF" stroke="none" opacity={0.8} />}</GS> },
  grocery_bag: { h: 130, hold: 70, draw: (o: PO) => <GS sw={o.sw}><path d="M-30 -110 Q-50 -150 -10 -150 M30 -110 Q50 -150 10 -150" fill="none" stroke="#4E8C5A" strokeWidth={10} />
    <ellipse cx={-18} cy={-118} rx={14} ry={30} fill="#4FB36A" /><circle cx={20} cy={-112} r={18} fill="#E5484D" /><path d="M-60 -110 L60 -110 L52 0 L-52 0 Z" fill="#D9B98A" /><path d="M-56 -86 L56 -86" stroke="#B9976A" /></GS> },
  crumbs: { h: 20, draw: (o: PO) => <g>{[[-14, -4, 5], [6, -12, 4], [16, 2, 5], [-4, 8, 3], [24, -6, 3]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#E0A048" />)}</g> },
  hanging_lamp: { h: 120, sky: true, y: 0.02, light: true, draw: (o: PO) => { const sw = 1 + 0.03 * Math.sin(o.t * 1.3); return <g transform={`rotate(${n1(2 * Math.sin(o.t * 1.1))} 0 -400)`}>
    <path d={`M-70 60 L70 60 L${n1(420 * sw)} 760 L${n1(-420 * sw)} 760 Z`} fill="#FFF3C4" opacity={0.18} /><path d="M0 -400 L0 10" stroke="#2A2233" strokeWidth={5} />
    <path d="M-80 60 Q-70 10 0 6 Q70 10 80 60 Z" fill="#3E5A4E" stroke="#2A2233" strokeWidth={4} /><ellipse cx={0} cy={62} rx={40} ry={10} fill="#FFF6D0" /></g>; } },
  dog: { h: 170, draw: (o: PO) => {   // Sheru: "mood": sit (default) | happy | guilty | sleep | alert
    const m = o.p?.mood ?? "sit", c = col(o.c, "#C98B4E"), d = shade(c, 0.78), wag = m === "guilty" || m === "sleep" ? 6 * Math.sin(o.t * 2) : 22 * Math.sin(o.t * 12 + o.seed);
    const ear = m === "guilty" ? 26 : m === "alert" ? -18 : 6, tilt = m === "alert" ? -8 : m === "guilty" ? 6 : 2 * Math.sin(o.t * 1.6);
    const blink = (o.f + (o.seed % 50)) % 110 < 4 || m === "sleep";
    return <GS sw={o.sw}>
      <path d={`M-58 -30 Q-110 -40 ${-120 + wag * 0.4} ${-80 - Math.abs(wag)}`} fill="none" stroke={SOFT} strokeWidth={22} /><path d={`M-58 -30 Q-110 -40 ${-120 + wag * 0.4} ${-80 - Math.abs(wag)}`} fill="none" stroke={c} strokeWidth={14} />
      <ellipse cx={-10} cy={-56} rx={70} ry={58} fill={c} /><ellipse cx={20} cy={-66} rx={30} ry={42} fill="#F6E9D6" stroke="none" />
      <rect x={6} y={-60} width={24} height={60} rx={12} fill={c} /><rect x={38} y={-60} width={24} height={60} rx={12} fill={c} /><ellipse cx={20} cy={-4} rx={18} ry={9} fill="#F6E9D6" /><ellipse cx={52} cy={-4} rx={18} ry={9} fill="#F6E9D6" />
      <rect x={-6} y={-122} width={70} height={14} rx={7} fill="#D94A4A" /><circle cx={34} cy={-104} r={8} fill="#F2C14E" />
      <g transform={`translate(34 -150) rotate(${n1(tilt)})`}>
        <path d={`M-38 -30 Q-70 ${-10 + ear} -58 ${30 + ear}`} fill={d} strokeWidth={o.sw * 0.6} /><path d={`M30 -34 Q70 ${-14 + ear} 58 ${26 + ear}`} fill={d} strokeWidth={o.sw * 0.6} />
        <ellipse cx={0} cy={0} rx={50} ry={46} fill={c} /><ellipse cx={8} cy={24} rx={34} ry={24} fill="#F6E9D6" />
        {blink ? <path d="M-24 -6 q8 6 16 0 M14 -6 q8 6 16 0" fill="none" strokeWidth={o.sw * 0.8} />
          : <><ellipse cx={-16} cy={-6} rx={9} ry={m === "alert" ? 13 : 11} fill="#2A1E26" stroke="none" /><ellipse cx={22} cy={-6} rx={9} ry={m === "alert" ? 13 : 11} fill="#2A1E26" stroke="none" />
            <circle cx={-13} cy={-10} r={3.5} fill="#FFFFFF" stroke="none" /><circle cx={25} cy={-10} r={3.5} fill="#FFFFFF" stroke="none" />
            {m === "guilty" && <path d="M-28 -22 L-6 -16 M10 -16 L32 -22" fill="none" strokeWidth={o.sw * 0.7} />}</>}
        <ellipse cx={8} cy={14} rx={11} ry={8} fill="#2A1E26" />
        {m === "happy" ? <path d="M-4 26 Q8 50 20 26 Z" fill="#F07C8C" strokeWidth={o.sw * 0.5} /> : <path d="M-6 30 Q8 38 22 30" fill="none" strokeWidth={o.sw * 0.6} />}
      </g>
      {m === "sleep" && <text x={90} y={-200} fontFamily={display} fontWeight={800} fontSize={40} fill="#FFFFFF" stroke="none" opacity={0.8}>z</text>}
    </GS>;
  } },
} as Record<string, PropDef>);

/** soft "home" walls + floor (Idea_001 look: gradients, no outlines) */
const HOME_WALL: Record<string, string[]> = { day: ["#F6EBDD", "#EBD9C4"], dawn: ["#F3E0D6", "#E6CCC0"], evening: ["#F0D2BC", "#D9AE94"], night: ["#2B3158", "#3A4272"] };
const homeShell = (e: Env, id: string, floor: string[]) => {
  const fl = e.GY - 60, wall = HOME_WALL[tk(e)] ?? HOME_WALL.day;
  return <><defs>{gradV(e.uid + id + "w", wall)}{gradV(e.uid + id + "f", e.night ? ["#4A3E52", "#2E2638"] : floor, fl, e.vb.y + e.vb.h)}</defs>
    {bigRect(e, `url(#${e.uid}${id}w)`, e.vb.y - 400, fl + 2)}
    <rect x={e.vb.x - 400} y={fl - 120} width={e.vb.w + 800} height={120} fill={e.night ? "#262B4E" : shade(wall[1], 0.95)} opacity={0.7} />
    <rect x={e.vb.x - 400} y={fl - 124} width={e.vb.w + 800} height={6} fill={e.night ? "#3C4370" : shade(wall[1], 0.86)} />
    {bigRect(e, `url(#${e.uid}${id}f)`, fl)}</>;
};
const softWindow = (e: Env, x: number, y: number, w: number, h: number, key: string, curtain = "#4E8C9A") => {
  const sky = DSKY[tk(e)] ?? DSKY.day;
  return <g key={key}>
    <defs>{gradV(e.uid + key, sky, y, y + h)}</defs>
    <rect x={x - w / 2} y={y} width={w} height={h} rx={8} fill={`url(#${e.uid}${key})`} stroke="#F4F1EA" strokeWidth={12} />
    {e.night ? moonDisk(x + w * 0.2, y + h * 0.28, 24, key + "m") : e.time === "evening" || e.time === "dawn" ? sunDisk(x - w * 0.1, y + h * 0.8, 30, "#FFE2A6", "#FFC67A", key + "s") : <ellipse cx={x + w * 0.15} cy={y + h * 0.35} rx={50} ry={16} fill="#FFFFFF" opacity={0.75} />}
    <path d={`M${x} ${y} L${x} ${y + h} M${x - w / 2} ${y + h / 2} L${x + w / 2} ${y + h / 2}`} stroke="#F4F1EA" strokeWidth={8} />
    <path d={`M${x - w / 2 - 50} ${y - 24} L${x - w / 2 + 30} ${y - 24} Q${x - w / 2 + 10} ${y + h * 0.5} ${x - w / 2 + 40} ${y + h + 40} L${x - w / 2 - 50} ${y + h + 40} Z`} fill={curtain} opacity={0.9} />
    <path d={`M${x + w / 2 + 50} ${y - 24} L${x + w / 2 - 30} ${y - 24} Q${x + w / 2 - 10} ${y + h * 0.5} ${x + w / 2 - 40} ${y + h + 40} L${x + w / 2 + 50} ${y + h + 40} Z`} fill={curtain} opacity={0.9} />
    <rect x={x - w / 2 - 70} y={y - 34} width={w + 140} height={12} rx={6} fill="#8A5A3B" />
  </g>;
};
/** soft diagonal light from a window across the room (the Idea_001 light-beam feel indoors) */
const sunbeam = (e: Env, x: number, y: number, w: number, h: number, key: string) => {
  const warm = e.time === "evening" || e.time === "dawn", c = warm ? "#FFC98A" : "#FFF4D6", fl = e.GY + 40, dx = (fl - y) * 0.45;
  return <g key={key} opacity={0.9}><defs><linearGradient id={e.uid + key} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} stopOpacity={warm ? 0.38 : 0.3} /><stop offset="1" stopColor={c} stopOpacity={0.04} /></linearGradient></defs>
    <path d={`M${n1(x - w / 2)} ${n1(y)} L${n1(x + w / 2)} ${n1(y)} L${n1(x + w / 2 + dx + w * 0.6)} ${n1(fl)} L${n1(x - w / 2 + dx - w * 0.2)} ${n1(fl)} Z`} fill={`url(#${e.uid + key})`} />
    <ellipse cx={n1(x + dx + w * 0.2)} cy={n1(fl - 20)} rx={n1(w * 0.95)} ry={34} fill={c} opacity={warm ? 0.22 : 0.16} /></g>;
};
Object.assign(SETTINGS, {
  living_room: (e: Env) => {   // options: window_x (0.22), frame (true), plant (true)
    const s = e.ss, fl = e.GY - 60, wx = e.X(e.opt?.window_x ?? 0.22);
    return { ownSky: true, tinted: true, indoor: true, back: <>
      {homeShell(e, "lr", ["#D7A878", "#B98A5E"])}
      {softWindow(e, wx, fl - 600 * s, 280 * s, 300 * s, "lrw")}
      {e.opt?.frame !== false && <g transform={`translate(${n1(e.X(0.62))} ${n1(fl - 560 * s)}) scale(${s})`}><rect x={-120} y={-80} width={240} height={160} rx={6} fill="#F4F1EA" stroke="#8A5A3B" strokeWidth={10} />
        {[[-60, "#E2A33B", 1], [-15, "#86A9D6", 1.1], [30, "#8E3B4E", 0.95], [70, "#F08A3C", 0.7]].map(([x, c, k], i) => <g key={i}><circle cx={x as number} cy={-10 - 20 * (k as number)} r={16 * (k as number)} fill="#E5AD82" /><rect x={(x as number) - 18 * (k as number)} y={-6} width={36 * (k as number)} height={70} rx={14} fill={c as string} /></g>)}</g>}
      <ellipse cx={e.X(0.5)} cy={e.GY + 60} rx={420 * s} ry={58} fill={e.night ? "#5A4A6A" : "#C9705A"} opacity={0.55} />
      <ellipse cx={e.X(0.5)} cy={e.GY + 60} rx={360 * s} ry={42} fill="none" stroke={e.night ? "#7A6A8A" : "#F2C9A0"} strokeWidth={6} opacity={0.6} />
      {e.opt?.plant !== false && <g transform={`translate(${n1(e.X(0.94))} ${n1(fl + 30)}) scale(${s})`}><path d="M-40 0 L-34 -70 L34 -70 L40 0 Z" fill="#C8553D" />
        {[-50, -20, 10, 40].map((a, i) => <ellipse key={i} cx={0} cy={-130} rx={22} ry={70} fill={i % 2 ? "#4FA36A" : "#3E8E5A"} transform={`rotate(${a + 3 * Math.sin(e.t + i)} 0 -70)`} />)}</g>}
    </>, lights: e.night ? <g><circle cx={e.X(0.08)} cy={fl - 380 * s} r={200 * s} fill="#FFD98A" opacity={0.14} /><circle cx={e.X(0.08)} cy={fl - 380 * s} r={70 * s} fill="#FFE9B0" opacity={0.3} /></g> : sunbeam(e, wx, fl - 600 * s, 280 * s, 300 * s, "lrb") };
  },
  kitchen: (e: Env) => {   // options: window (true)
    const s = e.ss, fl = e.GY - 60, ct = fl - 200 * s;
    const tile = e.night ? "#323A62" : "#E6EEE6";
    return { ownSky: true, tinted: true, indoor: true, back: <>
      {homeShell(e, "kt", ["#CFC3B0", "#ADA08A"])}
      <rect x={e.vb.x - 400} y={ct - 230 * s} width={e.vb.w + 800} height={230 * s} fill={tile} opacity={0.9} />
      {Array.from({ length: 40 }, (_, i) => <path key={i} d={`M${n1(e.vb.x - 400 + i * 70 * s)} ${n1(ct - 230 * s)} L${n1(e.vb.x - 400 + i * 70 * s)} ${n1(ct)}`} stroke={e.night ? "#3C4570" : "#D6E0D6"} strokeWidth={3} />)}
      {e.opt?.window !== false && softWindow(e, e.X(0.5), ct - 520 * s, 260 * s, 230 * s, "ktw", "#E2A33B")}
      {[0.12, 0.3, 0.7, 0.88].map((x, i) => <g key={i}><rect x={n1(e.X(x) - 95 * s)} y={n1(ct - 600 * s)} width={n1(190 * s)} height={n1(150 * s)} rx={8} fill={e.night ? "#5A4E66" : "#C9A57A"} />
        <path d={`M${n1(e.X(x))} ${n1(ct - 596 * s)} L${n1(e.X(x))} ${n1(ct - 454 * s)}`} stroke={e.night ? "#4A4058" : "#B08E64"} strokeWidth={4} /><rect x={n1(e.X(x) - 14 * s)} y={n1(ct - 500 * s)} width={n1(8 * s)} height={n1(30 * s)} rx={3} fill="#F4E6CC" /><rect x={n1(e.X(x) + 6 * s)} y={n1(ct - 500 * s)} width={n1(8 * s)} height={n1(30 * s)} rx={3} fill="#F4E6CC" /></g>)}
      <rect x={e.vb.x - 400} y={n1(ct)} width={e.vb.w + 800} height={n1(22 * s)} fill={e.night ? "#6A6080" : "#EDE6DA"} />
      <rect x={e.vb.x - 400} y={n1(ct + 22 * s)} width={e.vb.w + 800} height={n1(fl - ct - 22 * s)} fill={e.night ? "#4A4260" : "#B98A5E"} />
      {[0.1, 0.26, 0.42, 0.58, 0.74, 0.9].map((x, i) => <circle key={i} cx={n1(e.X(x))} cy={n1(ct + 60 * s)} r={6} fill={e.night ? "#8A80A0" : "#E9D2B0"} />)}
      <g transform={`translate(${n1(e.X(0.3))} ${n1(ct)}) scale(${s})`}><rect x={-60} y={-14} width={120} height={14} rx={4} fill="#3A3F4E" /><path d="M-36 -14 L-32 -70 Q0 -84 32 -70 L36 -14 Z" fill="#C9CED6" /><rect x={-8} y={-96} width={16} height={18} rx={4} fill="#3A3F4E" /></g>
      <g transform={`translate(${n1(e.X(0.72))} ${n1(ct)}) scale(${s})`}><rect x={-14} y={-90} width={28} height={90} rx={8} fill="#E5484D" opacity={0.85} /><rect x={20} y={-70} width={24} height={70} rx={8} fill="#F2C14E" opacity={0.85} /><rect x={-44} y={-60} width={24} height={60} rx={8} fill="#4FA36A" opacity={0.85} /></g>
    </>, lights: e.night ? <g><rect x={e.vb.x - 400} y={n1(ct - 40 * s)} width={e.vb.w + 800} height={n1(40 * s)} fill="#FFD98A" opacity={0.12} /></g> : e.opt?.window !== false ? sunbeam(e, e.X(0.5), ct - 520 * s, 260 * s, 230 * s, "ktb") : null };
  },
});

/** screen overlay for "found footage" (phone camera / CCTV), fixed to the frame: v.overlay = { rec, time, label, tint } */
function overlayEl(v: any, e: Env): El {
  const o = v?.overlay; if (!o) return null;
  const { x, y, w, h } = e.vb, m = Math.min(w, h) * 0.05, L = m * 1.6, fs = Math.min(w, h) * 0.05;
  const lines = Array.from({ length: Math.ceil(h / 6) }, (_, i) => <rect key={i} x={x} y={y + i * 6} width={w} height={2} fill="#000" opacity={0.08} />);
  return <g>
    {o.tint !== false && <rect x={x} y={y} width={w} height={h} fill={o.tint ?? "#3CCB7F"} opacity={0.8} style={{ mixBlendMode: "color" }} />}
    {lines}
    <path d={`M${x + m} ${y + m + L} V${y + m} H${x + m + L} M${x + w - m - L} ${y + m} H${x + w - m} V${y + m + L} M${x + m} ${y + h - m - L} V${y + h - m} H${x + m + L} M${x + w - m - L} ${y + h - m} H${x + w - m} V${y + h - m - L}`} fill="none" stroke="#FFFFFF" strokeWidth={5} opacity={0.85} />
    {o.rec !== false && Math.floor(e.t * 1.4) % 2 === 0 && <circle cx={x + m * 2.2} cy={y + m * 2.3} r={fs * 0.35} fill="#FF3B3B" />}
    {o.rec !== false && <text x={x + m * 2.9} y={y + m * 2.3 + fs * 0.35} fontFamily={display} fontWeight={800} fontSize={fs} fill="#FFFFFF">REC</text>}
    {o.time && <text x={x + w - m * 2} y={y + h - m * 2} textAnchor="end" fontFamily="monospace" fontWeight={700} fontSize={fs * 0.9} fill="#FFFFFF">{o.time}</text>}
    {o.label && <text x={x + m * 2} y={y + h - m * 2} fontFamily="monospace" fontWeight={700} fontSize={fs * 0.7} fill="#FFFFFF" opacity={0.9}>{o.label}</text>}
  </g>;
}

/* ═════════ SCENE RUNTIME ═════════ */
type Line = { s: number; e: number };
type Lay = Env["lay"];
const SKY: Record<string, string[]> = {
  day: ["#6EC6F5", "#BDE8FB"], evening: ["#5B5BB0", "#F49A6C", "#FFD29A"], night: ["#33468E", "#6274B4"],
  dawn: ["#8C8FC4", "#EFA9A0", "#FCDCAE"], storm_day: ["#5F6F84", "#A3B0BE"], storm_evening: ["#4A4E6E", "#9A8090"], storm_night: ["#26304C", "#46516C"],
};
const PLAIN: Record<string, string[]> = { day: ["#FFF4E3", "#FFE3C7"], dawn: ["#FCE3CF", "#F4C8B4"], evening: ["#FFD9C2", "#F7B7A3"], night: ["#2E3560", "#4A4F86"] };
export const FX_IDS = ["lightning", "flash", "sparkle", "glow", "dust", "zoom", "shake", "speedlines", "focus", "confetti", "hearts", "question", "exclaim", "idea", "zzz", "sweat", "anger", "burst", "tears",
  "divine_glow", "sparkles", "petals_fall", "dust_haze", "light_beam", "tremble", "slow_zoom", "split_screen", "year_badge", "text_card"];
/** comic effects that the calm styles (devotional, silhouette) skip unless the scene sets "comic_fx": true */
const COMIC_FX = new Set(["burst", "focus", "speedlines", "anger", "question", "exclaim", "sweat", "idea", "hearts"]);
/** settings whose natural time is not "day" (used when the scene gives no time) */
const DEFAULT_TIME: Record<string, string> = { night_sky: "night", space: "night", night_sky_divine: "night", city_night: "night", forest_ashram: "evening",
  kurukshetra: "dawn", kurukshetra_center: "dawn", river_ghat: "dawn", stage_spotlight: "night", modern_bedroom: "night", phone_screen_closeup: "night" };
const STYLES = ["comic", "devotional", "silhouette", "katha_comic"]; // katha_comic = Idea_001 look + full comedy (comedy channel)

function makeEnv(v: any, f: number, lay: Lay, uid: string, bare = false): Env {
  const VW = lay.wide ? 1920 : lay.tall ? 1100 : lay.feed ? 1180 : 1240;
  const VH = (VW * lay.H) / lay.W;
  const gF = lay.wide ? 860 / 1080 : lay.tall ? 0.64 : lay.feed ? 0.72 : 0.76;
  const GY = 860;
  const vb = { x: (1920 - VW) / 2, y: GY - gF * VH, w: VW, h: VH };
  const bg = v?.bg ?? "village";
  const time = v?.time ?? DEFAULT_TIME[bg] ?? "day";
  const style = STYLES.includes(v?.style) ? v.style : "comic", sil = style === "silhouette";
  const weather = v?.weather ?? "clear";
  return {
    f, t: f / FPS, lay, vb, X: (x: number) => vb.x + x * VW, GY, ss: lay.wide ? 1 : lay.tall ? 0.8 : 0.86, cs: lay.wide ? 1 : lay.tall ? 1.1 : lay.feed ? 1.05 : 1,
    time, weather, wind: weather === "storm" ? 1 : weather === "wind" ? 0.8 : weather === "rain" ? 0.3 : 0.08,
    night: time === "night" && bg !== "space", evening: time === "evening", storm: weather === "storm", seed: hash(bg + "|" + time), bare, uid,
    style, calm: style === "devotional" || style === "silhouette", sil, sunX: vb.x + (v?.sun?.x ?? 0.5) * VW, opt: v ?? {},
  };
}

/** timing helper: {on, d} -> frame, or fallback */
const mkT = (ctx: Ctx) => (o: any, def: number) => (o && (o.on !== undefined || o.d !== undefined) ? ctx.at(o.on ?? 0, o.d ?? 0) : def);
const ctxLines = (ctx: Ctx): Line[] => (ctx as any).lines ?? Array.from({ length: ctx.nLines }, (_, i) => ({ s: ctx.at(i), e: i + 1 < ctx.nLines ? ctx.at(i + 1) - 10 : ctx.dur - 12 }));
const LOOK_KEYS: Record<string, keyof Look> = {
  build: "build", skin: "skin", hair: "hair", hair_color: "hairColor", hairColor: "hairColor", outfit: "outfit", top: "top", bottom: "bottom",
  accent: "accent", accent2: "accent2", shoes: "shoes", bottom_kind: "bottomKind", bottomKind: "bottomKind", facial: "facial", acc: "acc", face: "face", weapon: "weapon",
};
function lookOf(c: any): Look {
  const L: Look = { ...DEF, ...(PRESETS[c.who] ?? PRESETS.man) } as Look;
  for (const k of Object.keys(LOOK_KEYS)) if (c[k] !== undefined && k !== "face") (L as any)[LOOK_KEYS[k]] = c[k];
  if (c.add_acc) L.acc = [...L.acc, ...c.add_acc];
  if (c.outfit === "hero" && c.bottom === undefined) L.bottom = L.top;
  if (c.outfit && c.outfit !== (PRESETS[c.who] ?? {}).outfit && c.bottom_kind === undefined && !(L.outfit === "school")) L.bottomKind = "";
  if (L.outfit === "hero" && c.acc === undefined) L.acc = L.acc.filter((a) => a !== "stick");
  return L;
}
type CharInfo = { x: number; y: number; top: number; cy: number; s: number; face: number; h: number; hx: number; hy: number; hr: number; divine: boolean };

function moveX(moves: any[], x0: number, f: number, T: (o: any, d: number) => number, e: Env, speed: number) {
  let x = x0, moving = 0, dir = 0;
  for (const m of moves) {
    if (m?.to === undefined) continue;
    const st = T(m, 0), dist = Math.abs(m.to - x) * e.vb.w;
    const dur = m.dur ? m.dur * FPS : Math.max(10, (dist / speed) * FPS);
    if (f < st) break;
    const k = (f - st) / dur;
    if (k < 1) { dir = Math.sign(m.to - x); x = lerp(x, m.to, ease(k)); moving = 1; break; }
    dir = Math.sign(m.to - x) || dir; x = m.to;
  }
  return { x, moving, dir };
}

function charStates(v: any, e: Env, ctx: Ctx, lines: Line[], set: SetOut): { cs: CS; info: CharInfo; z: number; i: number; lit?: boolean }[] {
  const T = mkT(ctx), f = e.f;
  const fxs: any[] = v?.fx ?? [];
  return (v?.chars ?? []).map((c: any, i: number) => {
    const look = lookOf(c);
    const seed = hash((c.who ?? "c") + i);
    const b = BUILDS[look.build] ?? BUILDS.adult;
    // pose timeline
    const ent = [{ pose: c.pose ?? "stand", at: -1e9, face: c.face }, ...(c.poses ?? []).map((p: any) => ({ pose: p.pose, at: T(p, 0), face: p.face }))]
      .sort((a: any, b2: any) => a.at - b2.at);
    let ci = 0; ent.forEach((q: any, k: number) => { if (f >= q.at) ci = k; });
    const cur = ent[ci];
    const pk = (f - Math.max(cur.at, -ctx.dur)) / FPS;
    let dropAt = -1; for (let k = 0; k <= ci; k++) { if (ent[k].pose === "bow_drop") dropAt = k; else if (ent[k].pose === "hold_bow_ready") dropAt = -1; }
    // position, entering, moving
    const x0 = c.x ?? 0.5;
    const enterAt = c.enter ? T(c, ctx.at(0)) : c.on !== undefined || c.d !== undefined ? T(c, 0) : -1;
    const flyish = cur.pose === "fly" || cur.pose === "run";
    const speed = cur.pose === "fly" ? 1100 : cur.pose === "run" ? 650 : 320;
    const moves: any[] = [];
    let start = x0;
    if (c.enter === "left" || c.enter === "right") { start = c.enter === "left" ? -0.15 : 1.15; moves.push({ to: x0, at: enterAt, dur: c.enter_dur ?? (flyish ? 0.8 : Math.max(0.8, (Math.abs(x0 - start) * e.vb.w) / speed)) }); }
    for (const m of Array.isArray(c.move) ? c.move : c.move ? [c.move] : []) moves.push(m);
    const T2 = (o: any, d: number) => (o?.at !== undefined ? o.at : T(o, d));
    const mv = moveX(moves, start, f, T2, e, speed);
    const autoFace = c.flip === true ? -1 : c.flip === false ? 1 : mv.dir ? mv.dir : x0 > 0.55 ? -1 : 1;
    // last move direction sticks after arriving (unless flip given)
    let face = autoFace;
    if (c.flip === undefined && !mv.moving && moves.length) { const done = moves.filter((m) => m.to !== undefined && f >= T2(m, 0)); if (done.length) { const last = done[done.length - 1]; const prevX = done.length > 1 ? done[done.length - 2].to : start; face = Math.sign(last.to - prevX) || face; } }
    // pose (walk while moving), blending
    const moveOverride = mv.moving && !["run", "fly", "jump"].includes(cur.pose) ? (c.run ? "run" : "walk") : cur.pose;
    const tt = f / FPS, calm = e.calm, slow = calm && moveOverride !== "walk" && moveOverride !== "run" ? 0.6 : 1;
    let p = poseAt(moveOverride, tt * slow, seed, b);
    const blendF = calm ? 14 : 8;
    if (ci > 0 && !mv.moving) { const k = ease((f - cur.at) / blendF); if (k < 1) p = mixP(poseAt(ent[ci - 1].pose, tt * slow, seed, b), p, k); }
    let emo = cur.face ?? (p.emo !== "neutral" ? p.emo : look.face || "neutral");
    if (calm && CALM_EMO[emo]) emo = CALM_EMO[emo];
    // talking (mouth flaps while this character's lines play)
    const tl: number[] = c.talk === true ? lines.map((_, k) => k) : Array.isArray(c.talk) ? c.talk : typeof c.talk === "number" ? [c.talk] : [];
    let talk = 0;
    for (const k of tl) {
      const L = lines[k]; if (!L || f < L.s || f > L.e) continue;
      const env = Math.min(1, (f - L.s) / 3, (L.e - f) / 3);
      const m = 0.5 + 0.5 * Math.sin(f * 0.95 + seed), m2 = 0.5 + 0.5 * Math.sin(f * 0.37 + seed * 1.3);
      talk = cl(m * 0.8 + m2 * 0.35 - 0.08) * env * ((f + (seed % 23)) % 19 < 2 ? 0.15 : 1);
    }
    const per = 96 + (seed % 31);
    const blink = (f + (seed % 53)) % per < 4;
    // appear / exit
    let alpha = 1, pop = 1;
    if (enterAt >= 0) {
      if (f < enterAt) alpha = 0;
      else if (c.enter === "fade") alpha = cl((f - enterAt) / 10);
      else if (c.enter !== "left" && c.enter !== "right") pop = backOut((f - enterAt) / 12);
    }
    if (c.exit) { const xa = T(c.exit, ctx.dur); if (f >= xa) { const k = cl((f - xa) / 10); if (c.exit.type === "pop") pop *= 1 - k; else alpha *= 1 - k; } }
    // held prop: explicit "hold", else the preset's weapon (bow / mace / spear) unless the pose needs the hands; false = nothing
    let hold: CS["hold"] = null;
    const h = c.hold === false ? null : typeof c.hold === "string" ? { id: c.hold } : c.hold ?? (look.weapon && PROPS[look.weapon] ? { id: look.weapon, auto: true } : null);
    let dropped = "";
    if (h?.id && PROPS[h.id]) {
      const hs = T(h, -1), he = h.off !== undefined ? ctx.at(h.off, h.off_d ?? 0) : 1e9;
      if (dropAt >= 0 && cur.pose !== "bow_drop") dropped = h.id;
      else if (f >= hs && f < he && !(h.auto && p.busy)) hold = { id: h.id, scale: h.scale ?? PROPS[h.id].holdScale ?? (PROPS[h.id].h > 170 ? 0.55 : 1), c: h.c ?? h.color, text: h.text };
    }
    // trembling: char field "tremble" (true / amount), pose "tremble", or an fx { id: "tremble", char: i }
    let trem = c.tremble === true ? 1 : typeof c.tremble === "number" ? c.tremble : 0;
    if (moveOverride === "tremble") trem = Math.max(trem, 0.8);
    for (const q of fxs) if (q?.id === "tremble" && q.char === i) { const st = T(q, ctx.at(0)), du = q.dur !== undefined ? q.dur * FPS : 1e9; if (f >= st && f <= st + du) trem = Math.max(trem, (q.amount ?? 1) * cl((f - st) / 8) * cl((st + du - f) / 8)); }
    const onSet = !!set.place && c.ground !== true;
    const s = (c.scale ?? 1) * look.scale * e.cs * (onSet ? set.charS ?? 1 : 1);
    const y = c.y !== undefined ? c.y * 1080 : onSet && set.charY !== undefined ? set.charY : e.GY;
    const X = onSet ? set.place!(mv.x) : e.X(mv.x);
    const H = charHeight(look);
    const cs: CS = { look, x: X, y, s, face, p, emo, talk, blink, t: tt, f, seed, alpha, pop, shadow: v?.bg !== "sky" && c.shadow !== false && !e.sil && !onSet, pose: moveOverride, hold, moving: mv.moving,
      seat: c.seat !== false, wind: e.wind, pk, trem, dropped };
    const top = y - (p.lift + H) * s;
    // head centre in the world (for halos): rotate the head point around the hip by the lean
    const g = geom(b), th = ((p.lean + b.stoop) * Math.PI) / 180, dh = -b.leg - g.headY;
    const hxL = dh * Math.sin(th), hyL = -b.leg - dh * Math.cos(th) - p.lift;
    return { cs, info: { x: X, y, top, cy: y - (p.lift + H * 0.55) * s, s, face, h: H * s, hx: X + face * s * hxL, hy: y + s * hyL, hr: b.R * s, divine: !!c.divine }, z: c.z ?? i, i, lit: !!c.lit };
  });
}

function weatherEls(e: Env): El {
  const { vb } = e, out: El[] = [];
  if (e.weather === "rain" || e.weather === "storm") {
    const n = e.storm ? 230 : 140, slant = e.storm ? 0.38 : 0.18, len = e.storm ? 70 : 55, r = rng(e.seed + 31);
    let d = ""; const W = vb.w + 600, Hh = vb.h + 200;
    for (let i = 0; i < n; i++) {
      const sp = (e.storm ? 46 : 34) * (0.8 + 0.4 * r()), y = ((r() * Hh + e.f * sp) % Hh) + vb.y - 100;
      const x = ((r() * W + (y - vb.y) * slant) % W) + vb.x - 300;
      d += `M${n1(x)} ${n1(y)} l${n1(len * slant)} ${len} `;
    }
    out.push(<path key="rain" d={d} stroke="#D7E8FF" strokeOpacity={0.6} strokeWidth={3.2} strokeLinecap="round" />);
    if (e.storm) {
      const seg = 135, k = Math.floor(e.f / seg), r2 = rng(e.seed + k * 13), at = k * seg + 20 + r2() * 70, dt = e.f - at;
      if (dt >= 0 && dt < 7) {
        const bx = vb.x + vb.w * (0.15 + 0.7 * r2()); let bd = `M${bx} ${vb.y}`; let x = bx, y = vb.y;
        while (y < e.GY - 300) { x += (r2() - 0.5) * 90; y += 50 + r2() * 50; bd += ` L${n1(x)} ${n1(y)}`; }
        out.push(<g key="bolt" opacity={dt < 2 || dt === 4 ? 1 : 0.4}><path d={bd} fill="none" stroke="#FFF7C2" strokeOpacity={0.5} strokeWidth={18} /><path d={bd} fill="none" stroke="#FFFFFF" strokeWidth={6} /></g>);
      }
    }
  }
  if (e.weather === "snow") {
    const r = rng(e.seed + 41); const els: El[] = [];
    for (let i = 0; i < 90; i++) {
      const sp = 1.2 + r() * 2, y = ((r() * (vb.h + 100) + e.f * sp) % (vb.h + 100)) + vb.y - 50, x = vb.x + r() * vb.w + 20 * Math.sin(e.f * 0.03 + i);
      els.push(<circle key={i} cx={n1(x)} cy={n1(y)} r={4 + (i % 4) * 2} fill="#FFFFFF" opacity={0.9} />);
    }
    out.push(<g key="snow">{els}</g>);
  }
  if (e.weather === "wind" || e.storm) {
    const r = rng(e.seed + 51); const els: El[] = [];
    for (let i = 0; i < (e.storm ? 10 : 14); i++) {
      const sp = 14 + r() * 10, x = ((r() * (vb.w + 400) + e.f * sp) % (vb.w + 400)) + vb.x - 200, y = vb.y + r() * (e.GY - vb.y + 60);
      els.push(i % 2 ? <path key={i} d={`M${n1(x)} ${n1(y)} q60 -14 120 0`} fill="none" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={4} strokeLinecap="round" />
        : <ellipse key={i} cx={n1(x)} cy={n1(y + 12 * Math.sin(e.f * 0.2 + i))} rx={12} ry={6} fill="#6BB85A" stroke={OL} strokeWidth={2.5} transform={`rotate(${(e.f * 9 + i * 40) % 360} ${n1(x)} ${n1(y)})`} />);
    }
    out.push(<g key="wind">{els}</g>);
  }
  return <>{out}</>;
}
function stormFlash(e: Env): number {
  if (!e.storm) return 0;
  const seg = 135, k = Math.floor(e.f / seg), r2 = rng(e.seed + k * 13), at = k * seg + 20 + r2() * 70, dt = e.f - at;
  return dt >= 0 && dt < 7 ? (dt < 2 ? 0.45 : dt === 4 ? 0.3 : 0.1) : 0;
}

type FxOut = { behind: El[]; over: El[]; flash: number; zoom: number; shake: Pt; focus: Pt | null };
function fxEls(v: any, e: Env, ctx: Ctx, infos: CharInfo[]): FxOut {
  const T = mkT(ctx), out: FxOut = { behind: [], over: [], flash: 0, zoom: 1, shake: [0, 0], focus: null };
  const DUR: Record<string, number> = { lightning: 2.2, flash: 0.5, sparkle: 2.5, dust: 1.1, shake: 0.6, burst: 1.6, hearts: 2.6, question: 2.6, exclaim: 2.0, idea: 2.6, sweat: 2.2, anger: 2.2, focus: 1.5, tears: 2.6 };
  (v?.fx ?? []).forEach((fx: any, i: number) => {
    const id = fx.id, st = T(fx, ctx.at(0)), dt = e.f - st;
    const dur = fx.dur !== undefined ? fx.dur * FPS : DUR[id] !== undefined ? DUR[id] * FPS : 1e9;
    if (dt < 0 || dt > dur + 12) return;
    const ci = fx.char !== undefined ? infos[fx.char] : undefined;
    const tx = ci ? ci.x : e.X(fx.x ?? 0.5), ty = ci ? ci.cy : fx.y !== undefined ? fx.y * 1080 : e.GY - 260;
    const headY = ci ? ci.top : ty - 200, sc = ci ? ci.s : 1;
    const fade = cl((dur + 12 - dt) / 12), r = rng(hash(id + i));
    const key = `${id}${i}`;
    const appear = backOut(dt / 10);
    switch (id) {
      case "lightning": {
        if (dt < 12) {
          let bd = `M${tx + 60} ${e.vb.y - 40}`; let x = tx + 60, y = e.vb.y - 40; const r2 = rng(hash("lb" + i));
          while (y < headY - 10) { x += (r2() - 0.5) * 80 + (tx - x) * 0.15; y += 40 + r2() * 40; bd += ` L${n1(x)} ${n1(Math.min(y, headY))}`; }
          out.over.push(<g key={key} opacity={dt < 3 || (dt > 5 && dt < 8) ? 1 : 0.35}><path d={bd} fill="none" stroke="#FFF29A" strokeOpacity={0.55} strokeWidth={34} strokeLinejoin="round" /><path d={bd} fill="none" stroke="#FFFFFF" strokeWidth={10} strokeLinejoin="round" /></g>);
          out.flash = Math.max(out.flash, dt < 3 ? 0.85 : 0.85 * (1 - dt / 12));
          out.shake = [10 * Math.sin(e.f * 2.7), 7 * Math.cos(e.f * 3.3)];
        }
        if (dt < dur) out.behind.push(<circle key={key + "g"} cx={tx} cy={ty} r={(170 + 25 * Math.sin(e.f * 0.5)) * sc} fill={`url(#${e.uid}glow)`} opacity={fade} />);
        break;
      }
      case "flash": out.flash = Math.max(out.flash, 0.8 * (1 - dt / dur)); break;
      case "glow": out.behind.push(<circle key={key} cx={tx} cy={ty} r={(180 + 20 * Math.sin(e.f * 0.25)) * sc * appear} fill={`url(#${e.uid}glow)`} opacity={fade} />); break;
      case "sparkle": {
        const els: El[] = [];
        for (let k = 0; k < 9; k++) {
          const a = r() * TAU, rad = (120 + r() * 140) * sc, ph = r() * TAU, s2 = 0.5 + 0.5 * Math.sin(e.f * 0.3 + ph);
          els.push(<path key={k} d={spark4(18 + 14 * s2)} transform={`translate(${n1(tx + Math.cos(a) * rad)} ${n1(ty + Math.sin(a) * rad * 0.9)}) rotate(${e.f * 3})`} fill={k % 3 ? "#FFF3A0" : "#FFFFFF"} stroke={OL} strokeWidth={3} opacity={s2 * fade * appear} />);
        }
        out.over.push(<g key={key}>{els}</g>); break;
      }
      case "dust": {
        const els: El[] = [], k = dt / dur;
        for (let q = 0; q < 7; q++) { const a = Math.PI + (q / 6) * Math.PI, rad = 30 + k * 120; els.push(<circle key={q} cx={n1(tx + Math.cos(a) * rad * 1.6 * sc)} cy={n1((ci ? ci.y : e.GY) - 10 + Math.sin(a) * rad * 0.4)} r={(26 + k * 30) * sc} fill="#E8DCC8" stroke={OL} strokeWidth={3} opacity={(1 - k) * 0.9} />); }
        out.over.push(<g key={key}>{els}</g>); break;
      }
      case "zoom": { const k = ease(dt / 9) * (fx.dur !== undefined ? fade : 1); out.zoom *= 1 + (fx.amount ?? 0.18) * k; out.focus = [tx, ty]; break; }
      case "shake": { const k = 1 - dt / dur; if (k > 0) out.shake = [out.shake[0] + 14 * k * Math.sin(e.f * 2.7), out.shake[1] + 10 * k * Math.cos(e.f * 3.1)]; break; }
      case "speedlines": {
        let d = ""; const dir = fx.dir === "right" ? 1 : -1;
        for (let k = 0; k < 26; k++) { const y = e.vb.y + r() * e.vb.h, len = 160 + r() * 260, sp = 70 + r() * 50; const x = dir < 0 ? e.vb.x + e.vb.w + 300 - ((r() * (e.vb.w + 600) + e.f * sp) % (e.vb.w + 600)) : e.vb.x - 300 + ((r() * (e.vb.w + 600) + e.f * sp) % (e.vb.w + 600)); d += `M${n1(x)} ${n1(y)} l${-dir * len} 0 `; }
        out.over.push(<path key={key} d={d} stroke="#FFFFFF" strokeOpacity={0.55 * fade * cl(dt / 6)} strokeWidth={6} strokeLinecap="round" />); break;
      }
      case "focus": {
        let d = ""; for (let k = 0; k < 44; k++) { const a = (k / 44) * TAU + r() * 0.08, r0 = 340 + r() * 120, r1 = 1400; const w = 0.012 + r() * 0.012; d += `M${n1(tx + Math.cos(a) * r0)} ${n1(ty + Math.sin(a) * r0)} L${n1(tx + Math.cos(a - w) * r1)} ${n1(ty + Math.sin(a - w) * r1)} L${n1(tx + Math.cos(a + w) * r1)} ${n1(ty + Math.sin(a + w) * r1)} Z `; }
        out.over.push(<path key={key} d={d} fill="#FFFFFF" opacity={0.5 * fade * cl(dt / 4)} />); break;
      }
      case "confetti": {
        const els: El[] = [], cs2 = [COL.red, COL.yellow, COL.blue, COL.green, COL.pink, COL.orange, COL.purple];
        for (let k = 0; k < 70; k++) { const x0 = e.vb.x + r() * e.vb.w, sp = 4 + r() * 5, y = e.vb.y - 40 + ((dt * sp + r() * 300) % (e.vb.h + 80)), x = x0 + 30 * Math.sin(e.f * 0.08 + k); els.push(<rect key={k} x={-9} y={-5} width={18} height={10} fill={cs2[k % cs2.length]} transform={`translate(${n1(x)} ${n1(y)}) rotate(${n1((e.f * (4 + (k % 5)) + k * 33) % 360)})`} />); }
        out.over.push(<g key={key} opacity={fade}>{els}</g>); break;
      }
      case "hearts": {
        const els: El[] = [];
        for (let k = 0; k < 6; k++) { const ph = (dt / FPS + k * 0.4) % 2.0, u = ph / 2; els.push(<path key={k} d={heartD(22 + 8 * (k % 2))} transform={`translate(${n1(tx + (k - 2.5) * 34 * sc + 14 * Math.sin(e.f * 0.15 + k))} ${n1(headY + 30 - u * 220)})`} fill="#F0506E" stroke={OL} strokeWidth={3} opacity={(1 - u) * fade} />); }
        out.over.push(<g key={key}>{els}</g>); break;
      }
      case "question": case "exclaim": {
        const ch = id === "question" ? "?" : "!", bob = 6 * Math.sin(e.f * 0.2);
        out.over.push(<g key={key} transform={`translate(${n1(tx + 70 * sc)} ${n1(headY - 30 + bob)}) scale(${appear * fade})`}><text x={0} y={0} textAnchor="middle" fontFamily={display} fontWeight={900} fontSize={130} fill={id === "question" ? "#3D83DB" : "#E5484D"} stroke={OL} strokeWidth={6} paintOrder="stroke">{ch}</text></g>);
        break;
      }
      case "idea": out.over.push(<g key={key} transform={`translate(${n1(tx + 40 * sc)} ${n1(headY - 90)}) scale(${0.8 * appear * fade})`}>{PROPS.light_bulb.draw({ sw: 6, t: e.t, f: e.f, night: false, wind: 0, seed: 1, e })}</g>); break;
      case "zzz": {
        const els: El[] = [];
        for (let k = 0; k < 3; k++) { const u = ((dt / FPS) * 0.5 + k / 3) % 1; els.push(<text key={k} x={n1(tx + 50 * sc + u * 80)} y={n1(headY + 20 - u * 160)} fontFamily={display} fontWeight={900} fontSize={40 + u * 40} fill="#FFFFFF" stroke={OL} strokeWidth={5} paintOrder="stroke" opacity={1 - u}>Z</text>); }
        out.over.push(<g key={key}>{els}</g>); break;
      }
      case "sweat": out.over.push(<path key={key} d="M0 -26 Q16 0 0 12 Q-16 0 0 -26 Z" transform={`translate(${n1(tx + 75 * sc)} ${n1(headY + 50 * sc + (dt % 30) * 1.2)})`} fill="#9ED8F5" stroke={OL} strokeWidth={4} opacity={fade} />); break;
      case "tears": {
        const els: El[] = [];
        for (let k = 0; k < 2; k++) { const u = ((dt / FPS) * 1.4 + k * 0.5) % 1; els.push(<path key={k} d="M0 -14 Q9 0 0 7 Q-9 0 0 -14 Z" transform={`translate(${n1(tx + (k ? 36 : -20) * sc)} ${n1(headY + (95 + u * 60) * sc)})`} fill="#9ED8F5" stroke={OL} strokeWidth={3} opacity={(1 - u) * fade} />); }
        out.over.push(<g key={key}>{els}</g>); break;
      }
      case "anger": out.over.push(<g key={key} transform={`translate(${n1(tx + 70 * sc)} ${n1(headY + 10)}) scale(${(1 + 0.12 * Math.sin(e.f * 0.6)) * appear * fade})`}>
        {[0, 90, 180, 270].map((a) => <path key={a} transform={`rotate(${a})`} d="M6 -6 Q14 -26 26 -10" fill="none" stroke="#E5484D" strokeWidth={9} strokeLinecap="round" />)}</g>); break;
      case "burst": {
        const txt = fx.text ?? "WOW!", w = Math.max(160, txt.length * 44), bx = fx.x !== undefined ? tx : tx + (ci ? -ci.face * 200 * sc : 0), by = fx.y !== undefined ? ty : headY - 40;
        let d = ""; for (let k = 0; k < 24; k++) { const a = (k / 24) * TAU, rr = k % 2 ? 0.72 : 1; d += `${k ? "L" : "M"}${n1(Math.cos(a) * w * 0.62 * rr)} ${n1(Math.sin(a) * w * 0.4 * rr)} `; }
        out.over.push(<g key={key} transform={`translate(${n1(bx)} ${n1(by)}) rotate(${-6 + 2 * Math.sin(e.f * 0.3)}) scale(${appear * fade})`}><path d={d + "Z"} fill="#FFE14D" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
          <text x={0} y={20} textAnchor="middle" fontFamily={display} fontWeight={900} fontSize={64} fill="#E5484D" stroke={OL} strokeWidth={4} paintOrder="stroke">{txt}</text></g>);
        break;
      }
      // ── calm / devotional effects (no outlines, soft light) ──
      case "divine_glow": {   // halo + slowly turning rays behind a character (or a point)
        const R = (fx.r ?? 260) * sc * (0.85 + 0.15 * appear), cy0 = ci ? ci.top + 70 * sc : ty;
        let rays = ""; for (let k = 0; k < 24; k++) { const a = (k / 24) * TAU + e.f * 0.004; const w = 0.05; rays += `M${n1(tx)} ${n1(cy0)} L${n1(tx + Math.cos(a - w) * R * 2.6)} ${n1(cy0 + Math.sin(a - w) * R * 2.6)} L${n1(tx + Math.cos(a + w) * R * 2.6)} ${n1(cy0 + Math.sin(a + w) * R * 2.6)} Z`; }
        const o = fade * cl(dt / 18);
        out.behind.push(<g key={key} opacity={o}><path d={rays} fill={fx.color ?? "#FFE8A3"} opacity={0.16} />
          <circle cx={tx} cy={cy0} r={R * 1.5} fill={`url(#${e.uid}glow)`} opacity={0.55} />
          <circle cx={tx} cy={cy0} r={R * 0.62 * (1 + 0.03 * Math.sin(e.f * 0.08))} fill="none" stroke="#FFE9A8" strokeOpacity={0.75} strokeWidth={10} /></g>);
        break;
      }
      case "sparkles": {   // small soft twinkles drifting up (no outline)
        const els: El[] = [];
        for (let k = 0; k < (fx.n ?? 16); k++) {
          const x0 = ci ? tx + (r() - 0.5) * 520 * sc : e.vb.x + r() * e.vb.w, sp = 0.6 + r() * 1.2, life = 90 + r() * 60;
          const u = ((dt * sp + r() * life) % life) / life, y = (ci ? ci.cy + 120 * sc : e.vb.y + e.vb.h * (0.35 + r() * 0.5)) - u * 380 * sc;
          const tw = 0.5 + 0.5 * Math.sin(e.f * 0.25 + k * 1.7);
          els.push(<path key={k} d={spark4(10 + 10 * tw)} transform={`translate(${n1(x0 + 20 * Math.sin(e.f * 0.03 + k))} ${n1(y)})`} fill={k % 3 ? "#FFF1B8" : "#FFFFFF"} opacity={Math.sin(u * Math.PI) * 0.9} />);
        }
        out.over.push(<g key={key} opacity={fade}>{els}</g>); break;
      }
      case "petals_fall": {
        const els: El[] = [], cols = ["#F6A5C0", "#FFD27A", "#F28B82", "#FFFFFF"];
        for (let k = 0; k < (fx.n ?? 26); k++) {
          const x0 = e.vb.x + r() * e.vb.w, sp = 2.2 + r() * 2.4, y = e.vb.y - 40 + ((dt * sp + r() * e.vb.h) % (e.vb.h + 80));
          const x = x0 + 40 * Math.sin(e.f * 0.04 + k), rot = (e.f * (2 + (k % 3)) + k * 40) % 360;
          els.push(<ellipse key={k} cx={0} cy={0} rx={13} ry={7} fill={cols[k % 4]} opacity={0.85} transform={`translate(${n1(x)} ${n1(y)}) rotate(${n1(rot)})`} />);
        }
        out.over.push(<g key={key} opacity={fade * cl(dt / 12)}>{els}</g>); break;
      }
      case "dust_haze": {   // warm drifting haze bands over the ground (battlefields)
        const els: El[] = [];
        for (let k = 0; k < 6; k++) { const y = e.GY - 40 - k * 60, x = e.vb.x - 300 + ((e.f * (0.6 + k * 0.2) + k * 400) % (e.vb.w + 600)) - 300;
          els.push(<ellipse key={k} cx={n1(x)} cy={n1(y)} rx={700} ry={90} fill={fx.color ?? "#E8C79A"} opacity={0.12} />); }
        out.over.push(<g key={key} opacity={fade * cl(dt / 20)}>{els}</g>); break;
      }
      case "light_beam": {   // a soft beam from the sky onto a character / point
        const top = e.vb.y - 60, w0 = 120 * sc, w1 = 420 * sc, bottom = ci ? ci.y : e.GY;
        const o = fade * cl(dt / 20) * (0.85 + 0.15 * Math.sin(e.f * 0.07));
        out.behind.push(<g key={key} opacity={o}><path d={`M${n1(tx - w0)} ${n1(top)} L${n1(tx + w0)} ${n1(top)} L${n1(tx + w1)} ${n1(bottom)} L${n1(tx - w1)} ${n1(bottom)} Z`} fill={fx.color ?? "#FFF4C8"} opacity={0.28} />
          <ellipse cx={tx} cy={bottom} rx={w1} ry={40 * sc} fill="#FFF4C8" opacity={0.35} /></g>);
        break;
      }
      case "tremble": { if (dt < dur) out.shake = [out.shake[0] + 3 * Math.sin(e.f * 2.3), out.shake[1] + 2 * Math.cos(e.f * 2.9)]; break; }
      case "slow_zoom": { const k = ease(cl(dt / ((fx.secs ?? 4) * FPS))); out.zoom *= 1 + (fx.amount ?? 0.12) * k; out.focus = [tx, ty]; break; }
      case "text_card":     // big words appearing one by one (e.g. "कभी माँ, कभी पत्नी, कभी बहन")
      case "year_badge": {  // a small label pill (e.g. "14 साल")
        const words = String(fx.text ?? "").split(/\s+/).filter(Boolean), badge = id === "year_badge";
        const fs2 = (fx.size ?? (badge ? 56 : 92)) * (e.lay.wide ? 1 : 1.1), per = (fx.per ?? 0.35) * FPS;
        const yy = fx.y !== undefined ? e.vb.y + fx.y * e.vb.h : badge ? e.vb.y + e.vb.h * 0.18 : e.vb.y + e.vb.h * 0.3;
        const xx = fx.x !== undefined ? e.X(fx.x) : e.vb.x + e.vb.w / 2;
        const shown = badge ? words.join(" ") : words.filter((_, k) => dt >= k * per).join(" ");
        const wpx = Math.max(1, (badge ? words.join(" ") : shown).length) * fs2 * 0.5 + 60;
        out.over.push(<g key={key} opacity={fade * cl(dt / 8)} transform={`translate(${n1(xx)} ${n1(yy)})`}>
          {badge && <rect x={-wpx / 2} y={-fs2 * 0.95} width={wpx} height={fs2 * 1.4} rx={fs2 * 0.7} fill={fx.bg ?? "#7A1F2B"} opacity={0.92} stroke="#F2C76B" strokeWidth={4} />}
          <text x={0} y={0} textAnchor="middle" fontFamily={display} fontWeight={800} fontSize={fs2} fill={fx.color ?? (badge ? "#FFF3D6" : "#FFE9A8")}
            style={{ paintOrder: "stroke" }} stroke={badge ? "none" : "rgba(20,10,30,0.55)"} strokeWidth={badge ? 0 : fs2 * 0.12}>{shown}</text></g>);
        break;
      }
    }
  });
  return out;
}

function wrapText(t: string, maxChars: number): string[] {
  const words = String(t ?? "").split(/\s+/).filter(Boolean); const out: string[] = []; let cur = "";
  for (const w of words) { if ((cur + " " + w).trim().length > maxChars && cur) { out.push(cur); cur = w; } else cur = (cur + " " + w).trim(); }
  if (cur) out.push(cur); return out;
}

function bubbleEls(v: any, e: Env, ctx: Ctx, lines: Line[], infos: CharInfo[]): El[] {
  const T = mkT(ctx);
  return (v?.bubble ?? []).map((bb: any, i: number) => {
    const ci = infos[bb.char ?? 0]; if (!ci) return null;
    const st = T(bb, ctx.at(bb.on ?? 0)), end = bb.dur ? st + bb.dur * FPS : (lines[bb.on ?? 0]?.e ?? st + 75) + 18;
    if (e.f < st || e.f > end + 6) return null;
    const k = e.f > end ? 1 - (e.f - end) / 6 : backOut((e.f - st) / 9);
    const fs = 42 * (bb.size ?? 1) * (e.lay.wide ? 1 : 1.08), ls = wrapText(bb.text, bb.wrap ?? 18);
    const w = Math.max(...ls.map((l) => l.length)) * fs * 0.56 + 64, h = ls.length * fs * 1.16 + 36;
    const kind = bb.kind ?? "say";
    const cx = cl(ci.x + ci.face * 70 * ci.s, e.vb.x + w / 2 + 24, e.vb.x + e.vb.w - w / 2 - 24);
    let bottom = ci.top - 40; const topY = Math.max(e.vb.y + 24, bottom - h); bottom = topY + h;
    const tailX = cl(ci.x + ci.face * 20, cx - w / 2 + 40, cx + w / 2 - 40), hx = ci.x + ci.face * 12 * ci.s, hy = ci.top + 12;
    let shape: El;
    if (kind === "think") {
      shape = <><rect x={cx - w / 2} y={topY} width={w} height={h} rx={h / 2} fill="#FFFFFF" stroke={OL} strokeWidth={5} />
        <circle cx={lerp(tailX, hx, 0.35)} cy={lerp(bottom, hy, 0.35) + 4} r={14} fill="#FFFFFF" stroke={OL} strokeWidth={4} /><circle cx={lerp(tailX, hx, 0.7)} cy={lerp(bottom, hy, 0.7)} r={8} fill="#FFFFFF" stroke={OL} strokeWidth={4} /></>;
    } else if (kind === "shout") {
      let d = ""; const n = 22;
      for (let q = 0; q < n; q++) { const a = (q / n) * TAU, rr = q % 2 ? 1 : 1.16; d += `${q ? "L" : "M"}${n1(cx + Math.cos(a) * (w / 2 + 16) * rr)} ${n1(topY + h / 2 + Math.sin(a) * (h / 2 + 16) * rr)} `; }
      shape = <><path d={`M${tailX - 22} ${bottom} L${hx} ${hy} L${tailX + 22} ${bottom} Z`} fill="#FFF6B0" stroke={OL} strokeWidth={5} strokeLinejoin="round" /><path d={d + "Z"} fill="#FFF6B0" stroke={OL} strokeWidth={5} strokeLinejoin="round" /></>;
    } else {
      shape = <><path d={`M${tailX - 22} ${bottom - 4} L${lerp(tailX, hx, 0.75)} ${lerp(bottom, hy, 0.75)} L${tailX + 22} ${bottom - 4} Z`} fill="#FFFFFF" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
        <rect x={cx - w / 2} y={topY} width={w} height={h} rx={30} fill="#FFFFFF" stroke={OL} strokeWidth={5} />
        <path d={`M${tailX - 17} ${bottom - 2.5} L${tailX + 17} ${bottom - 2.5}`} stroke="#FFFFFF" strokeWidth={6} /></>;
    }
    return <g key={`bb${i}`} transform={`translate(${n1(cx)} ${n1(bottom)}) scale(${n1(cl(k, 0, 1.2) * 1000) / 1000}) translate(${n1(-cx)} ${n1(-bottom)})`}>{shape}
      {ls.map((l, q) => <text key={q} x={cx} y={topY + 18 + fs * 0.95 + q * fs * 1.16} textAnchor="middle" fontFamily={display} fontWeight={800} fontSize={fs} fill={OL}>{l}</text>)}</g>;
  }).filter(Boolean);
}

function propEls(v: any, e: Env, ctx: Ctx): { back: El[]; light: El[]; front: El[] } {
  const T = mkT(ctx), out = { back: [] as El[], light: [] as El[], front: [] as El[] };
  (v?.props ?? []).forEach((p: any, i: number) => {
    const def = PROPS[p.id]; if (!def) return;
    const st = p.on !== undefined || p.d !== undefined ? T(p, 0) : -1;
    if (st >= 0 && e.f < st) return;
    const offAt = p.off !== undefined ? ctx.at(p.off, p.off_d ?? 0) : 1e9;
    if (e.f >= offAt + 6) return;
    const pop = (st >= 0 ? backOut((e.f - st) / 10) : 1) * (e.f >= offAt ? 1 - (e.f - offAt) / 6 : 1);
    const key = `p${i}`;
    if (p.id === "stars") { out.light.push(<g key={key} opacity={pop}>{starField(e, e.f, e.seed + i, p.count ?? 46)}</g>); return; }
    const mv = moveX(Array.isArray(p.move) ? p.move : p.move ? [p.move] : [], p.x ?? 0.5, e.f, T, e, p.speed_px ?? 520);
    let x = e.X(mv.x), y = p.y !== undefined ? p.y * 1080 : def.sky ? (def.y ?? 0.2) * 1080 : e.GY - 10, rot = 0, sc = (p.scale ?? 1) * pop;
    if (def.drift && p.anim !== "none") { const span = e.vb.w + 500; x = e.vb.x - 250 + ((((x - e.vb.x + 250) + e.t * def.drift * (p.speed ?? 1)) % span) + span) % span; }
    const t = e.t, ph = i * 1.7;
    let moving = mv.moving;
    switch (p.anim) {
      case "bob": y += 8 * Math.sin(t * 2.2 + ph); break;
      case "float": y += 16 * Math.sin(t * 1.3 + ph); rot = 4 * Math.sin(t * 1.1 + ph); break;
      case "spin": rot = t * 120; break;
      case "pulse": sc *= 1 + 0.07 * Math.sin(t * 5 + ph); break;
      case "shake": x += 4 * Math.sin(e.f * 2.1); rot = 2 * Math.sin(e.f * 1.7); break;
      case "drive": moving = 1; y += 2 * Math.abs(Math.sin(t * 9)); break;
      case "launch": { const k = Math.max(0, e.f - (st >= 0 ? st : 0)) / FPS; y -= k * k * 160; moving = 1; x += 3 * Math.sin(e.f * 2); break; }
    }
    const fl = p.flip === true || (p.flip === undefined && mv.dir < 0) ? -1 : 1;
    // keyframed amount (door "open" 0..1 + "opens": [{on, d, to, dur}])
    let k = p.open ?? 0;
    for (const kf of p.opens ?? []) { const s0 = T(kf, 0); if (e.f >= s0) k = lerp(k, kf.to ?? 1, ease((e.f - s0) / Math.max(1, (kf.dur ?? 0.35) * FPS))); }
    const el = <g key={key} transform={`translate(${n1(x)} ${n1(y)}) rotate(${n1(rot)}) scale(${n1(sc * fl * 1000) / 1000} ${n1(sc * 1000) / 1000})`}>
      {def.draw({ sw: SWB / Math.max(0.2, p.scale ?? 1), t, f: e.f, c: p.c ?? p.color, text: p.text, night: e.night, wind: e.wind, seed: hash(p.id + i), e, moving, p, k })}</g>;
    (p.front ? out.front : def.light ? out.light : out.back).push(el);
  });
  return out;
}

function titleEl(v: any, e: Env, ctx: Ctx): El {
  const tt = typeof v?.title === "string" ? { t: v.title } : v?.title; if (!tt?.t) return null;
  const st = mkT(ctx)(tt, 4), k = backOut((e.f - st) / 12); if (e.f < st) return null;
  const fs = e.lay.wide ? 54 : 58, w = tt.t.length * fs * 0.56 + 110, cx = e.vb.x + e.vb.w / 2, y = e.lay.wide ? 40 : e.vb.y + 80;
  return <g transform={`translate(${cx} ${y + 50}) scale(${n1(k * 1000) / 1000}) translate(${-cx} ${-(y + 50)})`}>
    <path d={`M${cx - w / 2 - 40} ${y + 14} L${cx - w / 2} ${y + 14} L${cx - w / 2} ${y + 96} L${cx - w / 2 - 40} ${y + 96} L${cx - w / 2 - 18} ${y + 55} Z M${cx + w / 2 + 40} ${y + 14} L${cx + w / 2} ${y + 14} L${cx + w / 2} ${y + 96} L${cx + w / 2 + 40} ${y + 96} L${cx + w / 2 + 18} ${y + 55} Z`} fill="#E5484D" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
    <rect x={cx - w / 2} y={y} width={w} height={96} rx={14} fill="#FFF4D6" stroke={OL} strokeWidth={5} />
    <text x={cx} y={y + 66} textAnchor="middle" fontFamily={display} fontWeight={800} fontSize={fs} fill={OL}>{tt.t}</text></g>;
}

/* ── the explainer board ── */
function boardEl(v: any, e: Env, ctx: Ctx, side: string, narTop: number): El {
  const bd = v?.board ?? {}, items: any[] = bd.items ?? v?.items ?? [];
  const style = bd.style ?? (v?.bg === "classroom" ? "chalk" : "white");
  const S = style === "chalk" ? { fill: "#2F5D50", frame: "#A8794E", text: "#F4F1E8", title: "#FFE38A", hl: "rgba(255,227,138,0.18)" }
    : style === "paper" ? { fill: "#FFF6DC", frame: "#FFF6DC", text: OL, title: "#E5484D", hl: "rgba(229,72,77,0.10)" }
    : { fill: "#FBFBF8", frame: "#B8C0CC", text: OL, title: "#3D83DB", hl: "rgba(61,131,219,0.12)" };
  let x0: number, x1: number, y0: number, y1: number;
  if (e.lay.wide) { [x0, x1] = side === "right" ? [e.X(0.04), e.X(0.64)] : [e.X(0.36), e.X(0.96)]; y0 = 120; y1 = 730; }
  else { x0 = e.X(0.03); x1 = e.X(0.97); y0 = e.vb.y + (e.lay.tall ? 130 : 60); y1 = Math.min(narTop - 40, e.GY - 200); }
  const T = mkT(ctx);
  // biggest font that fits the board
  let fs = (e.lay.wide ? 64 : 60) * (bd.size ?? 1), maxC = 0;
  for (; fs > 30; fs -= 3) {
    maxC = Math.floor((x1 - x0 - 150) / (fs * 0.54));
    const need = (bd.title ? fs * 1.25 + 30 : 0) + items.reduce((a2, it) => a2 + wrapText(it.t ?? it.text ?? "", maxC).length * fs * 1.18 + 34, 0) + 60;
    if (need <= y1 - y0) break;
  }
  const tfs = fs * 1.25;
  let y = y0 + 40;
  const titleEls: El[] = [];
  if (bd.title) { y += tfs; titleEls.push(<text key="t" x={x0 + 50} y={y} fontFamily={display} fontWeight={800} fontSize={tfs} fill={S.title}>{bd.title}</text>); y += 30; }
  const shownAt = items.map((it, i) => T(it, ctx.at(Math.min(i, Math.max(0, ctx.nLines - 1)), 0.2)));
  let cur = -1; shownAt.forEach((a, i) => { if (e.f >= a) cur = i; });
  const rows: El[] = [];
  items.forEach((it, i) => {
    const ls = wrapText(it.t ?? it.text ?? "", maxC), rh = ls.length * fs * 1.18 + 26, ry = y;
    y += rh + 8;
    if (e.f < shownAt[i]) return;
    const k = backOut((e.f - shownAt[i]) / 10);
    const bc = [COL.red, COL.blue, COL.green, COL.orange, COL.purple, COL.teal][i % 6];
    const icon = it.icon && PROPS[it.icon] ? PROPS[it.icon] : null;
    rows.push(<g key={i} opacity={cl(k)} transform={`translate(${n1((1 - cl(k)) * 40)} 0)`}>
      {i === cur && <rect x={x0 + 24} y={ry - 6} width={x1 - x0 - 48} height={rh} rx={14} fill={S.hl} />}
      {icon ? <g transform={`translate(${x0 + 76} ${ry + rh / 2 + (icon.sky ? 0 : 30)}) scale(${n1((58 / Math.max(70, icon.h)) * 1000) / 1000})`}>{icon.draw({ sw: 5 * Math.max(70, icon.h) / 58, t: e.t, f: e.f, night: false, wind: 0, seed: i, e })}</g>
        : <g><circle cx={x0 + 76} cy={ry + 14 + fs * 0.45} r={fs * 0.62} fill={bc} stroke={OL} strokeWidth={4} /><text x={x0 + 76} y={ry + 14 + fs * 0.45 + fs * 0.32} textAnchor="middle" fontFamily={display} fontWeight={800} fontSize={fs * 0.8} fill="#FFFFFF">{i + 1}</text></g>}
      {ls.map((l, q) => <text key={q} x={x0 + 128} y={ry + 14 + fs * 0.82 + q * fs * 1.18} fontFamily={display} fontWeight={700} fontSize={fs} fill={S.text}>{l}</text>)}
    </g>);
  });
  const bh = Math.max(y1 - y0, y - y0 + 20);
  return <g>
    <rect x={x0 - 14} y={y0 - 14} width={x1 - x0 + 28} height={bh + 28} rx={18} fill={S.frame} stroke={OL} strokeWidth={6} />
    <rect x={x0} y={y0} width={x1 - x0} height={bh} rx={10} fill={S.fill} stroke={style === "paper" ? "none" : OL} strokeWidth={3} />
    {style === "paper" && <><rect x={x0 + 40} y={y0 - 26} width={110} height={40} fill="#F7C948" opacity={0.85} transform={`rotate(-6 ${x0 + 95} ${y0 - 6})`} /><rect x={x1 - 150} y={y0 - 26} width={110} height={40} fill="#7FD6B6" opacity={0.85} transform={`rotate(5 ${x1 - 95} ${y0 - 6})`} /></>}
    {titleEls}{rows}
  </g>;
}

/** The whole illustrated scene as one SVG (pure: frame + layout in, SVG out). */
export function CartoonSVG({ v, ctx, f, lay, uid, explainer }: { v: any; ctx: Ctx; f: number; lay: Lay; uid: string; explainer?: { side: string } }) {
  const e = makeEnv(v, f, lay, uid, !!explainer);
  const lines = ctxLines(ctx);
  const set = (SETTINGS[v?.bg] ?? SETTINGS.village)(e);
  const chars = charStates(v, e, ctx, lines, set);
  const infos = chars.map((c) => c.info);
  const props = propEls(v, e, ctx);
  const fx = fxEls(v, e, ctx, infos);
  const T = mkT(ctx);
  // camera: slow push-in / pan + fx zoom / shake
  const cam = v?.camera ?? {};
  const cst = T(cam, 0), cdur = cam.dur ? cam.dur * FPS : Math.max(1, ctx.dur - cst);
  const ck = ease((f - cst) / cdur);
  const z = lerp(cam.from ?? 1, cam.zoom ?? cam.from ?? 1, ck) * fx.zoom;
  const focusX = cam.char !== undefined && infos[cam.char] ? infos[cam.char].x : e.X(cam.focus ?? 0.5);
  const fcx = fx.focus ? fx.focus[0] : focusX, fcy = fx.focus ? fx.focus[1] : e.GY - 260;
  const pan = (cam.pan ?? 0) * e.vb.w * ck;
  const camT = `translate(${n1(fcx + pan + fx.shake[0])} ${n1(fcy + fx.shake[1])}) scale(${n1(z * 1000) / 1000}) translate(${n1(-fcx)} ${n1(-fcy)})`;
  const skyKey = (e.storm ? "storm_" : "") + (e.time in PLAIN ? e.time : "day");
  const sky = SKY[skyKey] ?? SKY.day, plain = PLAIN[e.time] ?? PLAIN.day;
  const big = { x: e.vb.x - 500, y: e.vb.y - 500, width: e.vb.w + 1000, height: e.vb.h + 1000 };
  const ovA = set.indoor ? (e.night ? { c: "#1A2050", o: 0.12 } : e.evening ? { c: "#FF8A3D", o: 0.06 } : null) : e.night ? { c: "#0A1240", o: e.storm ? 0.5 : 0.42 } : e.evening ? { c: "#5B2C6F", o: 0.16 } : e.storm ? { c: "#2A3442", o: 0.22 } : null;
  const ovB = set.indoor ? null : e.night ? { c: "#0A1240", o: 0.2 } : e.evening ? { c: "#FF8A3D", o: 0.07 } : e.storm ? { c: "#2A3442", o: 0.1 } : null;
  const narTop = explainer && infos[0] ? infos[0].top : e.GY - 500;
  const flash = Math.max(fx.flash, stormFlash(e));
  const sorted = [...chars].sort((a, b) => a.z - b.z || a.i - b.i);
  return (
    <svg width={lay.W} height={lay.H} viewBox={`${n1(e.vb.x)} ${n1(e.vb.y)} ${n1(e.vb.w)} ${n1(e.vb.h)}`} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <linearGradient id={`${uid}sky`} x1="0" y1="0" x2="0" y2="1">{sky.map((c, i) => <stop key={i} offset={i / (sky.length - 1)} stopColor={c} />)}</linearGradient>
        <linearGradient id={`${uid}plain`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={plain[0]} /><stop offset="1" stopColor={plain[1]} /></linearGradient>
        <linearGradient id={`${uid}space`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0B1030" /><stop offset="1" stopColor="#2A1E5C" /></linearGradient>
        {e.sil && <style>{SIL_CSS(uid)}</style>}
        <radialGradient id={`${uid}glow`}><stop offset="0" stopColor="#FFF6B0" stopOpacity={0.95} /><stop offset="0.45" stopColor="#FFE36B" stopOpacity={0.5} /><stop offset="1" stopColor="#FFE36B" stopOpacity={0} /></radialGradient>
      </defs>
      <g transform={camT}>
        {!set.ownSky && <rect {...big} fill={`url(#${uid}sky)`} />}
        {set.back}
        {props.back}
        {ovA && <rect {...big} fill={ovA.c} opacity={ovA.o} />}
        {set.lights}
        {props.light}
        {explainer && boardEl(v, e, ctx, explainer.side, narTop)}
        {fx.behind}
        {sorted.map((c) => (e.sil && !c.lit ? silFig(e, drawChar(c.cs, `c${c.i}`), c.cs.x, `s${c.i}`) : drawChar(c.cs, `c${c.i}`)))}
        {set.front}
        {props.front}
        {ovB && <rect {...big} fill={ovB.c} opacity={ovB.o} />}
        {weatherEls(e)}
        {fx.over}
        {bubbleEls(v, e, ctx, lines, infos)}
      </g>
      {titleEl(v, e, ctx)}
      {overlayEl(v, e)}
      {flash > 0 && <rect {...big} fill="#FFFFFF" opacity={flash} />}
    </svg>
  );
}

const useUid = () => "ct" + React.useId().replace(/[^a-zA-Z0-9]/g, "");

/** kind "cartoon": full-frame illustrated story scene */
export const CartoonScene: React.FC<P> = ({ v, ctx }) => {
  const f = useCurrentFrame(), lay = useLayout(), uid = useUid();
  return <AbsoluteFill style={{ overflow: "hidden" }}><CartoonSVG v={v} ctx={ctx} f={f} lay={lay} uid={uid} /></AbsoluteFill>;
};

/** kind "cartoon_explainer": narrator character + a board whose points pop in line by line */
export function explainerV(v: any, ctx: Ctx, lay: Lay) {
  const side = v?.side === "right" ? "right" : "left";
  const nar = { who: "kid_narrator", ...(v?.narrator ?? {}) };
  const items: any[] = v?.board?.items ?? v?.items ?? [];
  const base = nar.pose ?? "talk";
  const autoPoses = items.flatMap((it, i) => {
    const on = it.on ?? Math.min(i, Math.max(0, ctx.nLines - 1)), d = it.d ?? 0.2;
    return [{ pose: "point", on, d }, { pose: base, on, d: d + 1.4 }];
  });
  const ch = { ...nar, x: nar.x ?? (lay.wide ? (side === "left" ? 0.16 : 0.84) : side === "left" ? 0.3 : 0.7), talk: nar.talk ?? true, pose: base,
    poses: nar.poses ?? autoPoses, flip: nar.flip ?? side === "right", scale: (nar.scale ?? 1) * (lay.wide ? 1.4 : 1.3) * (nar.who === "kid_narrator" || PRESETS[nar.who]?.build === "kid" ? 1 : 0.85) };
  return { ...v, bg: v?.bg ?? "plain", chars: [ch, ...(v?.chars ?? [])], side };
}
export const CartoonExplainer: React.FC<P> = ({ v, ctx }) => {
  const f = useCurrentFrame(), lay = useLayout(), uid = useUid();
  const v2 = explainerV(v, ctx, lay);
  return <AbsoluteFill style={{ overflow: "hidden" }}><CartoonSVG v={v2} ctx={ctx} f={f} lay={lay} uid={uid} explainer={{ side: v2.side }} /></AbsoluteFill>;
};

export const CARTOON_KINDS: Record<string, React.FC<P>> = { cartoon: CartoonScene, cartoon_explainer: CartoonExplainer };
export const CARTOON_IDS = { settings: Object.keys(SETTINGS), characters: Object.keys(PRESETS), poses: POSES, props: Object.keys(PROPS), fx: FX_IDS,
  emotions: Object.keys(EMO), outfits: Object.keys(OUTFITS), hair: HAIR_STYLES, builds: Object.keys(BUILDS) };
