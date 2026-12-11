import React, { useMemo } from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import * as Baloo2 from "@remotion/google-fonts/Baloo2";
import * as Bangers from "@remotion/google-fonts/Bangers";
import * as Kalam from "@remotion/google-fonts/Kalam";
import * as Mukta from "@remotion/google-fonts/Mukta";
import * as NotoSerifDevanagari from "@remotion/google-fonts/NotoSerifDevanagari";
import * as PlayfairDisplay from "@remotion/google-fonts/PlayfairDisplay";
import * as Eczar from "@remotion/google-fonts/Eczar";
import * as RozhaOne from "@remotion/google-fonts/RozhaOne";
import * as YatraOne from "@remotion/google-fonts/YatraOne";
import * as Teko from "@remotion/google-fonts/Teko";
import { clamp, useLayout } from "./kit";
import { C, captionFont, mono, popFont, sans } from "./theme";

/**
 * On-screen narration ("lyrics"): the spoken words printed on the video, timed to the voice.
 * Catalog (ids, names, which style for which video): styles/captions.json + strategy/12_caption_styles.md.
 *
 * script.json → "captions": {
 *   "style":    "none" | any id in styles/captions.json
 *               (subtitle karaoke pop typewriter bold_box one_word bounce slide_up sweep neon outline_fill
 *                cinema news_bar keyword marker glitch stack bubble extrude blur_in emoji two_tone),
 *   "position": "auto" | "bottom" | "middle" | "top",       (auto = bottom slot, above the Shorts/Reels UI zone)
 *   "size":     "s" | "m" | "l",
 *   "color":    "#ffd60a",                                   (highlight colour; default = the look's accent C.amber)
 *   "upper":    false,                                       (UPPERCASE; default depends on the style, see captions.json)
 *   "box":      true,                                        (dark box behind the text; default depends on the style.
 *                                                             Used by subtitle karaoke pop typewriter slide_up sweep neon
 *                                                             cinema keyword blur_in; the other styles have their own backing)
 *   "hl":       "color" | "box"                              (pop/karaoke/one_word: colour the spoken word, or put a pill behind it)
 * }
 * No extra fields: every style is driven by these 7 (all optional). Unknown ids render like karaoke.
 *
 * Word timing is estimated from each line's start/end in audio/timeline.json (letters + punctuation pauses).
 * TTS speaks at an even pace, so this stays within a few frames of the voice.
 *
 * Hindi / Devanagari: every font stack ends in a Devanagari font (Mukta / Baloo 2 / Kalam / Teko / Noto Serif
 * Devanagari), letter-spacing is switched off for Devanagari (it breaks the shirorekha), and nothing splits a
 * Devanagari word into letters (typewriter steps by grapheme clusters).
 */
export type CaptionCfg = { style?: string; position?: string; size?: string; color?: string; upper?: boolean; box?: boolean; hl?: string };
type Word = { w: string; s: number; e: number };
type Chunk = { words: Word[]; s: number; e: number; until: number };
type Layout = ReturnType<typeof useLayout>;

/* ───────────── fonts (Devanagari-capable fallbacks + a few display faces), fetched lazily per style ───────────── */
const lazy = (m: any, weights: string[], subsets: string[]) => {
  let done = false;
  return { fam: `'${m.fontFamily}'`, load: () => { if (!done) { done = true; m.loadFont("normal", { weights, subsets }); } } };
};
const FONT = {
  mukta: lazy(Mukta, ["500", "600", "700", "800"], ["devanagari"]),
  baloo: lazy(Baloo2, ["600", "700", "800"], ["latin", "devanagari"]),
  kalam: lazy(Kalam, ["400", "700"], ["latin", "devanagari"]),
  serifDeva: lazy(NotoSerifDevanagari, ["500", "600"], ["devanagari"]),
  teko: lazy(Teko, ["500", "600"], ["latin", "devanagari"]),
  bangers: lazy(Bangers, ["400"], ["latin"]),
  playfair: lazy(PlayfairDisplay, ["500", "600"], ["latin"]),
  rozha: lazy(RozhaOne, ["400"], ["latin", "devanagari"]),
  eczar: lazy(Eczar, ["500", "600", "700"], ["latin", "devanagari"]),
  yatra: lazy(YatraOne, ["400"], ["latin", "devanagari"]),
};
/** Extra fonts a style needs (Mukta, the Devanagari fallback of every stack, is always loaded). */
const NEEDS: Record<string, (keyof typeof FONT)[]> = {
  bounce: ["baloo"], bubble: ["bangers", "baloo"], marker: ["kalam"], neon: ["teko"], glitch: ["teko"], cinema: ["playfair", "serifDeva"],
  deepak: ["rozha"], rajdarbar: ["eczar"], patra: ["yatra"],
};
const F = {
  caption: `${captionFont}, ${FONT.mukta.fam}`,
  sans: `${sans}, ${FONT.mukta.fam}`,
  mono: `${mono}, ${FONT.mukta.fam}`,
  pop: `${popFont}, ${FONT.mukta.fam}`,
  baloo: `${FONT.baloo.fam}, ${FONT.mukta.fam}, sans-serif`,
  kalam: `${FONT.kalam.fam}, ${FONT.mukta.fam}, cursive`,
  serif: `${FONT.playfair.fam}, ${FONT.serifDeva.fam}, serif`,
  teko: `${FONT.teko.fam}, ${FONT.mukta.fam}, sans-serif`,
  comic: `${FONT.bangers.fam}, ${FONT.baloo.fam}, sans-serif`,
  rozha: `${FONT.rozha.fam}, ${FONT.serifDeva.fam}, ${FONT.mukta.fam}, serif`,
  eczar: `${FONT.eczar.fam}, ${FONT.serifDeva.fam}, ${FONT.mukta.fam}, serif`,
  yatra: `${FONT.yatra.fam}, ${FONT.kalam.fam}, ${FONT.mukta.fam}, cursive`,
};

/* ───────────── timing + chunking ───────────── */
const PAUSE: Record<string, number> = { ",": 3, ";": 4, ":": 4, ".": 6, "!": 6, "?": 6, "…": 6, "—": 3, "।": 6, "॥": 6 };

export function wordTimes(say: string, start: number, end: number): Word[] {
  // a token with no letter, digit or emoji (a lone "—", "-", "|", "·") is punctuation, never a caption word
  const raw = say.replace(/\s+/g, " ").trim().split(" ").filter((w) => w && /[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(w));
  const units = raw.map((w) => Math.max(2, w.replace(/[^\p{L}\p{N}]/gu, "").length) + 1);
  const pauses = raw.map((w) => PAUSE[w.slice(-1)] ?? 0);
  const total = units.reduce((a, b) => a + b, 0) + pauses.slice(0, -1).reduce((a, b) => a + b, 0);
  const unit = Math.max(0.01, end - start) / Math.max(1, total);
  let t = start;
  return raw.map((w, i) => {
    const s = t, e = t + units[i] * unit;
    t = e + (pauses[i] ?? 0) * unit;
    return { w, s, e };
  });
}

const END = /[.!?;:।॥]$/;
/** Visible length: Devanagari vowel signs / virama / nukta take no column of their own (same as .length for Latin). */
const vlen = (s: string) => s.replace(/[\u0900-\u0903\u093A-\u094F\u0951-\u0957\u0962\u0963]/g, "").length;
function chunkLine(words: Word[], maxChars: number, maxWords: number): Word[][] {
  const out: Word[][] = [];
  let cur: Word[] = [], len = 0;
  for (const w of words) {
    const wl = vlen(w.w);
    if (cur.length && (len + wl + 1 > maxChars || cur.length >= maxWords)) { out.push(cur); cur = []; len = 0; }
    cur.push(w); len += wl + 1;
    if (END.test(w.w) || (/,$/.test(w.w) && len > maxChars * 0.45)) { out.push(cur); cur = []; len = 0; }
  }
  if (cur.length) out.push(cur);
  return out;
}

/** one_word: one word per beat, but tiny words ("a", "to", "का") ride along with the next word. */
function oneWordChunks(words: Word[]): Word[][] {
  const out: Word[][] = [];
  let pending: Word[] = [];
  for (const w of words) {
    const short = [...core(w.w)].length <= 2 && !/[.!?;:,।]$/.test(w.w);
    if (short && pending.length < 2) { pending.push(w); continue; }
    out.push([...pending, w]); pending = [];
  }
  if (pending.length) {
    const last = out[out.length - 1];
    if (last && last.length < 3 && !/[.!?;:।]$/.test(last[last.length - 1].w)) last.push(...pending); else out.push(pending);
  }
  return out;
}

/** Characters per chunk [wide, other formats], words per chunk, seconds a chunk stays after its last word. */
type Spec = { chars: [number, number]; words: number; hold?: number; one?: boolean };
const SPEC: Record<string, Spec> = {
  subtitle: { chars: [62, 40], words: 99 },
  karaoke: { chars: [62, 40], words: 99 },
  typewriter: { chars: [62, 40], words: 99 },
  pop: { chars: [24, 18], words: 3 },
  bold_box: { chars: [26, 17], words: 3 },
  one_word: { chars: [14, 12], words: 2, one: true, hold: 0.3 },
  bounce: { chars: [28, 18], words: 4 },
  slide_up: { chars: [58, 36], words: 99, hold: 0.6 },
  sweep: { chars: [48, 30], words: 99 },
  neon: { chars: [30, 20], words: 5 },
  outline_fill: { chars: [24, 16], words: 3 },
  cinema: { chars: [58, 36], words: 99, hold: 0.6 },
  news_bar: { chars: [64, 34], words: 99, hold: 1.0 },
  keyword: { chars: [44, 26], words: 8 },
  marker: { chars: [36, 22], words: 6 },
  glitch: { chars: [24, 16], words: 3 },
  stack: { chars: [34, 26], words: 7 },
  bubble: { chars: [34, 22], words: 7 },
  extrude: { chars: [22, 15], words: 3 },
  blur_in: { chars: [54, 34], words: 99, hold: 0.6 },
  emoji: { chars: [24, 16], words: 3 },
  two_tone: { chars: [32, 22], words: 6 },
  // Mahabharat / mythology katha (2026-12-04)
  deepak: { chars: [46, 30], words: 99, hold: 0.5 },
  rajdarbar: { chars: [50, 30], words: 99, hold: 0.5 },
  patra: { chars: [44, 28], words: 99, hold: 0.5 },
};
const LEGACY = new Set(["subtitle", "karaoke", "pop", "typewriter"]);
/** Every implemented style id (styles/captions.json must list exactly these, plus "none"). */
export const CAPTION_STYLES = Object.keys(SPEC);

/* ───────────── small helpers ───────────── */
const DEVA = /[ऀ-ॿ]/;
const core = (w: string) => w.replace(/[^\p{L}\p{N}\p{M}]/gu, "");
const isNum = (w: string) => /\p{N}/u.test(w) || /[%$₹€£]/.test(w);
/** Grapheme clusters, so typing never cuts a Devanagari letter + matra apart. */
const graphemes = (s: string): string[] => {
  const Seg = (Intl as any).Segmenter;
  return Seg ? Array.from(new Seg(undefined, { granularity: "grapheme" }).segment(s), (x: any) => x.segment) : Array.from(s);
};
/** Seeded 0..1 noise (frame-deterministic, no Math.random). */
const rnd = (n: number) => { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const mix = (c: string, pct: number, with_ = "transparent") => `color-mix(in srgb, ${c} ${pct}%, ${with_})`;
/** Readable text colour on top of colour c. */
function onColor(c: string): string {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c.trim());
  if (!m) return "#111111";
  const h = m[1].length === 3 ? m[1].split("").map((x) => x + x).join("") : m[1];
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.55 ? "#111111" : "#ffffff";
}
/** Rough width of a string in em (heavy sans), used to auto-fit giant words. */
function emW(s: string): number {
  let w = 0;
  for (const ch of s) {
    if (/[ऀ-ःऺ-ॏ॑-ॗॢॣ]/.test(ch)) continue; // Devanagari marks: no advance
    if (DEVA.test(ch)) w += 0.62;
    else if (ch === " ") w += 0.28;
    else if (/[IJ1il.,'!:;|ijft]/.test(ch)) w += 0.34;
    else if (/[A-Z0-9MW]/.test(ch)) w += 0.78;
    else w += 0.6;
  }
  return Math.max(1, w);
}
/** Words worth emphasising: numbers, ALL-CAPS words, long words; falls back to the longest word. */
function keyIdx(words: Word[], max: number, fallback: boolean): Set<number> {
  const sc = words.map((w, i) => {
    const c = core(w.w), n = [...c].length;
    const s = isNum(w.w) ? 100 : n >= 2 && /[A-Z]/.test(c) && c === c.toUpperCase() ? 80 : n >= 8 ? 40 + n : 0;
    return { i, s, n };
  });
  const picked = sc.filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, max).map((x) => x.i);
  if (!picked.length && fallback) {
    const best = [...sc].sort((a, b) => b.n - a.n)[0];
    if (best && best.n >= 5) picked.push(best.i);
  }
  return new Set(picked);
}

const EMOJI: [RegExp, string][] = [
  [/^(money|cash|rich|dollars?|rupees?|salary|income|profit|paisa|पैसा|पैसे|रुपये|रुपए|कमाई)$/, "💰"],
  [/^(fire|hot|viral|trending|आग)$/, "🔥"],
  [/^(idea|ideas|tip|tips|trick|hack|आइडिया)$/, "💡"],
  [/^(brain|smart|think|genius|mind|दिमाग|सोचो|सोचिए)$/, "🧠"],
  [/^(time|clock|minutes?|hours?|seconds?|fast|quick|समय|टाइम|मिनट)$/, "⏰"],
  [/^(free|gift|bonus|फ्री|मुफ्त|मुफ़्त)$/, "🎁"],
  [/^(love|heart|प्यार|दिल)$/, "❤️"],
  [/^(win|won|winner|success|best|champion|जीत|जीता)$/, "🏆"],
  [/^(growth|grow|grew|increase|rise|up|बढ़|बढ़ा)$/, "📈"],
  [/^(crash|loss|lose|lost|drop|fall|घाटा|नुकसान)$/, "📉"],
  [/^(warning|danger|careful|risk|mistake|mistakes|खतरा|ख़तरा|सावधान|गलती|ग़लती)$/, "⚠️"],
  [/^(secret|secrets|hidden|राज़|राज|सीक्रेट)$/, "🤫"],
  [/^(rocket|launch|speed|boost|रॉकेट)$/, "🚀"],
  [/^(world|global|earth|planet|दुनिया|धरती)$/, "🌍"],
  [/^(phone|mobile|app|apps|फोन|फ़ोन|मोबाइल)$/, "📱"],
  [/^(computer|code|coding|laptop|software|कंप्यूटर|कोड)$/, "💻"],
  [/^(video|videos|camera|film|movie|वीडियो)$/, "🎬"],
  [/^(music|song|songs|गाना|संगीत)$/, "🎵"],
  [/^(food|eat|eating|pizza|खाना)$/, "🍔"],
  [/^(learn|study|school|book|books|पढ़ाई|किताब|स्कूल)$/, "📚"],
  [/^(game|games|gaming|play|गेम)$/, "🎮"],
  [/^(ai|robot|robots|रोबोट)$/, "🤖"],
  [/^(shocking|shock|crazy|insane|wow|unbelievable|mind-blowing|हैरान|गज़ब|ग़ज़ब)$/, "🤯"],
  [/^(funny|laugh|lol|मज़ेदार|हंसी)$/, "😂"],
  [/^(strong|power|powerful|muscle|ताकत|ताक़त)$/, "💪"],
  [/^(goal|goals|target|aim|लक्ष्य|टारगेट)$/, "🎯"],
  [/^(key|unlock|password|चाबी)$/, "🔑"],
  [/^(india|indian|भारत|इंडिया)$/, "🇮🇳"],
  [/^(water|ocean|sea|rain|पानी|समुद्र|बारिश)$/, "💧"],
  [/^(star|stars|famous|तारा|तारे)$/, "⭐"],
  [/^(yes|correct|right|done|सही|हाँ)$/, "✅"],
  [/^(wrong|never|stop|गलत|ग़लत|कभी)$/, "❌"],
  [/^(question|why|क्यों)$/, "🤔"],
  [/^(sleep|tired|नींद)$/, "😴"],
  [/^(health|doctor|medicine|सेहत|डॉक्टर)$/, "🩺"],
  [/^(house|home|घर)$/, "🏠"],
  [/^(car|cars|गाड़ी|कार)$/, "🚗"],
];
function emojiFor(w: string): string | null {
  const c = core(w).toLowerCase();
  if (!c) return null;
  for (const [re, e] of EMOJI) if (re.test(c) || (c.length > 3 && c.endsWith("s") && re.test(c.slice(0, -1)))) return e;
  return null;
}

/* ───────────── shared per-frame context for the new styles ───────────── */
type X = {
  ch: Chunk; idx: number; chunks: Chunk[]; t: number; f: number; fps: number; lay: Layout;
  hl: string; on: string; upper: boolean; box: boolean; hlBox: boolean; pos: string; colorSet: boolean;
  dv: boolean; txt: (s: string) => string; cur: number; local: number; fade: number;
  wf: (w: Word) => number; sz: (wide: number, other: number) => number; maxW: number;
};
const stroke = (em: number, c = "rgba(0,0,0,0.92)"): React.CSSProperties => ({ WebkitTextStroke: `${em}em ${c}`, paintOrder: "stroke fill" });
const NOSTROKE: React.CSSProperties = { WebkitTextStroke: "0px transparent" };
const HARD = "0 0.05em 0 rgba(0,0,0,0.85), 0 0 0.3em rgba(0,0,0,0.55)";
const SOFT = "0 0.03em 0.08em rgba(0,0,0,0.9), 0 0 0.45em rgba(0,0,0,0.75)";
const BOXBG = "rgba(8,10,18,0.72)";

/** Where the caption block sits. Bottom = bottom edge anchored above the Shorts/Reels UI zone (lowest 22%). */
function anchor(lay: Layout, pos: string, wideBottom = 64): React.CSSProperties {
  if (pos === "middle") return { top: lay.H / 2, transform: "translateY(-50%)" };
  if (pos === "top") return { top: lay.wide ? 70 : lay.tall ? lay.H * 0.11 : lay.H * 0.05 };
  return { bottom: lay.wide ? wideBottom : lay.tall ? lay.H * 0.225 : lay.feed ? lay.H * 0.06 : lay.H * 0.05 };
}
const Place: React.FC<{ x: X; wideBottom?: number; left?: boolean; children: React.ReactNode }> = ({ x, wideBottom, left, children }) => (
  <div style={{
    position: "absolute", left: 0, right: 0, ...anchor(x.lay, x.pos, wideBottom), display: "flex",
    justifyContent: left ? "flex-start" : "center", pointerEvents: "none", zIndex: 50,
  }}>{children}</div>
);
/** Text block defaults (font, size, contrast) shared by most styles. Devanagari: taller lines, no letter-spacing. */
const block = (x: X, font: string, size: number, weight: number, extra: React.CSSProperties = {}): React.CSSProperties => ({
  maxWidth: x.maxW, textAlign: "center", fontFamily: font, fontWeight: weight, fontSize: size, color: "#ffffff", opacity: x.fade,
  ...extra,
  lineHeight: ((extra.lineHeight as number) ?? 1.15) + (x.dv ? 0.14 : 0),
  letterSpacing: x.dv ? 0 : extra.letterSpacing ?? 0,
});
const sp = (x: X, frame: number, damping = 14, stiffness = 180, mass = 0.6) => spring({ frame, fps: x.fps, config: { damping, stiffness, mass } });
const ease = (v: number, a: number, b: number) => interpolate(v, [a, b], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

/** Word whose colour fills left→right while it is spoken (clip-path on an overlay copy: works for Devanagari). */
const FillWord: React.FC<{ x: X; w: Word; base: React.CSSProperties; fill: React.CSSProperties; margin: string }> = ({ x, w, base, fill, margin }) => {
  const p = interpolate(x.t, [w.s, Math.max(w.s + 0.12, w.e)], [0, 100], clamp);
  return (
    <span style={{ position: "relative", display: "inline-block", margin, whiteSpace: "nowrap" }}>
      <span style={base}>{x.txt(w.w)}</span>
      {p > 0 && <span style={{ position: "absolute", left: 0, top: 0, ...fill, clipPath: `inset(-30% ${100 - p}% -30% -10%)` }}>{x.txt(w.w)}</span>}
    </span>
  );
};

/* ───────────── Mahabharat / katha pieces (deepak · rajdarbar · patra) ───────────── */
/** A phrase that follows straight on from the previous one keeps its frame/scroll open (no re-entry animation). */
const opensNow = (x: X) => {
  const prev = x.idx > 0 ? x.chunks[x.idx - 1] : null;
  return !prev || x.ch.s - prev.until > 0.01;
};
const closesNow = (x: X) => {
  const next = x.chunks[x.idx + 1];
  return !next || next.s - x.ch.until > 0.01;
};

/** Clay diya with a living flame (flick 0..1 = flame size). */
const Diya: React.FC<{ size: number; flick: number }> = ({ size, flick }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible" }}>
    <defs>
      <radialGradient id="dyGlow"><stop offset="0" stopColor="rgba(255,200,80,0.75)" /><stop offset="1" stopColor="rgba(255,140,20,0)" /></radialGradient>
      <linearGradient id="dyFlame" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#ff7a00" /><stop offset="0.55" stopColor="#ffc93c" /><stop offset="1" stopColor="#fff6cf" />
      </linearGradient>
      <linearGradient id="dyClay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d9792f" /><stop offset="1" stopColor="#7a3510" /></linearGradient>
    </defs>
    <circle cx="50" cy="40" r={34 + 6 * flick} fill="url(#dyGlow)" />
    <g transform={`translate(50 62) scale(${0.85 + 0.25 * flick} ${0.8 + 0.35 * flick}) translate(-50 -62)`}>
      <path d="M50 18 C 60 36, 62 50, 50 62 C 38 50, 40 36, 50 18 Z" fill="url(#dyFlame)" />
      <path d="M50 38 C 54 46, 55 53, 50 60 C 45 53, 46 46, 50 38 Z" fill="#fffbe8" opacity="0.85" />
    </g>
    <path d="M14 64 Q 50 60 86 64 Q 82 88 50 90 Q 18 88 14 64 Z" fill="url(#dyClay)" />
    <path d="M14 64 Q 50 70 86 64" stroke="#f3b26b" strokeWidth="2.5" fill="none" />
    <path d="M86 64 Q 96 60 98 54 Q 90 58 84 60 Z" fill="#b65a1e" />
  </svg>
);

/** Small gold corner flourish (rajdarbar frame). rot = 0 / 90 / 180 / 270. */
const Corner: React.FC<{ size: number; rot: number; style: React.CSSProperties }> = ({ size, rot, style }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ position: "absolute", transform: `rotate(${rot}deg)`, ...style }}>
    <path d="M2 2 H24 M2 2 V24" stroke="#f1c35a" strokeWidth="3" />
    <path d="M7 7 H18 M7 7 V18" stroke="#f1c35a" strokeWidth="1.6" opacity="0.8" />
    <path d="M13 13 L19 7 L25 13 L19 19 Z" fill="#f1c35a" transform="translate(-6 -6) rotate(45 19 13)" />
    <circle cx="13" cy="13" r="3.2" fill="#fff0bf" />
  </svg>
);

/** Wooden scroll roller (patra). */
const Roller: React.FC<{ w: number }> = ({ w }) => (
  <div style={{ position: "relative", width: w, height: "100%" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: w * 0.4, bottom: w * 0.4, borderRadius: w / 2,
      background: "linear-gradient(90deg, #4a230b 0%, #9a5a26 35%, #c9853f 50%, #8b4c1d 70%, #3f1d08 100%)",
      boxShadow: "0 6px 14px rgba(0,0,0,0.55)" }} />
    {[0, 1].map((k) => (
      <div key={k} style={{ position: "absolute", left: -w * 0.18, width: w * 1.36, height: w * 0.62, borderRadius: w,
        [k ? "bottom" : "top"]: 0, background: "radial-gradient(circle at 40% 35%, #f3c36b, #a86a22 60%, #5c3410)",
        boxShadow: "0 3px 6px rgba(0,0,0,0.5)" } as React.CSSProperties} />
    ))}
  </div>
);

/* ───────────── the new styles ───────────── */
const R: Record<string, (x: X) => React.ReactNode> = {
  // Mahabharat / devotional: golden words glowing like lamplight under a small flickering diya; words light up as spoken.
  deepak: (x) => {
    const open = opensNow(x) ? ease(x.local, -1, 12) : 1;
    const flick = 0.55 + 0.25 * Math.sin(x.f / 2.7) * Math.sin(x.f / 4.9 + 1.3) + 0.2 * rnd(Math.floor(x.f / 3));
    const gold = "linear-gradient(180deg, #fff7d6 0%, #ffd866 42%, #f0a823 72%, #b86a12 100%)";
    const fs = x.sz(56, 64);
    const sparks = Array.from({ length: 7 }, (_, i) => {
      const life = 60, ph = (x.f + i * 23) % life, u = ph / life;
      return { left: 50 + (rnd(i * 7 + Math.floor((x.f + i * 23) / life)) - 0.5) * 70, up: u * 1.6, o: Math.sin(u * Math.PI) * 0.9, s: 3 + rnd(i) * 4 };
    });
    return (
      <Place x={x}>
        <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", opacity: x.fade * Math.min(1, open * 1.4),
          padding: "0.3em 0.9em 0.35em", background: "radial-gradient(ellipse at 50% 60%, rgba(10,4,0,0.62) 0%, rgba(10,4,0,0.35) 45%, rgba(10,4,0,0) 72%)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: fs * 0.05, transform: `translateY(${(1 - open) * 10}px)` }}>
            <div style={{ width: fs * 3.4 * open, height: 3, borderRadius: 2, background: "linear-gradient(90deg, rgba(255,207,90,0), #ffcf5a)" }} />
            <span style={{ fontSize: fs * 0.32, color: "#ffd36a" }}>◆</span>
            <Diya size={fs * 1.05} flick={flick} />
            <span style={{ fontSize: fs * 0.32, color: "#ffd36a" }}>◆</span>
            <div style={{ width: fs * 3.4 * open, height: 3, borderRadius: 2, background: "linear-gradient(90deg, #ffcf5a, rgba(255,207,90,0))" }} />
          </div>
          <div style={{ ...block(x, F.rozha, fs, 400, { lineHeight: 1.34 }), textWrap: "balance", opacity: 1,
            filter: `drop-shadow(0 0 ${10 + 8 * flick}px rgba(255,160,30,0.55)) drop-shadow(0 3px 2px rgba(0,0,0,0.95))` }}>
            {x.ch.words.map((w, i) => {
              const d = x.wf(w);
              const lit = ease(d + 2, 0, 9);
              const now = i === x.cur;
              return (
                <span key={i} style={{ display: "inline-block", margin: "0 0.13em", backgroundImage: now ? "linear-gradient(180deg, #ffffff 0%, #fff0a8 45%, #ffc23a 100%)" : gold,
                  WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", opacity: 0.5 + 0.5 * lit,
                  transform: `translateY(${(1 - lit) * 0.12}em) scale(${now ? 1.06 : 1})` }}>{x.txt(w.w)}</span>
              );
            })}
          </div>
          {sparks.map((s, i) => (
            <div key={i} style={{ position: "absolute", left: `${s.left}%`, top: fs * 0.55 - s.up * fs, width: s.s, height: s.s, borderRadius: "50%",
              background: "#ffd36a", boxShadow: "0 0 8px 2px rgba(255,170,40,0.8)", opacity: s.o * open }} />
          ))}
        </div>
      </Place>
    );
  },

  // Mahabharat / royal court: maroon panel with a double gold border and corner flourishes; the spoken word fills with gold.
  rajdarbar: (x) => {
    const inn = opensNow(x) ? sp(x, x.local + 2, 16, 150, 0.7) : 1;
    const out = closesNow(x) ? x.fade : 1;
    const te = ease(x.local, -1, 7);
    const fs = x.sz(50, 56);
    const shine = opensNow(x) ? interpolate(x.local, [4, 26], [-40, 140], clamp) : -60;
    const cs = fs * 0.9;
    return (
      <Place x={x}>
        <div style={{ position: "relative", maxWidth: x.maxW, opacity: out * Math.min(1, inn * 1.5), transform: `scaleX(${0.7 + 0.3 * inn}) translateY(${(1 - inn) * 16}px)` }}>
          <div style={{ position: "relative", overflow: "hidden", padding: x.dv ? "0.42em 1.05em 0.34em" : "0.5em 1.05em",
            background: "linear-gradient(180deg, #6d1422 0%, #4a0b17 55%, #33060f 100%)", borderRadius: 6,
            border: "3px solid #e8b84e", boxShadow: "inset 0 0 0 5px #4a0b17, inset 0 0 0 7px rgba(232,184,78,0.65), 0 12px 30px rgba(0,0,0,0.55)" }}>
            <div style={{ position: "absolute", top: 0, bottom: 0, left: `${shine}%`, width: "18%", transform: "skewX(-20deg)",
              background: "linear-gradient(90deg, rgba(255,240,190,0), rgba(255,240,190,0.28), rgba(255,240,190,0))" }} />
            <div style={{ ...block(x, F.eczar, fs, 600, { lineHeight: 1.32 }), maxWidth: x.maxW - fs * 2.3, textWrap: "balance", opacity: te, position: "relative", color: "#fbe9c6",
              textShadow: "0 2px 0 rgba(0,0,0,0.6)" }}>
              {x.ch.words.map((w, i) => (
                <FillWord key={i} x={x} w={w} margin="0 0.13em" base={{ color: "#fbe9c6" }}
                  fill={{ color: "#ffd25e", textShadow: "0 0 0.35em rgba(255,200,80,0.55), 0 2px 0 rgba(0,0,0,0.6)" }} />
              ))}
            </div>
          </div>
          <Corner size={cs} rot={0} style={{ left: -cs * 0.28, top: -cs * 0.28 }} />
          <Corner size={cs} rot={90} style={{ right: -cs * 0.28, top: -cs * 0.28 }} />
          <Corner size={cs} rot={180} style={{ right: -cs * 0.28, bottom: -cs * 0.28 }} />
          <Corner size={cs} rot={270} style={{ left: -cs * 0.28, bottom: -cs * 0.28 }} />
          <div style={{ position: "absolute", left: "50%", top: -fs * 0.34, transform: "translateX(-50%)", width: fs * 0.62, height: fs * 0.62,
            borderRadius: "50%", background: "radial-gradient(circle at 40% 35%, #fff0bf, #e8b84e 55%, #9a6a1a)", border: "2px solid #4a0b17",
            boxShadow: "0 3px 8px rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: fs * 0.32, color: "#5a0f1c" }}>✦</div>
        </div>
      </Place>
    );
  },

  // Mahabharat / ancient: an old parchment scroll unrolls between two wooden rollers; words soak in like ink.
  patra: (x) => {
    const u = opensNow(x) ? ease(x.local, -2, 12) : 1;
    const out = closesNow(x) ? x.fade : 1;
    const fs = x.sz(52, 60);
    const rw = fs * 0.5;
    const clip = (1 - u) * 50;
    return (
      <Place x={x}>
        <div style={{ position: "relative", maxWidth: x.maxW, opacity: out }}>
          <div style={{ position: "relative", clipPath: `inset(-10% ${clip}% -10% ${clip}%)`, padding: x.dv ? "0.4em 1.1em 0.3em" : "0.5em 1.1em",
            background: "repeating-linear-gradient(0deg, rgba(120,72,24,0.05) 0 2px, rgba(0,0,0,0) 2px 7px), linear-gradient(180deg, #f6e6bd 0%, #ecd39b 55%, #dcb877 100%)",
            boxShadow: "inset 0 0 28px rgba(122,68,18,0.55), inset 0 0 6px rgba(90,45,10,0.6), 0 10px 26px rgba(0,0,0,0.5)", borderRadius: 4 }}>
            <div style={{ ...block(x, F.yatra, fs, 400, { lineHeight: 1.32 }), maxWidth: x.maxW - fs * 2.4, textWrap: "balance", color: "#3a1a08" }}>
              {x.ch.words.map((w, i) => {
                const d = x.wf(w);
                const ink = ease(d + 1, 0, 8);
                const now = i === x.cur;
                return (
                  <span key={i} style={{ display: "inline-block", margin: "0 0.12em", color: now ? "#a8231a" : "#3a1a08",
                    opacity: 0.32 + 0.68 * ink, filter: ink > 0 && ink < 1 ? `blur(${(1 - ink) * 3}px)` : undefined,
                    textShadow: ink > 0.5 ? "0 0 1px rgba(58,26,8,0.6)" : "none" }}>{x.txt(w.w)}</span>
                );
              })}
            </div>
          </div>
          <div style={{ position: "absolute", top: "-16%", bottom: "-16%", left: `calc(${clip}% - ${rw * 0.6}px)` }}><Roller w={rw} /></div>
          <div style={{ position: "absolute", top: "-16%", bottom: "-16%", right: `calc(${clip}% - ${rw * 0.6}px)` }}><Roller w={rw} /></div>
        </div>
      </Place>
    );
  },

  // Shorts hype: heavy caps, a solid accent box snaps behind the word being spoken.
  bold_box: (x) => (
    <Place x={x}>
      <div style={{ ...block(x, F.pop, x.sz(80, 92), 900, { lineHeight: 1.2, letterSpacing: -0.5 }), ...stroke(0.1), textShadow: HARD,
        transform: `scale(${0.8 + 0.2 * sp(x, x.local + 2, 13, 200, 0.5)})` }}>
        {x.ch.words.map((w, i) => {
          const now = i === x.cur;
          const pa = now ? sp(x, x.wf(w) + 1, 12, 260, 0.45) : 0;
          return (
            <span key={i} style={{ position: "relative", display: "inline-block", margin: "0 0.1em", padding: "0 0.12em" }}>
              {now && <span style={{ position: "absolute", inset: "0.02em -0.02em", background: x.hl, borderRadius: "0.14em", transform: `rotate(-2deg) scale(${0.6 + 0.4 * pa})`, boxShadow: "0 0.06em 0 rgba(0,0,0,0.5)" }} />}
              <span style={{ position: "relative", ...(now ? { ...NOSTROKE, color: x.on, textShadow: "none" } : {}) }}>{x.txt(w.w)}</span>
            </span>
          );
        })}
      </div>
    </Place>
  ),

  // One huge word at a time, punching in. Key words (numbers, long words) in the accent colour.
  one_word: (x) => {
    const text = x.ch.words.map((w) => x.txt(w.w)).join(" ");
    const fs = Math.min(x.sz(150, 160), (x.maxW * 0.96) / emW(text));
    const p = sp(x, x.local + 2, 11, 260, 0.5);
    const key = keyIdx(x.ch.words, 1, false).size > 0;
    return (
      <Place x={x}>
        <div style={{ ...block(x, F.pop, fs, 900, { lineHeight: 1.1, letterSpacing: -1 }), whiteSpace: "nowrap",
          ...(x.hlBox ? { background: x.hl, color: x.on, padding: "0 0.2em", borderRadius: "0.12em", textShadow: "none" } : { ...stroke(0.11), textShadow: HARD, color: key ? x.hl : "#ffffff" }),
          opacity: Math.min(1, p * 2) * x.fade, transform: `scale(${1.35 - 0.35 * p}) rotate(${((x.idx % 3) - 1) * 2.5}deg)` }}>
          {text}
        </div>
      </Place>
    );
  },

  // Kids / cartoon: rounded words drop in and bounce as they are spoken, the new word in a bright colour.
  bounce: (x) => {
    const pal = [C.amber, C.mint, C.sky, C.coral, C.lilac];
    return (
      <Place x={x}>
        <div style={{ ...block(x, F.baloo, x.sz(78, 90), 800, { lineHeight: 1.15 }), ...stroke(0.1), textShadow: HARD }}>
          {x.ch.words.map((w, i) => {
            const d = x.wf(w);
            const b = sp(x, d, 7, 190, 0.6);
            const squash = Math.max(0, b - 1) * 0.6;
            return (
              <span key={i} style={{
                display: "inline-block", margin: "0 0.14em", transformOrigin: "50% 100%",
                opacity: d < 0 ? 0 : Math.min(1, b * 2.5),
                color: i === x.cur ? (x.colorSet ? x.hl : pal[(x.idx * 3 + i) % pal.length]) : "#ffffff",
                transform: `translateY(${(1 - Math.min(b, 1)) * -70}%) scale(${1 + squash}, ${1 - squash})`,
              }}>{x.txt(w.w)}</span>
            );
          })}
        </div>
      </Place>
    );
  },

  // Calm long-form: each phrase glides up from below, the previous one drifts up and fades.
  slide_up: (x) => {
    const e = ease(x.local, -1, 10);
    const prev = x.idx > 0 ? x.chunks[x.idx - 1] : null;
    const showPrev = prev && x.ch.s - prev.until < 0.3 && x.local < 14;
    const pe = ease(x.local, -1, 12);
    const fs = x.sz(46, 54);
    const box = x.box ? { background: BOXBG, padding: "0.18em 0.55em", borderRadius: 14 } : {};
    return (
      <Place x={x}>
        <div style={{ position: "relative", ...block(x, F.caption, fs, 600, { lineHeight: 1.28 }), textShadow: x.box ? "none" : SOFT }}>
          {showPrev && (
            <div style={{ position: "absolute", left: 0, right: 0, bottom: "100%", ...box, opacity: (1 - pe) * 0.7, transform: `translateY(${-pe * 0.8}em)` }}>
              {prev.words.map((w) => x.txt(w.w)).join(" ")}
            </div>
          )}
          <div style={{ ...box, opacity: e, transform: `translateY(${(1 - e) * 0.9}em)` }}>
            {x.ch.words.map((w, i) => (
              <span key={i} style={{ color: x.t >= w.s ? "#ffffff" : "rgba(255,255,255,0.72)" }}>{x.txt(w.w)} </span>
            ))}
          </div>
        </div>
      </Place>
    );
  },

  // Karaoke sweep: the accent colour fills each word left→right in time with the voice.
  sweep: (x) => (
    <Place x={x}>
      <div style={{ ...block(x, F.caption, x.sz(48, 58), 800, { lineHeight: 1.3 }),
        ...(x.box ? { background: BOXBG, padding: "0.2em 0.55em", borderRadius: 16, textShadow: "none" } : { ...stroke(0.1), textShadow: HARD }),
        transform: `translateY(${(1 - sp(x, x.local + 2)) * 12}px)` }}>
        {x.ch.words.map((w, i) => (
          <FillWord key={i} x={x} w={w} margin="0 0.16em" base={{ color: "#ffffff" }} fill={{ color: x.hl }} />
        ))}
      </div>
    </Place>
  ),

  // Tech / gaming / night: unlit neon tubes on a dark board; each word switches on (with a flicker) as spoken.
  neon: (x) => {
    const glow = `0 0 0.05em #fff, 0 0 0.16em ${x.hl}, 0 0 0.4em ${x.hl}, 0 0 0.8em ${mix(x.hl, 70)}`;
    const flick = [1, 0.15, 1, 1, 0.35, 1];
    return (
      <Place x={x}>
        <div style={{ ...block(x, F.teko, x.sz(70, 82), 500, { lineHeight: 1.05, letterSpacing: "0.04em" }),
          ...(x.box ? { background: "rgba(6,4,16,0.8)", border: `2px solid ${mix(x.hl, 55)}`, boxShadow: `0 0 28px ${mix(x.hl, 30)}, inset 0 0 22px ${mix(x.hl, 18)}`, padding: "0.18em 0.5em 0.06em", borderRadius: 18 } : {}),
          transform: `scale(${0.94 + 0.06 * sp(x, x.local + 2)})` }}>
          {x.ch.words.map((w, i) => {
            const d = x.wf(w);
            const lit = d >= 0 && (d >= flick.length || flick[d] > 0.5);
            return (
              <span key={i} style={{ display: "inline-block", margin: "0 0.16em", color: lit ? "#ffffff" : mix(x.hl, 34),
                textShadow: lit ? glow : x.box ? "none" : "0 0 0.2em rgba(0,0,0,0.9)" }}>{x.txt(w.w)}</span>
            );
          })}
        </div>
      </Place>
    );
  },

  // Hollow outline words that fill solid (left→right) as they are spoken.
  outline_fill: (x) => (
    <Place x={x}>
      <div style={{ ...block(x, F.pop, x.sz(82, 94), 900, { lineHeight: 1.12, letterSpacing: -0.5 }),
        transform: `scale(${0.8 + 0.2 * sp(x, x.local + 2, 14, 160, 0.6)})` }}>
        {x.ch.words.map((w, i) => (
          <FillWord key={i} x={x} w={w} margin="0 0.14em"
            base={{ color: "transparent", WebkitTextStroke: "0.035em #ffffff", textShadow: "0 0.04em 0.18em rgba(0,0,0,0.75)" }}
            fill={{ color: i === x.cur ? x.hl : "#ffffff", ...stroke(0.1), textShadow: HARD }} />
        ))}
      </div>
    </Place>
  ),

  // Documentary: quiet serif subtitle, low in the frame, slow fades, no motion.
  cinema: (x) => {
    const o = ease(x.local, -1, 8);
    return (
      <Place x={x} wideBottom={52}>
        <div style={{ ...block(x, F.serif, x.sz(44, 50), 500, { lineHeight: 1.32, letterSpacing: "0.01em" }), maxWidth: x.lay.wide ? 1400 : x.maxW,
          color: "#f8f2e4", opacity: o * x.fade,
          ...(x.box ? { background: "rgba(0,0,0,0.55)", padding: "0.16em 0.6em", borderRadius: 6, textShadow: "none" } : { textShadow: SOFT }) }}>
          {x.ch.words.map((w) => x.txt(w.w)).join(" ")}
        </div>
      </Place>
    );
  },

  // News lower-third: accent tab + white bar with dark text; the bar stays while the anchor keeps talking.
  news_bar: (x) => {
    const prev = x.idx > 0 ? x.chunks[x.idx - 1] : null, next = x.chunks[x.idx + 1];
    const gapBefore = prev ? x.ch.s - prev.until : 99, gapAfter = next ? next.s - x.ch.until : 99;
    const inn = gapBefore > 0.01 ? sp(x, x.local + 2, 18, 170, 0.7) : 1;
    const out = gapAfter > 0.01 ? x.fade : 1;
    const te = ease(x.local, -1, 6);
    const tOut = interpolate(x.t, [x.ch.until - 0.1, x.ch.until], [1, 0], clamp);
    const fs = x.sz(40, 42);
    const wide = x.lay.wide;
    return (
      <Place x={x} wideBottom={78} left={wide}>
        <div style={{ display: "flex", alignItems: "stretch", width: wide ? 1380 : x.lay.W - 60, fontSize: fs, opacity: out,
          transform: `translateX(${(1 - inn) * -110}%)`, boxShadow: "0 10px 30px rgba(0,0,0,0.35)" }}>
          <div style={{ width: wide ? 80 + fs * 0.45 : fs * 0.45, background: x.hl, flexShrink: 0 }} />
          <div style={{ flex: 1, background: "rgba(255,255,255,0.97)", padding: "0.3em 0.7em", borderBottom: "0.12em solid #0b0f1c", overflow: "hidden" }}>
            <div style={{ fontFamily: F.sans, fontWeight: 700, color: "#111318", lineHeight: x.dv ? 1.45 : 1.25, textAlign: "left", textShadow: "none",
              letterSpacing: 0, opacity: te * tOut, transform: `translateY(${(1 - te) * 0.6}em)` }}>
              {x.ch.words.map((w) => x.txt(w.w)).join(" ")}
            </div>
          </div>
        </div>
      </Place>
    );
  },

  // Explainers: plain phrase, but numbers / long words / ALL-CAPS words are bigger and turn the accent colour when spoken.
  keyword: (x) => {
    const keys = keyIdx(x.ch.words, 2, true);
    return (
      <Place x={x}>
        <div style={{ ...block(x, F.caption, x.sz(50, 58), 800, { lineHeight: 1.25 }),
          ...(x.box ? { background: BOXBG, padding: "0.2em 0.55em", borderRadius: 16, textShadow: "none" } : { ...stroke(0.11), textShadow: HARD }),
          transform: `translateY(${(1 - sp(x, x.local + 2)) * 12}px)` }}>
          {x.ch.words.map((w, i) => {
            if (!keys.has(i)) return <span key={i} style={{ margin: "0 0.12em" }}>{x.txt(w.w)}</span>;
            const said = x.t >= w.s;
            const p = said ? sp(x, x.wf(w), 10, 220, 0.5) : 0;
            return (
              <span key={i} style={{ display: "inline-block", margin: "0 0.14em", fontSize: "1.32em", fontWeight: 900, lineHeight: 1,
                color: said ? x.hl : "#ffffff", transform: `scale(${said ? 1 + 0.18 * (1 - Math.min(1, p)) + 0.04 : 1})` }}>{x.txt(w.w)}</span>
            );
          })}
        </div>
      </Place>
    );
  },

  // Vlog / story / kids: handwritten words, a marker highlighter swipes behind the spoken word.
  marker: (x) => (
    <Place x={x}>
      <div style={{ ...block(x, F.kalam, x.sz(56, 66), 700, { lineHeight: 1.3 }), ...stroke(0.09, "rgba(20,18,16,0.92)"), textShadow: "0 0.05em 0.12em rgba(0,0,0,0.6)",
        transform: `translateY(${(1 - sp(x, x.local + 2)) * 10}px)` }}>
        {x.ch.words.map((w, i) => {
          const now = i === x.cur;
          const sw = now ? ease(x.wf(w), 0, 6) : 0;
          const rot = (rnd(i + x.idx * 7) * 2 - 1) * 1.6;
          return (
            <span key={i} style={{ position: "relative", display: "inline-block", margin: "0 0.13em", transform: `rotate(${rot}deg)` }}>
              {now && <span style={{ position: "absolute", left: "-0.1em", right: "-0.1em", top: "0.16em", bottom: "0.02em", background: mix(x.hl, 90),
                borderRadius: "0.35em 0.12em 0.4em 0.18em", transformOrigin: "0 50%", transform: `scaleX(${sw}) skewX(-10deg) rotate(-1.5deg)` }} />}
              <span style={{ position: "relative", ...(now && sw > 0.4 ? { ...NOSTROKE, color: x.on, textShadow: "none" } : {}) }}>{x.txt(w.w)}</span>
            </span>
          );
        })}
      </div>
    </Place>
  ),

  // Tech / gaming: condensed caps; each new word arrives with an RGB-split glitch for ~8 frames.
  glitch: (x) => {
    const shake = x.local >= 0 && x.local < 4 ? (rnd(x.f) - 0.5) * 16 : 0;
    return (
      <Place x={x}>
        <div style={{ ...block(x, F.teko, x.sz(88, 104), 600, { lineHeight: 1.0, letterSpacing: "0.02em" }), ...stroke(0.07),
          textShadow: "0.03em 0 rgba(255,42,85,0.8), -0.03em 0 rgba(0,229,255,0.8)", transform: `translateX(${shake}px) skewX(${shake * 0.4}deg)` }}>
          {x.ch.words.map((w, i) => {
            const d = x.wf(w);
            if (d < 0) return <span key={i} style={{ display: "inline-block", margin: "0 0.12em", opacity: 0 }}>{x.txt(w.w)}</span>;
            const g = d < 8 ? 1 - d / 8 : 0;
            const n = rnd(x.f * 3.1 + i);
            const dx = g * (6 + 14 * n) * (n > 0.5 ? 1 : -1);
            return (
              <span key={i} style={{
                display: "inline-block", margin: "0 0.12em", color: i === x.cur ? x.hl : "#ffffff",
                ...(g > 0 ? {
                  textShadow: `${dx}px 0 rgba(255,42,85,0.9), ${-dx}px 0 rgba(0,229,255,0.9)`,
                  transform: `translateX(${(rnd(x.f + i * 5) - 0.5) * 18 * g}px)`,
                  clipPath: d % 3 === 1 ? `inset(${Math.round(rnd(x.f + 9) * 45)}% -20% ${Math.round(rnd(x.f + 3) * 35)}% -20%)` : undefined,
                } : {}),
              }}>{x.txt(w.w)}</span>
            );
          })}
        </div>
      </Place>
    );
  },

  // Kinetic typography: 2–3 stacked rows, the key word on its own row, big and coloured; words rise in as spoken.
  stack: (x) => {
    const keys = keyIdx(x.ch.words, 1, true);
    const rowMax = x.lay.wide ? 22 : 13;
    const rows: { emph: boolean; items: number[] }[] = [];
    let cur: number[] = [], len = 0;
    x.ch.words.forEach((w, i) => {
      if (keys.has(i)) { if (cur.length) rows.push({ emph: false, items: cur }); rows.push({ emph: true, items: [i] }); cur = []; len = 0; return; }
      if (cur.length && len + vlen(w.w) > rowMax) { rows.push({ emph: false, items: cur }); cur = []; len = 0; }
      cur.push(i); len += vlen(w.w) + 1;
    });
    if (cur.length) rows.push({ emph: false, items: cur });
    const fsN = x.sz(66, 78);
    return (
      <Place x={x}>
        <div style={{ ...block(x, F.pop, fsN, 900, { lineHeight: 1.04, letterSpacing: -0.5 }), ...stroke(0.1), textShadow: HARD }}>
          {rows.map((r, ri) => {
            const text = r.items.map((i) => x.txt(x.ch.words[i].w)).join(" ");
            const fs = r.emph ? Math.min(fsN * 1.75, (x.maxW * 0.96) / emW(text)) : fsN;
            return (
              <div key={ri} style={{ fontSize: fs, whiteSpace: r.emph ? "nowrap" : "normal" }}>
                {r.items.map((i) => {
                  const w = x.ch.words[i], d = x.wf(w);
                  const p = d < -1 ? 0 : sp(x, d + 1, 14, 210, 0.5);
                  return (
                    <span key={i} style={{ display: "inline-block", margin: "0 0.12em", color: r.emph ? x.hl : "#ffffff",
                      opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * 0.45}em) scale(${r.emph ? 0.7 + 0.3 * p : 1})` }}>{x.txt(w.w)}</span>
                  );
                })}
              </div>
            );
          })}
        </div>
      </Place>
    );
  },

  // Kids / cartoon / comedy: comic speech bubble that pops per phrase; words darken as they are read.
  bubble: (x) => {
    const p = sp(x, x.local + 2, 9, 200, 0.55);
    const wob = Math.sin(x.f / 9) * 0.8;
    const border = "0.08em solid #111111";
    return (
      <Place x={x}>
        <div style={{ position: "relative", maxWidth: x.lay.wide ? 1100 : x.lay.W - 160, fontSize: x.sz(54, 62), opacity: Math.min(1, p * 2) * x.fade,
          transform: `scale(${0.5 + 0.5 * p}) rotate(${wob - 1}deg)`, transformOrigin: "22% 110%", marginBottom: "0.5em" }}>
          <div style={{ background: "#ffffff", border, borderRadius: "1em", padding: x.dv ? "0.25em 0.75em 0.15em" : "0.32em 0.75em 0.22em",
            boxShadow: "0.1em 0.12em 0 rgba(0,0,0,0.35)", fontFamily: F.comic, fontWeight: 700, textAlign: "center", textShadow: "none",
            lineHeight: x.dv ? 1.35 : 1.1, letterSpacing: x.dv ? 0 : "0.03em" }}>
            {x.ch.words.map((w, i) => (
              <span key={i} style={{ display: "inline-block", margin: "0 0.12em",
                color: i === x.cur ? x.hl : x.t >= w.s ? "#111111" : "#8d8d8d",
                ...(i === x.cur ? { ...stroke(0.07, "#111111"), transform: "scale(1.08)" } : {}) }}>{x.txt(w.w)}</span>
            ))}
          </div>
          <div style={{ position: "absolute", left: "20%", bottom: "-0.4em", width: "0.8em", height: "0.8em", background: "#ffffff",
            borderRight: border, borderBottom: border, transform: "rotate(45deg) skewX(12deg)" }} />
        </div>
      </Place>
    );
  },

  // Gaming / kids / hype: chunky 3D block letters with a deep extruded shadow in a dark shade of the accent.
  extrude: (x) => {
    const dark = mix(x.hl, 40, "#000000");
    const layers = Array.from({ length: 8 }, (_, i) => `${(i + 1) * 0.011}em ${(i + 1) * 0.011}em 0 ${dark}`).join(", ");
    const p = sp(x, x.local + 2, 10, 200, 0.55);
    return (
      <Place x={x}>
        <div style={{ ...block(x, F.pop, x.sz(84, 96), 900, { lineHeight: 1.12, letterSpacing: -0.5 }), ...stroke(0.035, "#0b0b0b"),
          textShadow: `${layers}, 0.14em 0.18em 0.22em rgba(0,0,0,0.45)`, opacity: Math.min(1, p * 2) * x.fade,
          transform: `rotate(-2.5deg) scale(${0.6 + 0.4 * p}) translateY(${(1 - p) * 30}px)` }}>
          {x.ch.words.map((w, i) => (
            <span key={i} style={{ display: "inline-block", margin: "0 0.14em", color: i === x.cur ? x.hl : "#ffffff",
              transform: `scale(${i === x.cur ? 1.07 : 1})` }}>{x.txt(w.w)}</span>
          ))}
        </div>
      </Place>
    );
  },

  // Calm / aesthetic / motivation: each word fades in out of a soft blur as it is spoken.
  blur_in: (x) => (
    <Place x={x}>
      <div style={{ ...block(x, F.caption, x.sz(46, 54), 500, { lineHeight: 1.3, letterSpacing: "0.01em" }),
        ...(x.box ? { background: BOXBG, padding: "0.2em 0.6em", borderRadius: 16, textShadow: "none" } : { textShadow: SOFT }) }}>
        {x.ch.words.map((w, i) => {
          const d = (x.t - (w.s - 0.08)) * x.fps;
          const p = ease(d, 0, 9);
          return (
            <span key={i} style={{ display: "inline-block", margin: "0 0.12em", opacity: p,
              filter: p > 0 && p < 1 ? `blur(${(1 - p) * 10}px)` : undefined, transform: `translateY(${(1 - p) * 0.25}em)` }}>{x.txt(w.w)}</span>
          );
        })}
      </div>
    </Place>
  ),

  // Shorts / vlog: bold word-pop captions plus an emoji that pops above when a keyword (money, time, idea…) is spoken.
  emoji: (x) => {
    let ei = -1, em: string | null = null;
    x.ch.words.forEach((w, i) => { if (!em) { const e = emojiFor(w.w); if (e) { em = e; ei = i; } } });
    const ep = ei >= 0 ? sp(x, x.wf(x.ch.words[ei]), 8, 200, 0.55) : 0;
    return (
      <Place x={x}>
        <div style={{ position: "relative", ...block(x, F.pop, x.sz(80, 92), 900, { lineHeight: 1.12, letterSpacing: -0.5 }), ...stroke(0.1), textShadow: HARD,
          transform: `scale(${0.75 + 0.25 * sp(x, x.local + 2, 14, 160, 0.6)})` }}>
          {em && ep > 0.01 && (
            <div style={{ position: "absolute", left: 0, right: 0, bottom: "100%", fontSize: "1.35em", lineHeight: 1.1, ...NOSTROKE,
              fontFamily: "'Apple Color Emoji','Noto Color Emoji','Segoe UI Emoji',sans-serif", textShadow: "0 0.06em 0.12em rgba(0,0,0,0.5)",
              transform: `translateY(${Math.sin(x.f / 7) * 0.04}em) scale(${ep}) rotate(${(1 - Math.min(1, ep)) * -35}deg)` }}>{em}</div>
          )}
          {x.ch.words.map((w, i) => (
            <span key={i} style={{ display: "inline-block", margin: "0 0.22em", color: i === x.cur ? x.hl : "#ffffff",
              transform: `scale(${i === x.cur ? 1.1 : 1})` }}>{x.txt(w.w)}</span>
          ))}
        </div>
      </Place>
    );
  },

  // Facts / Hindi Shorts: two heavy lines, first white, second in the accent colour, thick black outline.
  two_tone: (x) => {
    const total = x.ch.words.reduce((a, w) => a + vlen(w.w) + 1, 0);
    let acc = 0, split = x.ch.words.length;
    if (x.ch.words.length > 1) for (let i = 0; i < x.ch.words.length; i++) { acc += vlen(x.ch.words[i].w) + 1; if (acc >= total / 2) { split = Math.min(i + 1, x.ch.words.length - 1); break; } }
    const p = sp(x, x.local + 2, 12, 240, 0.5);
    const line = (ws: Word[], off: number, color: string) => (
      <div style={{ color }}>
        {ws.map((w, j) => (
          <span key={j} style={{ display: "inline-block", margin: "0 0.12em", transform: `scale(${off + j === x.cur ? 1.06 : 1})` }}>{x.txt(w.w)}</span>
        ))}
      </div>
    );
    return (
      <Place x={x}>
        <div style={{ ...block(x, F.pop, x.sz(76, 86), 900, { lineHeight: 1.12, letterSpacing: -0.5 }), ...stroke(0.13), textShadow: "0 0.07em 0 rgba(0,0,0,0.95)",
          opacity: Math.min(1, p * 2) * x.fade, transform: `scale(${1.18 - 0.18 * p})` }}>
          {line(x.ch.words.slice(0, split), 0, "#ffffff")}
          {split < x.ch.words.length && line(x.ch.words.slice(split), split, x.hl)}
        </div>
      </Place>
    );
  },
};

/** Defaults the engine assumes when cfg leaves a field out (keep in sync with styles/captions.json "defaults"). */
const UPPER_DEFAULT = new Set(["pop", "bold_box", "one_word", "neon", "outline_fill", "glitch", "stack", "bubble", "extrude", "emoji", "two_tone"]);
const BOX_DEFAULT = new Set(["subtitle", "karaoke", "typewriter", "neon", "sweep"]);

export const Captions: React.FC<{ lines: any[]; cfg?: CaptionCfg }> = ({ lines, cfg }) => {
  const style = cfg?.style ?? "none";
  const lay = useLayout();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = style === "pop";
  const spec = SPEC[style] ?? SPEC.karaoke;
  const maxChars = lay.wide ? spec.chars[0] : spec.chars[1];
  const maxWords = spec.words;
  const hold = spec.hold ?? 0.45;
  const one = !!spec.one;

  const chunks: Chunk[] = useMemo(() => {
    const all: Chunk[] = [];
    for (const ln of lines ?? []) {
      if (!ln?.say) continue;
      const ws = wordTimes(ln.say, ln.start, ln.end);
      for (const g of one ? oneWordChunks(ws) : chunkLine(ws, maxChars, maxWords)) {
        all.push({ words: g, s: g[0].s, e: g[g.length - 1].e, until: 0 });
      }
    }
    all.forEach((c, i) => { c.until = Math.min(c.e + hold, i + 1 < all.length ? all[i + 1].s : c.e + hold); });
    return all;
  }, [lines, maxChars, maxWords, hold, one]);

  if (style === "none" || !chunks.length) return null;
  FONT.mukta.load();
  (NEEDS[style] ?? []).forEach((n) => FONT[n].load());
  const t = f / fps;
  const idx = chunks.findIndex((c) => t >= c.s - 0.05 && t < c.until);
  if (idx < 0) return null;
  const ch = chunks[idx];

  const k = cfg?.size === "s" ? 0.8 : cfg?.size === "l" ? 1.25 : 1;
  const hlColor = cfg?.color || C.amber;
  const upper = cfg?.upper ?? UPPER_DEFAULT.has(style);
  const box = cfg?.box ?? (LEGACY.has(style) || !SPEC[style] ? !pop : BOX_DEFAULT.has(style));
  const hlBox = cfg?.hl === "box";
  const pos = cfg?.position && cfg.position !== "auto" ? cfg.position : "bottom";
  const maxW = lay.wide ? 1500 : lay.W - 140;
  const local = f - Math.round(ch.s * fps);
  const fadeOut = interpolate(t, [ch.until - 0.12, ch.until], [1, 0], clamp);
  const curWord = ch.words.findIndex((w) => t >= w.s && t < w.e + 0.08);
  const txt = (w: string) => (upper ? w.toUpperCase() : w);

  /* ── new styles ── */
  if (!LEGACY.has(style) && R[style]) {
    const x: X = {
      ch, idx, chunks, t, f, fps, lay, hl: hlColor, on: onColor(hlColor), upper, box, hlBox, pos, colorSet: !!cfg?.color,
      dv: DEVA.test(ch.words.map((w) => w.w).join(" ")), txt, cur: curWord, local, fade: fadeOut,
      wf: (w) => f - Math.round(w.s * fps), sz: (a, b) => (lay.wide ? a : b) * k, maxW,
    };
    return <>{R[style](x)}</>;
  }

  /* ── original four (subtitle · karaoke · pop · typewriter), unchanged apart from Devanagari-safe fonts/typing ── */
  const base = (pop ? (lay.wide ? 78 : 92) : lay.wide ? 42 : 52) * k;
  const y = pos === "top" ? (lay.wide ? 150 : lay.tall ? lay.H * 0.2 : lay.H * 0.1)
    : pos === "middle" ? lay.H * 0.5
    : lay.wide ? lay.H - 120 : lay.tall ? lay.H * 0.735 : lay.feed ? lay.H * 0.875 : lay.H * 0.885;
  const appear = spring({ frame: local + 2, fps, config: { damping: 14, mass: 0.6, stiffness: 160 } });
  const dv = DEVA.test(ch.words.map((w) => w.w).join(" "));

  const words = ch.words.map((w, i) => {
    const spoken = t >= w.s;
    const now = i === curWord;
    if (style === "subtitle") return <span key={i}>{txt(w.w)} </span>;
    if (style === "typewriter") {
      const g = graphemes(txt(w.w));
      const n = Math.floor(interpolate(t, [w.s, w.e], [0, g.length], clamp));
      return spoken ? <span key={i}>{g.slice(0, n).join("")}{n === g.length ? " " : ""}</span> : null;
    }
    // karaoke + pop: highlight the word being spoken
    const color = now && !hlBox ? hlColor : pop ? "#ffffff" : spoken ? "#ffffff" : "#cfcfd4";   // solid: a see-through fill lets the black outline turn it muddy grey
    return (
      <span key={i} style={{
        display: "inline-block", margin: `0 ${pop ? 0.24 : 0.17}em`, color,
        transform: `scale(${now ? (pop ? 1.1 : 1.05) : 1})`,
        ...(now && hlBox ? { background: hlColor, color: "#111", borderRadius: "0.18em", padding: "0 0.16em", textShadow: "none", WebkitTextStroke: "0px" } : {}),
      }}>{txt(w.w)}</span>
    );
  });

  const font = style === "typewriter" ? F.mono : pop ? F.pop : F.caption;
  const caret = style === "typewriter" && Math.floor(f / 12) % 2 === 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, transform: "translateY(-50%)", display: "flex", justifyContent: "center", pointerEvents: "none", zIndex: 50 }}>
      <div style={{
        maxWidth: maxW, textAlign: "center", fontFamily: font, fontWeight: pop ? 900 : 700, fontSize: base, lineHeight: (pop ? 1.12 : 1.3) + (dv ? 0.12 : 0),
        color: "#ffffff", letterSpacing: pop && !dv ? -0.5 : 0, opacity: Math.min(1, appear * 1.3) * fadeOut,
        transform: pop ? `scale(${0.75 + 0.25 * appear})` : `translateY(${(1 - appear) * 12}px)`,
        padding: box ? "0.22em 0.6em" : 0, borderRadius: 16, background: box ? BOXBG : "transparent",
        textShadow: box ? "none" : "0 4px 0 rgba(0,0,0,0.85), 0 0 24px rgba(0,0,0,0.6)",
        WebkitTextStroke: box ? "0px" : `${pop ? 9 : 6}px rgba(0,0,0,0.92)`, paintOrder: "stroke fill",
      }}>
        {words}
        {caret && <span style={{ display: "inline-block", width: "0.5em", height: "1em", background: hlColor, verticalAlign: "text-bottom" }} />}
      </div>
    </div>
  );
};
