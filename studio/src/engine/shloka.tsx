import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import * as TiroSanskrit from "@remotion/google-fonts/TiroDevanagariSanskrit";
import * as TiroHindi from "@remotion/google-fonts/TiroDevanagariHindi";
import { clamp, Ctx, useLayout } from "./kit";
import { C, LIGHT_LOOKS, LOOK } from "./theme";

/* ════════════════════════════════════════════════════════════════════════════
   kind "shloka": a scripture verse (Bhagavad Gita etc.) recited by the narrator. FULL kind (owns the frame).
   Docs: strategy/devotional/03_shloka_scene.md

   v = { ref: "भगवद्गीता 2.47",                      badge "अध्याय 2 · श्लोक 47" (+ the book name above it); v.badge overrides
         lines: ["…।", "…॥"],                        the verse, Devanagari, EXACTLY as in the edition (never paraphrased)
         on?: [0, 1],                                spoken line index at which each verse line appears (default: line k ↔ spoken line k;
                                                     fewer spoken lines than verse lines → spread evenly over them)
         translit?: ["karmaṇy evādhikāras te …"],    optional IAST, small under each verse line
         meaning?: { t, on?, d?, label?: "अर्थ" } | string   translation, appears later with a label
         note?: "भावार्थ — व्याख्या हमारी",            small footer (translation vs interpretation)
         bg?: "glow" | "dark" | "parchment" | "image" (image = v.media {file|query} resolved by build_props, or v.__src)
         ornament?: true }                           false hides the drawn frame
   Frame-deterministic: every motion is a function of the frame; particles use a seeded PRNG. No CSS animations.
   Devanagari: one text node per verse line (conjuncts shape correctly), weight 400 only, no synthesis,
   no letter-spacing; font size is fitted per format from a glyph-width heuristic so lines never overflow.
   ════════════════════════════════════════════════════════════════════════════ */

type P = { v: any; ctx: Ctx & { lines?: { s: number; e: number }[] } };
const FPS = 30;
const sec = (s: number) => Math.round(s * FPS);

/* ───────────── fonts (lazy: fetched only when a shloka scene renders) ───────────── */
type FontMod = { loadFont: (style?: any, options?: any) => { fontFamily: string }; fontFamily: string };
let fontsDone = false;
function loadFonts() {
  if (fontsDone) return;
  fontsDone = true;
  const subsets = ["devanagari", "latin", "latin-ext"];
  (TiroSanskrit as FontMod).loadFont("normal", { weights: ["400"], subsets });
  (TiroSanskrit as FontMod).loadFont("italic", { weights: ["400"], subsets });
  (TiroHindi as FontMod).loadFont("normal", { weights: ["400"], subsets });
}
const VERSE_FONT = `'${(TiroSanskrit as FontMod).fontFamily}', '${(TiroHindi as FontMod).fontFamily}', serif`;
const TEXT_FONT = `'${(TiroHindi as FontMod).fontFamily}', '${(TiroSanskrit as FontMod).fontFamily}', serif`;
const NOSYN: React.CSSProperties = { fontWeight: 400, fontSynthesis: "none", letterSpacing: 0, fontKerning: "normal", textRendering: "optimizeLegibility" };

/* ───────────── colour helpers ───────────── */
const hex2rgb = (h: string): [number, number, number] => { const n = parseInt(h.replace("#", "").slice(0, 6), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const rgbStr = (c: [number, number, number]) => `rgb(${c.map((x) => Math.round(x)).join(",")})`;
const mix = (a: string, b: string, t: number) => { const x = hex2rgb(a), y = hex2rgb(b); return rgbStr([0, 1, 2].map((i) => x[i] + (y[i] - x[i]) * t) as any); };
const rgba = (h: string, a: number) => `rgba(${hex2rgb(h).join(",")},${a})`;
/** The look's accent if it is a warm gold/amber, otherwise a classic gold (a pink/teal accent would look wrong on a verse). */
function goldOf(): string {
  const [r, g, b] = C.amberRgb.split(",").map(Number);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 510;
  let h = 0;
  if (mx !== mn) { const d = mx - mn; h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
  return h >= 28 && h <= 56 && l > 0.45 ? `#${[r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("")}` : "#f0c060";
}
type Pal = { hi: string; lo: string; band: string; text: string; muted: string; acc: string; panel: string; shadow: string; glow: string };
function palette(bg: string): Pal {
  if (bg === "parchment")
    return { hi: "#6b2c0e", lo: "#3a1406", band: "#c98a1c", text: "#3b2414", muted: "rgba(59,36,20,0.66)", acc: "#9a641a",
      panel: "rgba(255,248,228,0.30)", shadow: "rgba(90,50,10,0.18)", glow: "rgba(201,138,28,0.35)" };
  const gold = goldOf();
  const cream = LIGHT_LOOKS.has(LOOK) ? "#fbf3e2" : mix(C.text, "#fff3dc", 0.35);
  return { hi: mix(gold, "#ffffff", 0.58), lo: gold, band: "#fffaf0", text: cream, muted: rgba(cream.startsWith("#") ? cream : "#fbf3e2", 0.7),
    acc: gold, panel: bg === "image" ? "rgba(8,6,16,0.46)" : "rgba(0,0,0,0.16)", shadow: "rgba(0,0,0,0.55)", glow: rgba(gold, 0.45) };
}

/* ───────────── text measuring heuristic (em units per string) ───────────── */
const SPACING_SIGNS = new Set([0x903, 0x93e, 0x93f, 0x940, 0x949, 0x94a, 0x94b, 0x94c]);
/** Approximate advance width in em for Tiro Devanagari: full letters ≈ 0.66em, spacing vowel signs ≈ 0.27em,
 *  marks above/below = 0, virama shrinks (half forms / conjuncts). Latin ≈ 0.5em. Deliberately a little generous. */
export function emWidth(s: string): number {
  let u = 0;
  for (const ch of s) {
    const c = ch.codePointAt(0) ?? 32;
    if (c === 0x20) u += 0.27;
    else if (c === 0x94d) u -= 0.3;
    else if (c === 0x964) u += 0.3;
    else if (c === 0x965) u += 0.45;
    else if (SPACING_SIGNS.has(c)) u += 0.27;
    else if ((c >= 0x900 && c <= 0x902) || (c >= 0x93a && c <= 0x94f) || (c >= 0x951 && c <= 0x957) || c === 0x962 || c === 0x963) u += 0;
    else if (c >= 0x900 && c <= 0x97f) u += 0.66;
    else if (c >= 0x300 && c <= 0x36f) u += 0;
    else u += 0.5;
  }
  return Math.max(1, u);
}

/* ───────────── seeded particles ───────────── */
function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hashStr = (s: string) => { let h = 2166136261; for (const ch of s) { h ^= ch.codePointAt(0) ?? 0; h = Math.imul(h, 16777619); } return h >>> 0; };

const Particles: React.FC<{ seed: number; color: string; dark: boolean }> = ({ seed, color, dark }) => {
  const f = useCurrentFrame();
  const { W, H } = useLayout();
  const parts = React.useMemo(() => {
    const r = mulberry(seed);
    return Array.from({ length: 34 }, () => ({ x: r(), y: r(), sp: 0.25 + r() * 0.7, sw: r() * 6.28, amp: 8 + r() * 26, sz: 1.4 + r() * 3.4, tw: r() * 6.28 }));
  }, [seed]);
  return (
    <svg style={{ position: "absolute", inset: 0 }} width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      {parts.map((p, i) => {
        const y = (((p.y * (H + 80) - f * p.sp) % (H + 80)) + (H + 80)) % (H + 80) - 40;
        const x = p.x * W + Math.sin(f / 50 + p.sw) * p.amp;
        const o = (dark ? 0.22 : 0.35) + (dark ? 0.12 : 0.4) * (0.5 + 0.5 * Math.sin(f / 22 + p.tw));
        return (
          <g key={i} opacity={o}>
            {!dark && <circle cx={x} cy={y} r={p.sz * 3.2} fill={color} opacity={0.18} />}
            <circle cx={x} cy={y} r={p.sz} fill={color} />
          </g>
        );
      })}
    </svg>
  );
};

/* ───────────── backgrounds ───────────── */
const DEEP = { bg: "#1d1844", bg2: "#130f31", bg3: "#0a071a" }; // used when the look itself is light
const Backdrop: React.FC<{ bg: string; v: any; pal: Pal; push: number }> = ({ bg, v, pal, push }) => {
  const f = useCurrentFrame();
  const pulse = 0.5 + 0.5 * Math.sin(f / 45);
  if (bg === "parchment") {
    return (
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 45%, #f7ebcb 0%, #ecd9ab 55%, #d6b97e 100%)" }}>
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", mixBlendMode: "multiply", opacity: 0.32 }}>
          <filter id="shl-paper"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={3} seed={7} /><feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 0 0.12  0 0 0 0.55 0" /></filter>
          <rect width="100%" height="100%" filter="url(#shl-paper)" />
        </svg>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 50% 40% at 50% 42%, rgba(255,236,180,${0.35 + 0.15 * pulse}), transparent 75%)` }} />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 80% at 50% 50%, transparent 58%, rgba(110,62,18,0.42) 100%)" }} />
      </AbsoluteFill>
    );
  }
  const dark = LIGHT_LOOKS.has(LOOK) ? DEEP : { bg: C.bg, bg2: C.bg2, bg3: C.bg3 };
  const src = v?.media?.__src ?? v?.__src;
  const base = bg === "dark"
    ? "radial-gradient(ellipse 90% 80% at 50% 45%, #17131c 0%, #0b090f 60%, #040305 100%)"
    : `radial-gradient(ellipse 95% 85% at 50% 42%, ${dark.bg} 0%, ${dark.bg2} 58%, ${dark.bg3} 100%)`;
  return (
    <AbsoluteFill style={{ background: base, overflow: "hidden" }}>
      {bg === "image" && src && (
        <>
          <AbsoluteFill style={{ transform: `scale(${1.04 + push * 0.6})` }}>
            <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "saturate(0.85) brightness(0.8)" }} />
          </AbsoluteFill>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,6,16,0.55) 0%, rgba(8,6,16,0.42) 40%, rgba(8,6,16,0.72) 100%)" }} />
        </>
      )}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 62% 42% at 50% 40%, ${rgba(pal.lo.startsWith("#") ? pal.lo : "#f0c060", (bg === "dark" ? 0.09 : 0.16) + 0.06 * pulse)}, transparent 72%)` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 80% at 50% 50%, transparent 55%, rgba(0,0,0,0.5) 100%)" }} />
    </AbsoluteFill>
  );
};

/* ───────────── ornamental frame (generic lotus / paisley-like geometry, no symbols) ───────────── */
const CornerMotif: React.FC<{ c: string; p: number }> = ({ c, p }) => {
  const dash = { pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p } as any;
  return (
    <g fill="none" stroke={c} strokeWidth={2} strokeLinecap="round">
      <path {...dash} d="M10 10 C 30 14 50 32 56 56 C 32 50 14 30 10 10 Z" fill={rgba(c.startsWith("#") ? c : "#f0c060", 0.16 * p)} />
      <path {...dash} d="M10 10 C 32 6 58 12 74 26 C 52 30 28 24 10 10 Z" />
      <path {...dash} d="M10 10 C 6 32 12 58 26 74 C 30 52 24 28 10 10 Z" />
      <path {...dash} d="M64 64 q 10 -2 14 -12 q -8 2 -14 12 Z M64 64 q -2 10 -12 14 q 2 -8 12 -14 Z" />
      <circle cx={10} cy={10} r={5} fill={c} opacity={p} stroke="none" />
      <circle cx={70} cy={70} r={2.6} fill={c} opacity={p} stroke="none" />
    </g>
  );
};
const Ornament: React.FC<{ x: number; y: number; w: number; h: number; c: string; p: number; topGap: number }> = ({ x, y, w, h, c, p, topGap }) => {
  const k = 92; // corner motif reserve
  const line = (d: string, sw: number, o = 1) => <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} stroke={c} strokeWidth={sw} fill="none" opacity={o} />;
  const g = topGap / 2;
  const cx = x + w / 2, by = y + h;
  return (
    <g>
      {/* outer lines (top edge leaves room for the badge) */}
      {line(`M${x + k} ${y} H${cx - g}`, 2)}{line(`M${x + w - k} ${y} H${cx + g}`, 2)}
      {line(`M${x + k} ${by} H${x + w - k}`, 2)}
      {line(`M${x} ${y + k} V${by - k}`, 2)}{line(`M${x + w} ${y + k} V${by - k}`, 2)}
      {/* inner hairlines */}
      {line(`M${x + k} ${y + 12} H${cx - g - 18}`, 1, 0.55)}{line(`M${x + w - k} ${y + 12} H${cx + g + 18}`, 1, 0.55)}
      {line(`M${x + k} ${by - 12} H${x + w - k}`, 1, 0.55)}
      {line(`M${x + 12} ${y + k} V${by - k}`, 1, 0.55)}{line(`M${x + w - 12} ${y + k} V${by - k}`, 1, 0.55)}
      {/* corners */}
      <g transform={`translate(${x - 10} ${y - 10})`}><CornerMotif c={c} p={p} /></g>
      <g transform={`translate(${x + w + 10} ${y - 10}) scale(-1 1)`}><CornerMotif c={c} p={p} /></g>
      <g transform={`translate(${x - 10} ${by + 10}) scale(1 -1)`}><CornerMotif c={c} p={p} /></g>
      <g transform={`translate(${x + w + 10} ${by + 10}) scale(-1 -1)`}><CornerMotif c={c} p={p} /></g>
      {/* bottom centre: small three-petal bloom; side centres: diamonds */}
      <g transform={`translate(${cx} ${by})`} opacity={p}>
        <path d="M0 -2 C -9 -12 -7 -26 0 -34 C 7 -26 9 -12 0 -2 Z" fill={c} />
        <path d="M-3 -4 C -16 -6 -26 -16 -28 -24 C -18 -22 -8 -16 -3 -4 Z M3 -4 C 16 -6 26 -16 28 -24 C 18 -22 8 -16 3 -4 Z" fill={c} opacity={0.75} />
      </g>
      {[x, x + w].map((sx, i) => (
        <g key={i} transform={`translate(${sx} ${y + h / 2}) rotate(45)`} opacity={p}>
          <rect x={-8} y={-8} width={16} height={16} fill={c} />
          <rect x={-14} y={-14} width={28} height={28} fill="none" stroke={c} strokeWidth={1.2} />
        </g>
      ))}
    </g>
  );
};

/* ───────────── badge: "अध्याय 2 · श्लोक 47" ───────────── */
export function parseRef(ref: string): { book: string; main: string } {
  const r = String(ref ?? "").trim();
  const m = r.match(/^(.*?)[\s,]*(\d+)\s*[.:।]\s*(\d+(?:\s*[-–]\s*\d+)?)\s*$/);
  if (!m) return { book: "", main: r };
  return { book: m[1].trim(), main: `अध्याय ${m[2]} · श्लोक ${m[3].replace(/\s+/g, "")}` };
}

/* ───────────── one verse line: fade + rise + golden shimmer sweep while it is spoken ───────────── */
const VerseLine: React.FC<{ text: string; tr?: string; size: number; trSize: number; wrap: boolean; t0: number; s0: number; s1: number; pal: Pal; dim: number }> = ({
  text, tr, size, trSize, wrap, t0, s0, s1, pal, dim,
}) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [t0, t0 + 20], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const sweep = interpolate(f, [s0, Math.max(s0 + 20, s1)], [-18, 118], clamp);
  const live = f >= s0 - 4 && f <= s1 + 12 ? 1 : 0;
  const glowA = interpolate(f, [s0, s0 + 12, s1, s1 + 24], [0, 1, 1, 0.35], clamp);
  const fill: React.CSSProperties = {
    backgroundImage: `linear-gradient(104deg, transparent 0%, transparent ${sweep - 14}%, ${pal.band} ${sweep}%, transparent ${sweep + 14}%, transparent 100%), linear-gradient(180deg, ${pal.hi} 8%, ${pal.lo} 92%)`,
    backgroundRepeat: "no-repeat",
    WebkitBackgroundClip: "text", backgroundClip: "text", WebkitTextFillColor: "transparent", color: "transparent",
  };
  if (!live) fill.backgroundImage = `linear-gradient(180deg, ${pal.hi} 8%, ${pal.lo} 92%)`;
  return (
    <div style={{ opacity: a * dim, transform: `translateY(${(1 - a) * 26}px)`, filter: `blur(${(1 - a) * 5}px) drop-shadow(0 2px 6px ${pal.shadow}) drop-shadow(0 0 ${14 + 10 * glowA}px ${glowA > 0.01 ? pal.glow.replace(/[\d.]+\)$/, `${(0.15 + 0.5 * glowA).toFixed(3)})`) : "transparent"})` }}>
      <div style={{ fontFamily: VERSE_FONT, ...NOSYN, fontStyle: "normal", fontSize: size, lineHeight: 1.55, textAlign: "center",
        whiteSpace: wrap ? "normal" : "nowrap", textWrap: wrap ? "balance" : undefined, padding: "0.06em 0.12em", ...fill } as React.CSSProperties}>{text}</div>
      {tr && (
        <div style={{ fontFamily: VERSE_FONT, ...NOSYN, fontStyle: "italic", fontSize: trSize, lineHeight: 1.35, textAlign: "center", color: pal.muted,
          marginTop: -size * 0.12, whiteSpace: "normal", textWrap: "balance" } as React.CSSProperties}>{tr}</div>
      )}
    </div>
  );
};

/* ───────────── timing: when each verse line appears and shimmers ───────────── */
function verseTimes(n: number, v: any, ctx: P["ctx"]) {
  const spoken = ctx.lines ?? [];
  const nL = spoken.length;
  const on: number[] = Array.from({ length: n }, (_, k) => {
    const o = Array.isArray(v?.on) ? v.on[k] : undefined;
    if (typeof o === "number" && o >= 0) return Math.min(Math.floor(o), Math.max(0, nL - 1));
    return nL >= n ? k : Math.floor((k * Math.max(1, nL)) / n);
  });
  if (!nL) { // silent (hold_sec) scene: spread over the scene
    const s = sec(0.4), e = Math.max(s + n * 20, ctx.dur - sec(1.2)), step = (e - s) / n;
    return { on, t: on.map((_, k) => ({ t0: Math.round(s + k * step), s0: Math.round(s + k * step), s1: Math.round(s + (k + 1) * step) })), lastOn: -1 };
  }
  const t = on.map((o, k) => {
    const grp = on.map((x, i) => (x === o ? i : -1)).filter((i) => i >= 0);
    const j = grp.indexOf(k), g = grp.length;
    const s = ctx.at(o, 0), e = Math.max(s + 20, spoken[o].e);
    const s0 = Math.round(s + (j * (e - s)) / g), s1 = Math.round(s + ((j + 1) * (e - s)) / g);
    return { t0: Math.max(0, s0 - 6), s0, s1 };
  });
  return { on, t, lastOn: Math.max(...on) };
}

/* ───────────── the scene ───────────── */
export const ShlokaScene: React.FC<P> = ({ v, ctx }) => {
  loadFonts();
  const f = useCurrentFrame();
  const lay = useLayout();
  const { W, H } = lay;
  const lines: string[] = (Array.isArray(v?.lines) ? v.lines : [v?.lines ?? ""]).map((s: any) => String(s ?? "").trim()).filter(Boolean);
  const tr: string[] = Array.isArray(v?.translit) ? v.translit.map((s: any) => String(s ?? "")) : [];
  const m = typeof v?.meaning === "string" ? { t: v.meaning } : v?.meaning?.t ? v.meaning : null;
  const bgIn = ["parchment", "glow", "dark", "image"].includes(v?.bg) ? v.bg : LIGHT_LOOKS.has(LOOK) ? "parchment" : "glow";
  const bg = bgIn === "image" && !(v?.media?.__src ?? v?.__src) ? "glow" : bgIn;
  const pal = palette(bg);
  const showOrn = v?.ornament !== false;

  /* frame box per format: tall keeps the lower caption zone (≈ bottom 33%) free */
  const box = lay.wide ? { x: W * 0.1, y: H * 0.085, w: W * 0.8, h: H * 0.715 }
    : lay.tall ? { x: 54, y: H * 0.135, w: W - 108, h: H * 0.515 }
      : lay.feed ? { x: 50, y: H * 0.07, w: W - 100, h: H * 0.7 }
        : { x: 46, y: H * 0.06, w: W - 92, h: H * 0.7 };
  const noteSize = lay.wide ? 22 : 24;
  const padX = lay.wide ? 110 : 52, padTop = lay.wide ? 78 : lay.tall ? 92 : 74, padBot = v?.note ? 52 + noteSize * 1.3 : lay.wide ? 56 : 64;
  const innerW = box.w - padX * 2, innerH = box.h - padTop - padBot;

  /* type sizes: fit the widest verse line, then the vertical budget */
  const maxV = lay.wide ? 96 : lay.tall ? 84 : lay.feed ? 74 : 64;
  const minV = lay.wide ? 46 : 40;
  const widest = Math.max(...lines.map(emWidth), 1);
  let vs = Math.min(maxV, (innerW / (widest * 1.06)));
  const wrap = vs < minV;
  if (wrap) vs = minV;
  const rows = (s: string, size: number) => (wrap ? Math.ceil((emWidth(s) * size * 1.06) / innerW) : 1);
  const mText = m ? String(m.t) : "";
  let ms = lay.wide ? 42 : lay.tall ? 46 : 38;
  const trFit = (s: string, size: number) => Math.min(size, innerW / (Math.max(8, s.length) * 0.5));
  const height = (k: number) => {
    const V = vs * k, M = ms * Math.min(1, 0.7 + 0.3 * k);
    let h = lines.reduce((a, s) => a + rows(s, V) * V * 1.55, 0) + (lines.length - 1) * V * 0.12;
    h += tr.slice(0, lines.length).reduce((a, s) => a + (s ? trFit(s, Math.max(22, V * 0.36)) * 1.35 * Math.ceil((s.length * 0.5 * trFit(s, Math.max(22, V * 0.36))) / innerW) : 0), 0);
    if (m) h += 46 + 40 + M * 1.5 * Math.ceil((emWidth(mText) * 0.88 * M) / (innerW * 0.95));
    return h;
  };
  let k = 1;
  while (k > 0.55 && height(k) > innerH) k -= 0.03;
  vs *= k;
  ms *= Math.min(1, 0.7 + 0.3 * k);
  const trBase = Math.max(22, vs * 0.36);

  /* timing */
  const T = verseTimes(lines.length, v, ctx);
  const lastEnd = T.t.length ? T.t[T.t.length - 1].s1 : 0;
  const nL = ctx.lines?.length ?? 0;
  let mAt = Infinity;
  if (m) {
    if (typeof m.on === "number") mAt = ctx.at(m.on, m.d ?? 0.15);
    else if (nL > T.lastOn + 1) mAt = ctx.at(T.lastOn + 1, m.d ?? 0.1);
    else mAt = lastEnd + sec(m.d ?? 0.8);
    mAt = Math.min(mAt, Math.max(0, ctx.dur - sec(1.6)));
  }
  const mA = m ? interpolate(f, [mAt, mAt + 22], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0;
  const divP = m ? interpolate(f, [mAt - 6, mAt + 26], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) }) : 0;
  const dim = 1 - 0.12 * mA;

  /* camera: slow push-in over the whole scene */
  const push = 0.035 * Easing.inOut(Easing.sin)(Math.min(1, f / Math.max(1, ctx.dur)));
  const ornP = interpolate(f, [0, 40], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const badgeA = interpolate(f, [8, 28], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const ref = parseRef(v?.ref ?? "");
  const badgeMain = v?.badge ?? ref.main;
  const bSize = lay.wide ? 30 : 32;
  const badgeW = Math.min(box.w - 200, emWidth(badgeMain) * bSize * 1.05 + 70);
  const noteA = m ? mA : interpolate(f, [30, 50], [0, 1], clamp);
  const seed = hashStr(String(v?.ref ?? "") + lines.join("|"));

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Backdrop bg={bg} v={v} pal={pal} push={push} />
      <Particles seed={seed} color={bg === "parchment" ? "#8a5a16" : pal.hi.startsWith("rgb") ? "#ffe2a0" : pal.hi} dark={bg === "parchment"} />
      <AbsoluteFill style={{ transform: `scale(${1 + push})`, transformOrigin: `50% ${((box.y + box.h / 2) / H) * 100}%` }}>
        {/* panel tint */}
        <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, background: `radial-gradient(ellipse 70% 60% at 50% 45%, ${pal.panel}, transparent 100%)`, opacity: ornP }} />
        {showOrn && (
          <svg style={{ position: "absolute", inset: 0 }} width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
            <Ornament x={box.x} y={box.y} w={box.w} h={box.h} c={pal.acc} p={ornP} topGap={badgeW + 30} />
          </svg>
        )}
        {/* badge on the top edge */}
        <div style={{ position: "absolute", left: W / 2 - badgeW / 2, width: badgeW, top: box.y - bSize * 0.75 - (ref.book && !v?.badge ? bSize * 0.72 * 1.3 : 0), textAlign: "center", opacity: badgeA,
          transform: `translateY(${(1 - badgeA) * -10}px)` }}>
          {ref.book && !v?.badge && (
            <div style={{ fontFamily: TEXT_FONT, ...NOSYN, fontSize: bSize * 0.72, lineHeight: 1.3, color: pal.acc, opacity: 0.9 }}>{ref.book}</div>
          )}
          <div style={{ display: "inline-block", fontFamily: TEXT_FONT, ...NOSYN, fontSize: bSize, lineHeight: 1.5, color: bg === "parchment" ? "#fff6e2" : "#1c1206",
            background: bg === "parchment" ? `linear-gradient(180deg, #8a4a14, #5e2c0a)` : `linear-gradient(180deg, ${pal.hi}, ${pal.lo})`,
            padding: "0.05em 0.9em 0.02em", borderRadius: 999, boxShadow: `0 4px 18px ${pal.shadow}`, whiteSpace: "nowrap" }}>{badgeMain}</div>
        </div>
        {/* verse + meaning block, centred in the frame */}
        <div style={{ position: "absolute", left: box.x + padX, width: innerW, top: box.y + padTop, height: innerH, display: "flex", flexDirection: "column",
          justifyContent: "center", alignItems: "center", gap: vs * 0.12 }}>
          {lines.map((s, i) => (
            <VerseLine key={i} text={s} tr={tr[i] || undefined} size={vs} trSize={trFit(tr[i] ?? "", trBase)} wrap={wrap}
              t0={T.t[i].t0} s0={T.t[i].s0} s1={T.t[i].s1} pal={pal} dim={dim} />
          ))}
          {m && (
            <div style={{ width: "100%", marginTop: 10, textAlign: "center" }}>
              <svg width={innerW} height={30} viewBox={`0 0 ${innerW} 30`} style={{ display: "block", opacity: 0.9 }}>
                <path d={`M${innerW / 2 - 26} 15 H${innerW / 2 - 26 - (innerW * 0.32) * divP}`} stroke={pal.acc} strokeWidth={1.5} />
                <path d={`M${innerW / 2 + 26} 15 H${innerW / 2 + 26 + (innerW * 0.32) * divP}`} stroke={pal.acc} strokeWidth={1.5} />
                <g transform={`translate(${innerW / 2} 15) rotate(45) scale(${divP})`}><rect x={-6} y={-6} width={12} height={12} fill={pal.acc} /></g>
                <circle cx={innerW / 2 - 16} cy={15} r={2.5 * divP} fill={pal.acc} /><circle cx={innerW / 2 + 16} cy={15} r={2.5 * divP} fill={pal.acc} />
              </svg>
              <div style={{ opacity: mA, transform: `translateY(${(1 - mA) * 18}px)` }}>
                <div style={{ display: "inline-block", fontFamily: TEXT_FONT, ...NOSYN, fontSize: Math.round(ms * 0.62), lineHeight: 1.4, color: pal.acc,
                  border: `1.5px solid ${pal.acc}`, borderRadius: 999, padding: "0.05em 0.85em 0", margin: "6px 0 8px" }}>{m.label ?? "अर्थ"}</div>
                <div style={{ fontFamily: TEXT_FONT, ...NOSYN, fontSize: ms, lineHeight: 1.5, color: pal.text, textWrap: "balance", maxWidth: innerW * 0.95, margin: "0 auto",
                  textShadow: bg === "parchment" ? "none" : `0 2px 10px ${pal.shadow}` } as React.CSSProperties}>{mText}</div>
              </div>
            </div>
          )}
        </div>
        {v?.note && (
          <div style={{ position: "absolute", left: box.x + 60, width: box.w - 120, top: box.y + box.h - 44 - noteSize * 1.3, textAlign: "center", opacity: noteA * 0.9,
            fontFamily: TEXT_FONT, ...NOSYN, fontSize: noteSize, lineHeight: 1.3, color: pal.muted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{v.note}</div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const SHLOKA_KINDS: Record<string, React.FC<P>> = { shloka: ShlokaScene };
export const SHLOKA_FULL = ["shloka"];
