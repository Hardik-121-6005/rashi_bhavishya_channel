import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { accent, accentStyle, C, display, mono, sans, S } from "./theme";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Timing context for one scene: at(lineIndex, delaySec) -> frame inside the scene. */
export type Ctx = { at: (on?: number, d?: number) => number; dur: number; nLines: number };

export const usePop = (delay = 0, damping = 18) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping, mass: 0.7, stiffness: 130 } });
};

export const Pop: React.FC<{ at?: number; y?: number; x?: number; scale?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({
  at = 0, y = 22, x = 0, scale = false, style, children,
}) => {
  const p = usePop(at);
  const f = useCurrentFrame();
  if (f < at) return <div style={{ ...style, opacity: 0 }}>{children}</div>;
  return (
    <div style={{ opacity: Math.min(1, p * 1.4), transform: `translate(${(1 - p) * x}px, ${(1 - p) * y}px) scale(${scale ? 0.94 + 0.06 * p : 1})`, ...style }}>
      {children}
    </div>
  );
};

/* ───────────── Layout: which frame shape are we rendering? ───────────── */
export type Layout = { W: number; H: number; wide: boolean; tall: boolean; square: boolean; feed: boolean };
/** wide = 16:9 · tall = 9:16 (Shorts/Reels) · feed = 4:5 (Instagram feed) · square = 1:1 */
export const useLayout = (): Layout => {
  const { width: W, height: H } = useVideoConfig();
  const r = H / W;
  return { W, H, wide: r < 0.8, tall: r >= 1.5, feed: r >= 1.15 && r < 1.5, square: r >= 0.8 && r < 1.15 };
};

/* ───────────── Backgrounds, one per look ───────────── */
const Vignette: React.FC<{ a?: number }> = ({ a = 0.5 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, transparent 60%, rgba(0,0,0,${a}) 100%)` }} />
);

const NightBg: React.FC<{ f: number }> = ({ f }) => {
  const a = f / 30;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(160deg, ${C.bg} 0%, ${C.bg2} 55%, ${C.bg3} 100%)` }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle 520px at ${22 + Math.sin(a / 9) * 6}% ${28 + Math.cos(a / 11) * 8}%, rgba(${C.mintRgb},0.10), transparent 70%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle 640px at ${78 + Math.cos(a / 10) * 6}% ${70 + Math.sin(a / 13) * 8}%, rgba(167,139,250,0.12), transparent 70%)` }} />
      <AbsoluteFill style={{
        backgroundImage: `radial-gradient(rgba(${C.lineRgb},0.13) 1.3px, transparent 1.4px)`, backgroundSize: "36px 36px",
        backgroundPosition: `${(f * 0.15) % 36}px 0px`,
        maskImage: "radial-gradient(ellipse 80% 75% at 50% 50%, black 30%, transparent 100%)",
        WebkitMaskImage: "radial-gradient(ellipse 80% 75% at 50% 50%, black 30%, transparent 100%)",
      }} />
      <Vignette />
    </AbsoluteFill>
  );
};

// Clean Paper: warm off-white sheet, faint graph-paper grid, soft ink wash in a corner
const PaperBg: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: `linear-gradient(170deg, ${C.bg} 0%, ${C.bg2} 70%, ${C.bg3} 100%)` }}>
    <AbsoluteFill style={{
      backgroundImage: `linear-gradient(rgba(${C.lineRgb},0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(${C.lineRgb},0.07) 1px, transparent 1px)`,
      backgroundSize: "48px 48px", backgroundPosition: `0px ${(f * 0.1) % 48}px`,
    }} />
    <AbsoluteFill style={{ background: `radial-gradient(circle 560px at ${88 + Math.sin(f / 200) * 3}% 12%, rgba(${C.amberRgb},0.07), transparent 70%)` }} />
    <AbsoluteFill style={{ background: `radial-gradient(circle 520px at 8% 92%, rgba(${C.mintRgb},0.06), transparent 70%)` }} />
  </AbsoluteFill>
);

// Neon Pulse: near-black, perspective grid floor sliding toward the viewer, two neon glows, scanlines, light sweep
const NeonBg: React.FC<{ f: number }> = ({ f }) => {
  const { W, H } = useLayout();
  const a = f / 30;
  const sweep = ((f % 240) / 240) * 160 - 30;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 120% 90% at 50% 0%, ${C.bg} 0%, ${C.bg2} 60%, ${C.bg3} 100%)`, overflow: "hidden" }}>
      <div style={{
        position: "absolute", left: -W * 0.5, width: W * 2, top: H * 0.55, height: H * 0.9,
        backgroundImage: `linear-gradient(rgba(${C.amberRgb},0.35) 2px, transparent 2px), linear-gradient(90deg, rgba(${C.mintRgb},0.28) 2px, transparent 2px)`,
        backgroundSize: "90px 90px", backgroundPosition: `0px ${(f * 1.6) % 90}px`,
        transform: "perspective(500px) rotateX(62deg)", transformOrigin: "50% 0%",
        maskImage: "linear-gradient(to bottom, transparent 0%, black 35%, black 100%)", WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 35%, black 100%)",
        opacity: 0.55,
      }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle 560px at ${20 + Math.sin(a / 5) * 8}% ${30 + Math.cos(a / 7) * 8}%, rgba(${C.amberRgb},0.16), transparent 70%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle 620px at ${80 + Math.cos(a / 6) * 8}% ${62 + Math.sin(a / 8) * 8}%, rgba(${C.mintRgb},0.12), transparent 70%)` }} />
      <div style={{ position: "absolute", top: 0, bottom: 0, width: 220, left: `${sweep}%`, background: `linear-gradient(90deg, transparent, rgba(${C.mintRgb},0.06), transparent)`, transform: "skewX(-20deg)" }} />
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0px, rgba(0,0,0,0.18) 1px, transparent 2px, transparent 4px)" }} />
      <Vignette a={0.7} />
    </AbsoluteFill>
  );
};

// Documentary Film: warm dark room, drifting light leak, animated film grain, strong vignette
const FilmBg: React.FC<{ f: number }> = ({ f }) => {
  const a = f / 30;
  const seed = Math.floor(f / 2) % 8; // grain changes every 2 frames, like real film
  const grain = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='${seed}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>")`;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 110% 90% at 40% 35%, ${C.bg} 0%, ${C.bg2} 60%, ${C.bg3} 100%)` }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle 700px at ${70 + Math.sin(a / 6) * 10}% ${20 + Math.cos(a / 9) * 6}%, rgba(${C.amberRgb},0.12), transparent 70%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle 500px at 10% 90%, rgba(201,121,58,0.10), transparent 70%)` }} />
      <AbsoluteFill style={{ backgroundImage: grain, backgroundSize: "300px 300px", opacity: 0.09, mixBlendMode: "screen" }} />
      <Vignette a={0.75} />
    </AbsoluteFill>
  );
};

// Bold Pop: saturated gradient, big floating shapes, diagonal stripe band
const PopBg: React.FC<{ f: number }> = ({ f }) => {
  const a = f / 30;
  const shapes = [
    { x: 12, y: 18, r: 180, c: C.amber, k: 0 }, { x: 88, y: 80, r: 240, c: C.coral, k: 1 },
    { x: 85, y: 15, r: 110, c: C.mint, k: 2 }, { x: 8, y: 82, r: 130, c: C.sky, k: 3 },
  ];
  return (
    <AbsoluteFill style={{ background: `linear-gradient(135deg, ${C.bg} 0%, ${C.bg2} 60%, ${C.bg3} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: `repeating-linear-gradient(-45deg, rgba(255,255,255,0.035) 0px, rgba(255,255,255,0.035) 40px, transparent 40px, transparent 80px)`, backgroundPosition: `${(f * 0.8) % 113}px 0px` }} />
      {shapes.map((s) => (
        <div key={s.k} style={{
          position: "absolute", left: `${s.x + Math.sin(a / 3 + s.k) * 2}%`, top: `${s.y + Math.cos(a / 4 + s.k) * 2}%`, width: s.r * 2, height: s.r * 2,
          marginLeft: -s.r, marginTop: -s.r, borderRadius: "50%", border: `${s.k % 2 ? 26 : 18}px solid ${s.c}`, opacity: 0.16,
          transform: `scale(${1 + Math.sin(a / 2 + s.k) * 0.05})`,
        }} />
      ))}
      <Vignette a={0.35} />
    </AbsoluteFill>
  );
};

/* ───────────── Extra looks: backgrounds ─────────────
   Rules: frame-deterministic (everything from `f`), seeded randomness only, no CSS animations, no per-frame blur/filters
   over the full frame. Textures are static SVG data-URIs (rasterised once by the browser). */
const hash = (a: number, b = 0, c = 0) => {
  let x = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be59b, 0xc2b2ae35) ^ Math.imul(c + 0x27d4eb2f, 0x165667b1);
  x ^= x >>> 15; x = Math.imul(x, 0x2c1b3c6d); x ^= x >>> 12; x = Math.imul(x, 0x297a2d39); x ^= x >>> 15;
  return (x >>> 0) / 4294967296;
};
/** n seeded items, built once at module load */
const seeded = <T,>(n: number, seed: number, fn: (r: (k: number) => number, i: number) => T): T[] =>
  Array.from({ length: n }, (_, i) => fn((k) => hash(seed, i, k), i));
const noiseUrl = (seed: number, freq: number, rgb01: string, a: number, size = 300) =>
  `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='2' seed='${seed}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${rgb01.split(" ")[0]}  0 0 0 0 ${rgb01.split(" ")[1]}  0 0 0 0 ${rgb01.split(" ")[2]}  0 0 0 ${a} 0'/></filter><rect width='${size}' height='${size}' filter='url(%23n)'/></svg>")`;
const DUST_LIGHT = noiseUrl(7, 0.85, "1 1 1", 0.5);
const DUST_DARK = noiseUrl(11, 0.8, "0.2 0.18 0.1", 0.35);
const FULL_SVG: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: "100%", height: "100%" };
const wrap = (v: number, m: number) => ((v % m) + m) % m;
/** looping 0..1 draw-on progress: draws in, holds, fades */
const drawCycle = (f: number, period: number, phase: number) => {
  const t = wrap(f + phase, period) / period;
  return { draw: Math.min(1, t / 0.18), alpha: t > 0.88 ? (1 - t) / 0.12 : 1 };
};

// Chalkboard: green slate in a wooden frame, chalk dust, drifting eraser smudges, boiling chalk doodles
const CHALK_SMUDGE = seeded(6, 101, (r) => ({ x: r(0) * 100, y: r(1) * 100, w: 300 + r(2) * 420, h: 120 + r(3) * 160, a: 0.03 + r(4) * 0.035, k: r(5) * 6 }));
const ChalkBg: React.FC<{ f: number }> = ({ f }) => {
  const { W, H } = useLayout();
  const b = Math.floor(f / 8); // chalk "boil": doodles jitter every 8 frames
  const j = (k: number) => (hash(b, k) - 0.5) * 3;
  const st = { fill: "none", stroke: `rgba(${C.lineRgb},0.13)`, strokeWidth: 4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 120% 100% at 45% 40%, ${C.bg} 0%, ${C.bg2} 60%, ${C.bg3} 100%)`, overflow: "hidden" }}>
      {CHALK_SMUDGE.map((s, i) => (
        <div key={i} style={{ position: "absolute", left: `${s.x + Math.sin(f / 300 + s.k) * 2}%`, top: `${s.y}%`, width: s.w, height: s.h, marginLeft: -s.w / 2, marginTop: -s.h / 2,
          background: `radial-gradient(ellipse at 50% 50%, rgba(255,255,255,${s.a}), transparent 70%)`, transform: `rotate(${-12 + s.k * 4}deg)` }} />
      ))}
      <AbsoluteFill style={{ backgroundImage: DUST_LIGHT, backgroundSize: "300px 300px", opacity: 0.07 }} />
      <svg style={FULL_SVG} viewBox={`0 0 ${W} ${H}`}>
        <g transform={`translate(${W - 210 + j(1)},${H - 250 + j(2)})`} {...st}>
          <circle cx="0" cy="0" r="62" /><path d="M-90 0 H90 M0 -90 V90" /><path d="M44 -44 l30 -30 m-14 0 h14 v14" />
        </g>
        <g transform={`translate(${70 + j(3)},${H - 140 + j(4)})`} {...st}>
          <path d="M0 0 L60 -100 L120 0 Z" /><path d="M150 -40 q20 -30 40 0 t40 0 t40 0" />
        </g>
        <g transform={`translate(${W - 120 + j(5)},${70 + j(6)})`} {...st}><path d="M-20 0 H20 M0 -20 V20" /><path d="M-70 40 H-40 M-55 25 V55" /></g>
      </svg>
      <AbsoluteFill style={{ boxShadow: "inset 0 0 0 14px #6a4526, inset 0 0 0 18px #3d2814, inset 0 0 70px rgba(0,0,0,0.55)" }} />
    </AbsoluteFill>
  );
};

// Whiteboard: white board, aluminium frame, faint eraser ghosts, marker doodles that draw themselves in a loop
const WhiteboardBg: React.FC<{ f: number }> = ({ f }) => {
  const { W, H } = useLayout();
  const b = Math.floor(f / 6);
  const j = (k: number) => (hash(b, k, 3) - 0.5) * 2.4;
  const doodles = [
    { d: "M0 60 C 40 0, 120 0, 150 50 S 230 110, 260 40", head: "M240 30 L262 40 L248 60", x: W - 360, y: H - 190, c: C.amber, ph: 0 },
    { d: "M30 0 L40 28 L70 30 L46 48 L56 78 L30 60 L4 78 L14 48 L-10 30 L20 28 Z", head: "", x: W - 130, y: 60, c: C.amber2, ph: 90 },
    { d: "M0 20 Q 60 -6 120 18 T 240 14", head: "", x: 70, y: H - 110, c: C.mint, ph: 170 },
    { d: "M0 0 a40 40 0 1 0 1 0", head: "", x: 110, y: H - 230, c: C.amber2, ph: 230 },
  ];
  return (
    <AbsoluteFill style={{ background: `linear-gradient(175deg, ${C.bg} 0%, ${C.bg2} 70%, ${C.bg3} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 30% 12% at 30% 22%, rgba(${C.lineRgb},0.035), transparent 70%), radial-gradient(ellipse 26% 10% at 72% 78%, rgba(${C.lineRgb},0.03), transparent 70%), radial-gradient(ellipse 20% 8% at 60% 40%, rgba(31,95,214,0.025), transparent 70%)` }} />
      <svg style={FULL_SVG} viewBox={`0 0 ${W} ${H}`}>
        {doodles.map((d, i) => {
          const p = drawCycle(f, 300, d.ph);
          return (
            <g key={i} transform={`translate(${d.x + j(i)},${d.y + j(i + 9)})`} opacity={0.32 * p.alpha} fill="none" stroke={d.c} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
              <path d={d.d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p.draw} />
              {d.head && p.draw >= 1 && <path d={d.head} />}
            </g>
          );
        })}
      </svg>
      <AbsoluteFill style={{ boxShadow: "inset 0 0 0 10px #d4d7dc, inset 0 0 0 12px #a7adb5, inset 0 0 30px rgba(0,0,0,0.06)" }} />
    </AbsoluteFill>
  );
};

// Blueprint: cobalt sheet, minor/major grid, a technical drawing (circles, crosshair, rotating tick ring, dimension lines)
const BlueprintBg: React.FC<{ f: number }> = ({ f }) => {
  const { W, H } = useLayout();
  const R = Math.min(W, H) * 0.34;
  const cx = W * 0.8, cy = H * 0.68;
  const st = { fill: "none", stroke: `rgba(${C.lineRgb},0.2)`, strokeWidth: 2 };
  const draw = Math.min(1, f / 45);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 120% 100% at 40% 35%, ${C.bg} 0%, ${C.bg2} 65%, ${C.bg3} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{
        backgroundImage: `linear-gradient(rgba(${C.lineRgb},0.16) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(${C.lineRgb},0.16) 1.5px, transparent 1.5px), linear-gradient(rgba(${C.lineRgb},0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(${C.lineRgb},0.06) 1px, transparent 1px)`,
        backgroundSize: "150px 150px, 150px 150px, 30px 30px, 30px 30px", backgroundPosition: `${(f * 0.2) % 150}px 0px`,
      }} />
      <svg style={FULL_SVG} viewBox={`0 0 ${W} ${H}`}>
        <g {...st}>
          <circle cx={cx} cy={cy} r={R} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
          <circle cx={cx} cy={cy} r={R * 0.62} strokeDasharray="14 10" />
          <circle cx={cx} cy={cy} r={R * 0.18} />
          <path d={`M${cx - R * 1.25} ${cy} H${cx + R * 1.25} M${cx} ${cy - R * 1.25} V${cy + R * 1.25}`} strokeDasharray="22 8 4 8" />
          <g transform={`rotate(${f * 0.08} ${cx} ${cy})`}>
            {Array.from({ length: 72 }, (_, i) => {
              const a = (i / 72) * Math.PI * 2, l = i % 6 === 0 ? 26 : 12;
              return <path key={i} d={`M${cx + Math.cos(a) * R} ${cy + Math.sin(a) * R} L${cx + Math.cos(a) * (R - l)} ${cy + Math.sin(a) * (R - l)}`} />;
            })}
          </g>
          <g transform={`translate(${W * 0.06},${H * 0.12})`}>
            <path d={`M0 0 H${W * 0.22} M0 -12 V12 M${W * 0.22} -12 V${12}`} />
            <path d={`M12 -8 L0 0 L12 8 M${W * 0.22 - 12} -8 L${W * 0.22} 0 L${W * 0.22 - 12} 8`} />
          </g>
        </g>
      </svg>
      <Vignette a={0.45} />
    </AbsoluteFill>
  );
};

// Newsroom: deep blue studio, rotating wireframe globe, sweeping studio light, red live band on top, data streaks
const NEWS_STREAKS = seeded(7, 202, (r) => ({ y: 8 + r(0) * 84, sp: 6 + r(1) * 10, w: 160 + r(2) * 360, ph: r(3) * 4000 }));
const NewsBg: React.FC<{ f: number }> = ({ f }) => {
  const { W, H } = useLayout();
  const R = Math.min(W, H) * 0.44, cx = W * 0.8, cy = H * 0.52;
  const rot = f * 0.012;
  const sweep = ((f % 300) / 300) * 180 - 40;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 110% 90% at 70% 35%, ${C.bg} 0%, ${C.bg2} 60%, ${C.bg3} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle ${R * 1.1}px at ${cx}px ${cy}px, rgba(79,179,255,0.10), transparent 70%)` }} />
      <svg style={FULL_SVG} viewBox={`0 0 ${W} ${H}`}>
        <g fill="none" stroke={`rgba(${C.lineRgb},0.13)`} strokeWidth={1.6}>
          <circle cx={cx} cy={cy} r={R} />
          {Array.from({ length: 6 }, (_, k) => <ellipse key={k} cx={cx} cy={cy} rx={Math.abs(Math.cos(rot + (k * Math.PI) / 6)) * R} ry={R} />)}
          {[-0.66, -0.33, 0, 0.33, 0.66].map((t) => <ellipse key={t} cx={cx} cy={cy + t * R} rx={Math.sqrt(1 - t * t) * R} ry={Math.sqrt(1 - t * t) * R * 0.14} />)}
        </g>
      </svg>
      {NEWS_STREAKS.map((s, i) => (
        <div key={i} style={{ position: "absolute", top: `${s.y}%`, height: 2, width: s.w, left: wrap(s.ph + f * s.sp, W + s.w * 2) - s.w * 2,
          background: `linear-gradient(90deg, transparent, rgba(${C.lineRgb},0.22), transparent)` }} />
      ))}
      <div style={{ position: "absolute", top: 0, bottom: 0, width: 300, left: `${sweep}%`, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.035), transparent)", transform: "skewX(-18deg)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 8, background: C.amber,
        backgroundImage: "repeating-linear-gradient(-45deg, rgba(255,255,255,0.18) 0 10px, transparent 10px 20px)", backgroundPosition: `${f * 1.5}px 0` }} />
      <Vignette a={0.55} />
    </AbsoluteFill>
  );
};

// Market terminal: near-black green, chart grid, scrolling candlesticks + moving average, soft money glow
const CANDLES = (() => {
  const out: { o: number; c: number; hi: number; lo: number; ma: number }[] = [];
  let p = 0.5, ma = 0.5;
  for (let i = 0; i < 480; i++) {
    const drift = (0.5 - p) * 0.05 + Math.sin(i / 23) * 0.012;
    const c = Math.min(0.95, Math.max(0.05, p + drift + (hash(303, i) - 0.5) * 0.09));
    out.push({ o: p, c, hi: Math.max(p, c) + hash(303, i, 1) * 0.04, lo: Math.min(p, c) - hash(303, i, 2) * 0.04, ma: (ma = ma * 0.85 + c * 0.15) });
    p = c;
  }
  return out;
})();
const MarketBg: React.FC<{ f: number }> = ({ f }) => {
  const { W, H } = useLayout();
  const step = 30, cw = 16, scroll = f * 0.9;
  const first = Math.floor(scroll / step), n = Math.ceil(W / step) + 2;
  const top = H * 0.3, hgt = H * 0.62;
  const Y = (v: number) => top + (1 - v) * hgt;
  const vis = Array.from({ length: n }, (_, k) => ({ x: (first + k) * step - scroll, d: CANDLES[(first + k) % CANDLES.length] }));
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 120% 100% at 30% 20%, ${C.bg} 0%, ${C.bg2} 60%, ${C.bg3} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: `linear-gradient(rgba(${C.lineRgb},0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(${C.lineRgb},0.05) 1px, transparent 1px)`, backgroundSize: "120px 90px" }} />
      <svg style={{ ...FULL_SVG, opacity: 0.2 }} viewBox={`0 0 ${W} ${H}`}>
        {vis.map(({ x, d }, k) => {
          const up = d.c >= d.o, col = up ? C.amber : C.coral;
          return (
            <g key={k}>
              <line x1={x + cw / 2} x2={x + cw / 2} y1={Y(d.hi)} y2={Y(d.lo)} stroke={col} strokeWidth={2} />
              <rect x={x} width={cw} y={Y(Math.max(d.o, d.c))} height={Math.max(2, Math.abs(Y(d.o) - Y(d.c)))} fill={col} />
            </g>
          );
        })}
        <polyline fill="none" stroke={C.amber2} strokeWidth={3} points={vis.map(({ x, d }) => `${x + cw / 2},${Y(d.ma)}`).join(" ")} />
      </svg>
      <AbsoluteFill style={{ background: `radial-gradient(circle 620px at 82% 18%, rgba(${C.amberRgb},0.10), transparent 70%)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(90deg, ${C.bg3} 0%, transparent 18%, transparent 82%, ${C.bg3} 100%)`, opacity: 0.6 }} />
      <Vignette a={0.55} />
    </AbsoluteFill>
  );
};

// Cyber terminal: black-green, falling glyph rain (grid-locked, seeded), darker centre for legibility, scanlines
const GLYPHS = "01<>/\\{}[]$#*+=;:ABCDEF0123456789";
const HackerBg: React.FC<{ f: number }> = ({ f }) => {
  const { W, H } = useLayout();
  const cell = 34, colW = 42;
  const cols = Math.ceil(W / colW);
  const out: React.ReactNode[] = [];
  for (let c = 0; c < cols; c++) {
    const sp = 2.2 + hash(404, c) * 4.5, len = 8 + Math.floor(hash(404, c, 1) * 14), span = H + len * cell;
    const head = Math.floor(wrap(hash(404, c, 2) * span + f * sp, span) / cell);
    for (let i = 0; i < len; i++) {
      const row = head - i, y = row * cell;
      if (y < -cell || y > H + cell) continue;
      const g = GLYPHS[Math.floor(hash(c, row, Math.floor(f / 18 + hash(c, row) * 9)) * GLYPHS.length)];
      out.push(<text key={`${c}_${i}`} x={c * colW + 8} y={y} fill={i === 0 ? C.text : C.amber} opacity={i === 0 ? 0.9 : (1 - i / len) * 0.75}>{g}</text>);
    }
  }
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 120% 100% at 50% 40%, ${C.bg} 0%, ${C.bg2} 60%, ${C.bg3} 100%)`, overflow: "hidden" }}>
      <svg style={{ ...FULL_SVG, opacity: 0.17, fontFamily: mono, fontSize: 26 }} viewBox={`0 0 ${W} ${H}`}>{out}</svg>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 55% 50% at 45% 55%, rgba(0,3,1,0.65), transparent 80%)` }} />
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 1px, transparent 2px, transparent 4px)" }} />
      <Vignette a={0.75} />
    </AbsoluteFill>
  );
};

// Retro sunset: purple dusk, striped sun on the horizon, mountain silhouettes, horizontal floor lines, VHS tracking band
const RetroBg: React.FC<{ f: number }> = ({ f }) => {
  const { W, H } = useLayout();
  const hz = H * 0.64, R = Math.min(W, H) * 0.3, cx = W * 0.5;
  const stripes = Array.from({ length: 7 }, (_, k) => {
    const t = wrap(k / 7 + f / 240, 1);
    return { y: hz - R * 0.5 + t * R * 0.5, h: 3 + t * 14 };
  });
  const floor = Array.from({ length: 12 }, (_, k) => { const t = wrap(k / 12 + f / 150, 1); return hz + (H - hz) * t * t; });
  const band = wrap(f, 270);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.bg3} 0%, ${C.bg} 38%, #6c1f6f 56%, #c2386e ${(hz / H) * 100}%, ${C.bg2} ${(hz / H) * 100}%, ${C.bg3} 100%)`, overflow: "hidden" }}>
      <svg style={FULL_SVG} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <linearGradient id="rsun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd56b" /><stop offset="0.55" stopColor="#ff7a4d" /><stop offset="1" stopColor="#ff3d7f" /></linearGradient>
          <mask id="rcut"><rect x={0} y={0} width={W} height={H} fill="white" />{stripes.map((s, k) => <rect key={k} x={0} y={s.y} width={W} height={s.h} fill="black" />)}</mask>
          <clipPath id="rclip"><rect x={0} y={0} width={W} height={hz} /></clipPath>
        </defs>
        <g clipPath="url(#rclip)" opacity={0.62}><circle cx={cx} cy={hz} r={R} fill="url(#rsun)" mask="url(#rcut)" /></g>
        <path d={`M0 ${hz} L${W * 0.1} ${hz - H * 0.09} L${W * 0.2} ${hz - H * 0.03} L${W * 0.32} ${hz - H * 0.14} L${W * 0.42} ${hz} Z`} fill="#24093f" opacity={0.9} />
        <path d={`M${W * 0.6} ${hz} L${W * 0.7} ${hz - H * 0.12} L${W * 0.8} ${hz - H * 0.05} L${W * 0.9} ${hz - H * 0.1} L${W} ${hz - H * 0.02} L${W} ${hz} Z`} fill="#24093f" opacity={0.9} />
        <line x1={0} x2={W} y1={hz} y2={hz} stroke="#ff5ca8" strokeWidth={3} opacity={0.8} />
        {floor.map((y, k) => <line key={k} x1={0} x2={W} y1={y} y2={y} stroke="#ff5ca8" strokeWidth={1 + ((y - hz) / (H - hz)) * 3} opacity={0.18 + ((y - hz) / (H - hz)) * 0.3} />)}
      </svg>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 62% 55% at 45% 48%, rgba(14,2,29,0.5), transparent 78%)` }} />
      {band < 110 && <div style={{ position: "absolute", left: 0, right: 0, height: 46, top: (band / 110) * H - 23, background: "linear-gradient(180deg, transparent, rgba(255,255,255,0.05), rgba(255,255,255,0.1), rgba(255,255,255,0.05), transparent)" }} />}
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.16) 0px, rgba(0,0,0,0.16) 1px, transparent 2px, transparent 4px)" }} />
      <Vignette a={0.55} />
    </AbsoluteFill>
  );
};

// Comic: cream page with a black panel border, slow sunburst, halftone dot corners, pulsing "POW" bursts (no text)
const burst = (n: number, r1: number, r2: number) =>
  Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? r2 : r1; return `${Math.cos(a) * r},${Math.sin(a) * r}`; }).join(" ");
const BURST = burst(12, 1, 0.62);
const ComicBg: React.FC<{ f: number }> = ({ f }) => {
  const { W, H } = useLayout();
  const s = 1 + Math.sin(f / 9) * 0.04;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 110% 100% at 50% 45%, ${C.bg} 0%, ${C.bg2} 70%, ${C.bg3} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `repeating-conic-gradient(from ${f * 0.15}deg at 88% 12%, rgba(255,255,255,0.55) 0deg 7deg, transparent 7deg 14deg)`, opacity: 0.55 }} />
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(29,143,225,0.32) 32%, transparent 34%)", backgroundSize: "22px 22px",
        maskImage: "radial-gradient(circle at 0% 100%, black 0%, transparent 42%)", WebkitMaskImage: "radial-gradient(circle at 0% 100%, black 0%, transparent 42%)" }} />
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(226,48,63,0.28) 30%, transparent 32%)", backgroundSize: "16px 16px",
        maskImage: "radial-gradient(circle at 100% 0%, black 0%, transparent 34%)", WebkitMaskImage: "radial-gradient(circle at 100% 0%, black 0%, transparent 34%)" }} />
      <svg style={FULL_SVG} viewBox={`0 0 ${W} ${H}`}>
        <g transform={`translate(${W - 40},${40}) scale(${150 * s}) rotate(${f * 0.1})`}><polygon points={BURST} fill="#ffd23f" stroke="#121212" strokeWidth={0.04} /></g>
        <g transform={`translate(${-24},${H * 0.6}) scale(${95 * (2 - s)}) rotate(${-f * 0.12})`}><polygon points={BURST} fill={C.amber} stroke="#121212" strokeWidth={0.05} opacity={0.9} /></g>
      </svg>
      <AbsoluteFill style={{ boxShadow: "inset 0 0 0 10px #ffffff, inset 0 0 0 16px #121212" }} />
    </AbsoluteFill>
  );
};

// Swiss minimal: flat off-white, 12-column hairline grid, one red circle in the corner, rotating black arc, black rule
const SwissBg: React.FC<{ f: number }> = ({ f }) => {
  const { W, H } = useLayout();
  const col = W / 12;
  const R = Math.min(W, H) * 0.26;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.bg} 0%, ${C.bg2} 70%, ${C.bg3} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: `repeating-linear-gradient(90deg, rgba(${C.lineRgb},0.05) 0px, rgba(${C.lineRgb},0.05) 1px, transparent 1px, transparent ${col}px)` }} />
      <svg style={FULL_SVG} viewBox={`0 0 ${W} ${H}`}>
        <circle cx={W + R * 0.15} cy={-R * 0.15} r={R * (1 + Math.sin(f / 60) * 0.015)} fill={C.amber} />
        <g transform={`rotate(${f * 0.25} ${W + R * 0.15} ${-R * 0.15})`}>
          <path d={`M${W + R * 0.15 + R * 1.22} ${-R * 0.15} A${R * 1.22} ${R * 1.22} 0 0 1 ${W + R * 0.15} ${-R * 0.15 + R * 1.22}`} fill="none" stroke="#111111" strokeWidth={10} />
        </g>
        <rect x={0} y={H - 14} width={W * (0.2 + 0.05 * Math.sin(f / 90))} height={14} fill="#111111" />
        {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={col * 0.5 + (i % 4) * 22} cy={H * 0.5 + Math.floor(i / 4) * 22} r={3} fill="#111111" opacity={0.18} />)}
      </svg>
    </AbsoluteFill>
  );
};

// Black & gold: deep black, double gold frame, art-deco corner fans, slow gold shimmer, drifting gold dust
const GOLD_DUST = seeded(40, 505, (r) => ({ x: r(0), y: r(1), r: 1 + r(2) * 2.2, sp: 0.15 + r(3) * 0.35, ph: r(4) * 6.28 }));
const LuxeBg: React.FC<{ f: number }> = ({ f }) => {
  const { W, H } = useLayout();
  const sweep = ((f % 360) / 360) * 220 - 60;
  const fan = (x: number, y: number, rot: number) => (
    <g transform={`translate(${x},${y}) rotate(${rot})`} fill="none" stroke={`rgba(${C.lineRgb},0.32)`} strokeWidth={1.5}>
      {[60, 90, 120].map((r) => <path key={r} d={`M${r} 0 A${r} ${r} 0 0 1 0 ${r}`} />)}
      {Array.from({ length: 7 }, (_, i) => { const a = (i / 6) * (Math.PI / 2); return <line key={i} x1={0} y1={0} x2={Math.cos(a) * 120} y2={Math.sin(a) * 120} />; })}
    </g>
  );
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 100% 90% at 50% 40%, ${C.bg} 0%, ${C.bg2} 60%, ${C.bg3} 100%)`, overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 0, bottom: 0, width: 360, left: `${sweep}%`, background: `linear-gradient(90deg, transparent, rgba(${C.amberRgb},0.06), transparent)`, transform: "skewX(-25deg)" }} />
      <svg style={FULL_SVG} viewBox={`0 0 ${W} ${H}`}>
        {GOLD_DUST.map((p, i) => (
          <circle key={i} cx={p.x * W + Math.sin(f / 60 + p.ph) * 12} cy={wrap(p.y * H - f * p.sp, H)} r={p.r} fill={C.amber2} opacity={0.18 + 0.22 * (0.5 + 0.5 * Math.sin(f / 20 + p.ph))} />
        ))}
        <rect x={22} y={22} width={W - 44} height={H - 44} fill="none" stroke={`rgba(${C.lineRgb},0.45)`} strokeWidth={1.5} />
        <rect x={32} y={32} width={W - 64} height={H - 64} fill="none" stroke={`rgba(${C.lineRgb},0.2)`} strokeWidth={1} />
        {fan(32, 32, 0)}{fan(W - 32, 32, 90)}{fan(W - 32, H - 32, 180)}{fan(32, H - 32, 270)}
      </svg>
      <Vignette a={0.6} />
    </AbsoluteFill>
  );
};

// Nature calm: pale sage, warm sun glow, swaying leaf clusters in two corners, drifting pollen, paper texture
const LEAF = "M0 0 C 18 -22, 58 -26, 90 0 C 58 26, 18 22, 0 0 Z";
const LEAVES = seeded(14, 606, (r, i) => ({ corner: i % 2, a: -70 + r(0) * 110, s: 0.9 + r(1) * 1.3, d: 10 + r(2) * 120, g: Math.floor(r(3) * 3), ph: r(4) * 6.28 }));
const POLLEN = seeded(18, 607, (r) => ({ x: r(0), y: r(1), r: 2 + r(2) * 3, sp: 0.2 + r(3) * 0.4, ph: r(4) * 6.28 }));
const EarthyBg: React.FC<{ f: number }> = ({ f }) => {
  const { W, H } = useLayout();
  const greens = ["#5f8f4e", "#7aa865", "#3f6e3a"];
  return (
    <AbsoluteFill style={{ background: `linear-gradient(165deg, ${C.bg} 0%, ${C.bg2} 60%, ${C.bg3} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle 700px at 88% 8%, rgba(255,214,140,0.45), transparent 70%)` }} />
      <AbsoluteFill style={{ backgroundImage: DUST_DARK, backgroundSize: "300px 300px", opacity: 0.12 }} />
      <svg style={FULL_SVG} viewBox={`0 0 ${W} ${H}`}>
        {POLLEN.map((p, i) => <circle key={i} cx={wrap(p.x * W + f * p.sp, W)} cy={p.y * H + Math.sin(f / 50 + p.ph) * 20} r={p.r} fill="#c9a24a" opacity={0.3} />)}
        {LEAVES.map((l, i) => {
          const [ox, oy, base] = l.corner ? [W + 10, -10, 135] : [-10, H + 10, -45];
          const sway = Math.sin(f / 40 + l.ph) * 4;
          return (
            <g key={i} transform={`translate(${ox},${oy}) rotate(${base + l.a * 0.5 + sway}) translate(${l.d},0) scale(${l.s})`}>
              <path d={LEAF} fill={greens[l.g]} opacity={0.42} /><path d="M0 0 L88 0" stroke="rgba(255,255,255,0.35)" strokeWidth={1.2} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// Case file (mystery): cold dark, drifting fog banks, wandering flashlight, rare light flicker, red string between pins, grain
const FOG = seeded(5, 707, (r) => ({ y: 15 + r(0) * 75, w: 900 + r(1) * 700, h: 220 + r(2) * 220, sp: 0.25 + r(3) * 0.45, ph: r(4) * 3000 }));
const PINS = [[0.06, 0.74], [0.16, 0.9], [0.24, 0.78], [0.1, 0.96]];
const MysteryBg: React.FC<{ f: number }> = ({ f }) => {
  const { W, H } = useLayout();
  const a = f / 30;
  const fl = hash(808, Math.floor(f / 3)) < 0.035 ? 0.22 : 0;
  const seed = Math.floor(f / 2) % 8;
  const grain = noiseUrl(seed, 0.9, "1 1 1", 0.5);
  const pin = (p: number[]) => [p[0] * W, p[1] * H];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 110% 90% at 50% 35%, ${C.bg} 0%, ${C.bg2} 60%, ${C.bg3} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle 520px at ${50 + Math.sin(a / 4) * 28}% ${40 + Math.cos(a / 5.5) * 18}%, rgba(255,240,210,0.07), transparent 70%)` }} />
      {FOG.map((g, i) => (
        <div key={i} style={{ position: "absolute", top: `${g.y}%`, left: wrap(g.ph + f * g.sp, W + g.w) - g.w, width: g.w, height: g.h, marginTop: -g.h / 2,
          background: "radial-gradient(ellipse at 50% 50%, rgba(190,210,215,0.07), transparent 70%)" }} />
      ))}
      <svg style={FULL_SVG} viewBox={`0 0 ${W} ${H}`}>
        <polyline points={[...PINS, PINS[0]].map((p) => pin(p).join(",")).join(" ")} fill="none" stroke="#c0392b" strokeWidth={2} opacity={0.35} />
        {PINS.map((p, i) => <circle key={i} cx={pin(p)[0]} cy={pin(p)[1]} r={6} fill="#d92f2f" opacity={0.6} />)}
      </svg>
      <AbsoluteFill style={{ backgroundImage: grain, backgroundSize: "300px 300px", opacity: 0.06, mixBlendMode: "screen" }} />
      {fl > 0 && <AbsoluteFill style={{ background: `rgba(0,0,0,${fl})` }} />}
      <Vignette a={0.8} />
    </AbsoluteFill>
  );
};

// Desi festive: deep maroon, slowly turning rangoli mandala, marigold garland (toran) on top, flickering diya glows
const DesiBg: React.FC<{ f: number }> = ({ f }) => {
  const { W, H } = useLayout();
  const R = Math.min(W, H) * 0.5, cx = W * 0.5, cy = H * 0.52;
  const hooks = Math.max(4, Math.round(W / 320));
  const seg = W / hooks;
  const beads: React.ReactNode[] = [];
  for (let s = 0; s < hooks; s++) {
    for (let k = 0; k <= 12; k++) {
      const t = k / 12, x = s * seg + t * seg, y = 6 + Math.sin(t * Math.PI) * (24 + Math.sin(f / 30 + s) * 2);
      beads.push(<circle key={`${s}_${k}`} cx={x} cy={y} r={9} fill={k % 2 ? "#ffb300" : "#ff7a00"} stroke="rgba(120,40,0,0.35)" strokeWidth={1} />);
    }
    const lx = s * seg;
    beads.push(<path key={`l${s}`} d={`M${lx} 4 q -10 18 0 34 q 10 -16 0 -34`} fill="#2f8f3a" transform={`rotate(${Math.sin(f / 25 + s) * 6} ${lx} 4)`} />);
  }
  const flick = (k: number) => 0.75 + 0.25 * hash(909, Math.floor(f / 2), k);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 110% 90% at 50% 45%, ${C.bg} 0%, ${C.bg2} 60%, ${C.bg3} 100%)`, overflow: "hidden" }}>
      <svg style={{ ...FULL_SVG, opacity: 0.13 }} viewBox={`0 0 ${W} ${H}`}>
        <g transform={`translate(${cx},${cy}) rotate(${f * 0.04})`} fill="none" stroke={C.amber} strokeWidth={2.2}>
          <circle r={R * 0.16} /><circle r={R * 0.36} /><circle r={R * 0.98} strokeDasharray="3 10" />
          {Array.from({ length: 8 }, (_, i) => <path key={`a${i}`} d={`M0 ${-R * 0.18} C ${R * 0.14} ${-R * 0.4}, ${R * 0.06} ${-R * 0.62}, 0 ${-R * 0.7} C ${-R * 0.06} ${-R * 0.62}, ${-R * 0.14} ${-R * 0.4}, 0 ${-R * 0.18}`} transform={`rotate(${i * 45})`} />)}
          {Array.from({ length: 16 }, (_, i) => <path key={`b${i}`} d={`M0 ${-R * 0.38} C ${R * 0.07} ${-R * 0.52}, ${R * 0.03} ${-R * 0.62}, 0 ${-R * 0.66} C ${-R * 0.03} ${-R * 0.62}, ${-R * 0.07} ${-R * 0.52}, 0 ${-R * 0.38}`} transform={`rotate(${i * 22.5 + 11.25})`} />)}
          {Array.from({ length: 32 }, (_, i) => <circle key={`c${i}`} r={6} cx={Math.cos((i / 32) * Math.PI * 2) * R * 0.82} cy={Math.sin((i / 32) * Math.PI * 2) * R * 0.82} fill={C.amber} />)}
        </g>
      </svg>
      <AbsoluteFill style={{ background: `radial-gradient(circle 340px at 4% 100%, rgba(255,150,0,${0.22 * flick(1)}), transparent 70%), radial-gradient(circle 340px at 96% 100%, rgba(255,150,0,${0.22 * flick(2)}), transparent 70%)` }} />
      <svg style={FULL_SVG} viewBox={`0 0 ${W} ${H}`}>{beads}</svg>
      <Vignette a={0.5} />
    </AbsoluteFill>
  );
};

// Epic legend: indigo dusk, slowly turning golden god-rays from the top, rising embers, dark cloud banks at the bottom
const EMBERS = seeded(44, 1010, (r) => ({ x: r(0), sp: 0.6 + r(1) * 1.4, r: 1.5 + r(2) * 2.5, ph: r(3) * 2000, sw: r(4) * 6.28 }));
const EpicBg: React.FC<{ f: number }> = ({ f }) => {
  const { W, H } = useLayout();
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.bg} 0%, ${C.bg2} 60%, ${C.bg3} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 45% at 50% 0%, rgba(${C.amberRgb},0.22), transparent 75%)` }} />
      <AbsoluteFill style={{ background: `repeating-conic-gradient(from ${f * 0.05}deg at 50% -8%, rgba(${C.amberRgb},0.07) 0deg 4deg, transparent 4deg 13deg)`,
        maskImage: "radial-gradient(ellipse 80% 85% at 50% 0%, black 10%, transparent 75%)", WebkitMaskImage: "radial-gradient(ellipse 80% 85% at 50% 0%, black 10%, transparent 75%)" }} />
      <svg style={FULL_SVG} viewBox={`0 0 ${W} ${H}`}>
        {EMBERS.map((e, i) => {
          const y = H - wrap(e.ph + f * e.sp, H + 40);
          return <circle key={i} cx={e.x * W + Math.sin(f / 35 + e.sw) * 18} cy={y} r={e.r} fill={i % 3 ? C.amber : C.amber2} opacity={0.15 + 0.5 * (y / H)} />;
        })}
        {[0, 1, 2].map((k) => {
          const x = wrap(k * W * 0.45 + f * (0.3 + k * 0.15), W * 1.6) - W * 0.3;
          return <ellipse key={k} cx={x} cy={H * (0.98 - k * 0.03)} rx={W * 0.4} ry={H * 0.1} fill={C.bg3} opacity={0.55} />;
        })}
      </svg>
      <Vignette a={0.55} />
    </AbsoluteFill>
  );
};

// Soft glass: pastel mesh of drifting colour blobs + a few frosted glass shapes floating near the edges (no blur filters)
const GLASS = [
  { x: 0.9, y: 0.22, w: 300, h: 300, r: 150, k: 0 }, { x: 0.06, y: 0.84, w: 360, h: 220, r: 48, k: 1 },
  { x: 0.93, y: 0.86, w: 200, h: 200, r: 44, k: 2 }, { x: 0.12, y: 0.08, w: 180, h: 120, r: 36, k: 3 },
];
const GlassBg: React.FC<{ f: number }> = ({ f }) => {
  const a = f / 30;
  const blob = (c: string, x: number, y: number, r: number) => `radial-gradient(circle ${r}px at ${x}% ${y}%, ${c}, transparent 70%)`;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(135deg, ${C.bg} 0%, ${C.bg2} 50%, ${C.bg3} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: [
        blob("rgba(150,140,255,0.45)", 18 + Math.sin(a / 7) * 8, 25 + Math.cos(a / 9) * 8, 700),
        blob("rgba(255,170,140,0.40)", 82 + Math.cos(a / 8) * 7, 72 + Math.sin(a / 6) * 8, 650),
        blob("rgba(130,205,255,0.40)", 70 + Math.sin(a / 10) * 10, 18 + Math.cos(a / 7) * 6, 560),
        blob("rgba(255,160,215,0.32)", 25 + Math.cos(a / 9) * 9, 80 + Math.sin(a / 11) * 6, 600),
      ].join(", ") }} />
      {GLASS.map((g) => (
        <div key={g.k} style={{ position: "absolute", left: `${g.x * 100}%`, top: `${g.y * 100}%`, width: g.w, height: g.h, marginLeft: -g.w / 2, marginTop: -g.h / 2, borderRadius: g.r,
          background: "linear-gradient(135deg, rgba(255,255,255,0.55), rgba(255,255,255,0.12))", border: "1.5px solid rgba(255,255,255,0.75)",
          boxShadow: "0 20px 50px rgba(80,70,160,0.10)", transform: `translate(${Math.sin(a / 4 + g.k) * 14}px, ${Math.cos(a / 5 + g.k) * 14}px) rotate(${Math.sin(a / 6 + g.k) * 6}deg)` }} />
      ))}
    </AbsoluteFill>
  );
};

// Deep space: three parallax star layers with twinkle, drifting nebula clouds, a ringed planet, a periodic shooting star
const STARS = seeded(190, 1111, (r, i) => ({ x: r(0), y: r(1), l: i < 120 ? 0 : i < 170 ? 1 : 2, ph: r(2) * 6.28, tw: 0.5 + r(3) }));
const SpaceBg: React.FC<{ f: number }> = ({ f }) => {
  const { W, H } = useLayout();
  const a = f / 30;
  const sp = [0.05, 0.12, 0.25], rad = [1, 1.7, 2.6];
  const shoot = wrap(f, 210), st = shoot / 24;
  const pR = Math.min(W, H) * 0.3;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 120% 100% at 40% 40%, ${C.bg} 0%, ${C.bg2} 55%, ${C.bg3} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: [
        `radial-gradient(ellipse 600px 380px at ${25 + Math.sin(a / 20) * 4}% ${30 + Math.cos(a / 25) * 4}%, rgba(178,107,255,0.20), transparent 70%)`,
        `radial-gradient(ellipse 520px 340px at ${62 + Math.cos(a / 22) * 4}% ${22 + Math.sin(a / 18) * 3}%, rgba(255,90,170,0.10), transparent 70%)`,
        `radial-gradient(ellipse 560px 360px at ${40 + Math.sin(a / 24) * 5}% ${80 + Math.cos(a / 20) * 3}%, rgba(94,231,255,0.10), transparent 70%)`,
      ].join(", ") }} />
      <svg style={FULL_SVG} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <radialGradient id="planet" cx="0.3" cy="0.3" r="0.8"><stop offset="0" stopColor="#7b6cff" /><stop offset="0.6" stopColor="#2b1f6b" /><stop offset="1" stopColor="#0a0820" /></radialGradient>
        </defs>
        {STARS.map((s, i) => {
          const x = wrap(s.x * W - f * sp[s.l], W), tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(f / (12 * s.tw) + s.ph));
          return <circle key={i} cx={x} cy={s.y * H} r={rad[s.l]} fill={s.l === 2 ? "#ffffff" : "#c9d2ff"} opacity={tw * (0.45 + s.l * 0.25)} />;
        })}
        <g opacity={0.85}>
          <circle cx={W * 0.92} cy={H * 1.0} r={pR} fill="url(#planet)" />
          <ellipse cx={W * 0.92} cy={H * 1.0} rx={pR * 1.7} ry={pR * 0.32} fill="none" stroke={`rgba(${C.amberRgb},0.35)`} strokeWidth={6} transform={`rotate(-14 ${W * 0.92} ${H})`} />
        </g>
        {st < 1 && <line x1={W * (0.15 + st * 0.35)} y1={H * (0.08 + st * 0.18)} x2={W * (0.15 + st * 0.35) - 140} y2={H * (0.08 + st * 0.18) - 70} stroke="rgba(255,255,255,0.7)" strokeWidth={2.5} strokeLinecap="round" opacity={1 - st} />}
      </svg>
      <Vignette a={0.5} />
    </AbsoluteFill>
  );
};

// Sports arena: charcoal, fast diagonal speed stripes, slanted accent bars on both edges, floodlight glare, pitch markings
const SportsBg: React.FC<{ f: number }> = ({ f }) => {
  const { W, H } = useLayout();
  const bars = (x: number, flip: number) => [C.amber, "#ffffff", C.amber2].map((c, k) => (
    <div key={`${x}_${k}`} style={{ position: "absolute", top: -200, bottom: -200, left: x + flip * k * 22, width: 12, background: c, opacity: k === 1 ? 0.25 : 0.85,
      transform: `skewX(-14deg) translateY(${((f * 4 + k * 60) % 400) - 200}px)` }} />
  ));
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 120% 100% at 50% 30%, ${C.bg} 0%, ${C.bg2} 60%, ${C.bg3} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(-60deg, rgba(255,255,255,0.028) 0px, rgba(255,255,255,0.028) 70px, transparent 70px, transparent 140px)", backgroundPosition: `${(f * 5) % 162}px 0px` }} />
      <AbsoluteFill style={{ background: "radial-gradient(circle 420px at 8% -4%, rgba(255,255,255,0.14), transparent 70%), radial-gradient(circle 420px at 92% -4%, rgba(255,255,255,0.14), transparent 70%)" }} />
      <svg style={FULL_SVG} viewBox={`0 0 ${W} ${H}`}>
        <g fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={4}>
          <circle cx={W / 2} cy={H / 2} r={Math.min(W, H) * 0.28} /><line x1={W / 2} x2={W / 2} y1={0} y2={H} />
        </g>
      </svg>
      {bars(14, 1)}{bars(W - 26, -1)}
      <Vignette a={0.55} />
    </AbsoluteFill>
  );
};

// Crayon kids: cream paper, crayon scribble border, a doodle sun, bouncing stars/hearts/balloons near the edges
const KID_SHAPES = seeded(12, 1212, (r, i) => {
  const side = i % 4; const t = r(0);
  const [x, y] = side === 0 ? [0.03 + t * 0.94, 0.05] : side === 1 ? [0.97, 0.1 + t * 0.8] : side === 2 ? [0.03 + t * 0.94, 0.95] : [0.03, 0.1 + t * 0.8];
  return { x, y, kind: Math.floor(r(1) * 3), c: Math.floor(r(2) * 5), s: 0.7 + r(3) * 0.6, ph: r(4) * 6.28 };
});
const STAR5 = "0,-1 0.24,-0.32 0.95,-0.31 0.38,0.12 0.59,0.81 0,0.4 -0.59,0.81 -0.38,0.12 -0.95,-0.31 -0.24,-0.32";
const KidsBg: React.FC<{ f: number }> = ({ f }) => {
  const { W, H } = useLayout();
  const cols = ["#ff595e", "#ffca3a", "#8ac926", "#1982c4", "#6a4c93"];
  const b = Math.floor(f / 6);
  const wob = (k: number) => (hash(b, k, 5) - 0.5) * 2;
  const edge = (y: number, c: string, k: number) => {
    const pts = Array.from({ length: 40 }, (_, i) => `${(i / 39) * W},${y + Math.sin(i * 1.7 + k) * 5 + wob(i + k * 50)}`).join(" ");
    return <polyline key={k} points={pts} fill="none" stroke={c} strokeWidth={7} strokeLinecap="round" opacity={0.35} />;
  };
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.bg} 0%, ${C.bg2} 70%, ${C.bg3} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: DUST_DARK, backgroundSize: "300px 300px", opacity: 0.1 }} />
      <svg style={FULL_SVG} viewBox={`0 0 ${W} ${H}`}>
        {edge(10, cols[0], 0)}{edge(22, cols[1], 1)}{edge(H - 10, cols[3], 2)}{edge(H - 22, cols[2], 3)}
        <g transform={`translate(${W - 110},${110}) rotate(${f * 0.6})`} opacity={0.5}>
          <circle r={44} fill="#ffca3a" />
          {Array.from({ length: 10 }, (_, i) => <line key={i} x1={58} x2={82} y1={0} y2={0} stroke="#ff9f1c" strokeWidth={7} strokeLinecap="round" transform={`rotate(${i * 36})`} />)}
        </g>
        {KID_SHAPES.map((s, i) => {
          const bob = Math.abs(Math.sin(f / 14 + s.ph)) * -16, sc = 26 * s.s, c = cols[s.c];
          return (
            <g key={i} transform={`translate(${s.x * W},${s.y * H + bob}) rotate(${Math.sin(f / 20 + s.ph) * 10}) scale(${sc})`} opacity={0.55}>
              {s.kind === 0 && <polygon points={STAR5} fill={c} />}
              {s.kind === 1 && <path d="M0 0.9 C -1.2 0, -0.9 -1, 0 -0.35 C 0.9 -1, 1.2 0, 0 0.9 Z" fill={c} />}
              {s.kind === 2 && <><ellipse rx={0.7} ry={0.85} fill={c} /><path d="M0 0.85 q 0.2 0.5 -0.1 1.1" stroke={c} strokeWidth={0.08} fill="none" /></>}
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// Science lab: clean ice-blue, hexagon grid, a slowly drifting molecule network (nodes + bonds)
const NODES = seeded(16, 1313, (r) => ({ x: r(0), y: r(1), ax: 10 + r(2) * 25, ph: r(3) * 6.28, big: r(4) > 0.7 }));
const BONDS = NODES.flatMap((n, i) => NODES.map((m, j) => ({ i, j, d: Math.hypot(n.x - m.x, (n.y - m.y) * 0.56) })).filter((e) => e.j > i && e.d < 0.22));
const HEX = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='84' height='146'><path d='M42 2 L82 25 L82 71 L42 94 L2 71 L2 25 Z M42 94 L42 146' fill='none' stroke='rgb(15,60,90)' stroke-opacity='0.06' stroke-width='1.5'/></svg>")`;
const LabBg: React.FC<{ f: number }> = ({ f }) => {
  const { W, H } = useLayout();
  const pos = NODES.map((n) => [n.x * W + Math.sin(f / 70 + n.ph) * n.ax, n.y * H + Math.cos(f / 80 + n.ph) * n.ax]);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(160deg, ${C.bg} 0%, ${C.bg2} 60%, ${C.bg3} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: HEX, backgroundSize: "84px 146px", backgroundPosition: `0px ${(f * 0.15) % 146}px` }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle 600px at 85% 15%, rgba(${C.amberRgb},0.08), transparent 70%), radial-gradient(circle 500px at 10% 90%, rgba(37,99,235,0.06), transparent 70%)` }} />
      <svg style={{ ...FULL_SVG, opacity: 0.5 }} viewBox={`0 0 ${W} ${H}`}>
        {BONDS.map((e, k) => <line key={k} x1={pos[e.i][0]} y1={pos[e.i][1]} x2={pos[e.j][0]} y2={pos[e.j][1]} stroke={`rgba(${C.amberRgb},${0.18 + 0.1 * Math.sin(f / 25 + k)})`} strokeWidth={2.5} />)}
        {NODES.map((n, i) => <circle key={i} cx={pos[i][0]} cy={pos[i][1]} r={n.big ? 13 : 7} fill="#ffffff" stroke={i % 3 ? C.amber : C.amber2} strokeWidth={3} />)}
      </svg>
    </AbsoluteFill>
  );
};

// Cartoon sky: flat blue sky, sun with turning rays, drifting puffy clouds, two rolling green hills with flowers
const CLOUDS = seeded(5, 1414, (r) => ({ y: 0.06 + r(0) * 0.3, s: 0.7 + r(1) * 0.8, sp: 0.25 + r(2) * 0.5, ph: r(3) }));
const FLOWERS = seeded(14, 1415, (r) => ({ x: r(0), dy: r(1), c: Math.floor(r(2) * 3) }));
const CartoonBg: React.FC<{ f: number }> = ({ f }) => {
  const { W, H } = useLayout();
  const g1 = H * 0.8, g2 = H * 0.87; // back hill / front hill tops (cartoon scenes can stand characters around y = 0.87·H)
  const hill = (y: number, amp: number, ph: number) => {
    const pts = Array.from({ length: 25 }, (_, i) => { const x = (i / 24) * W; return `L${x} ${y + Math.sin((i / 24) * Math.PI * 2 + ph) * amp}`; }).join(" ");
    return `M0 ${H} ${pts} L${W} ${H} Z`;
  };
  const cloud = (x: number, y: number, s: number, k: number) => (
    <g key={k} transform={`translate(${x},${y}) scale(${s})`} fill="#ffffff">
      <ellipse cx={0} cy={18} rx={110} ry={34} /><circle cx={-45} cy={4} r={42} /><circle cx={10} cy={-14} r={56} /><circle cx={62} cy={8} r={38} />
    </g>
  );
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.bg} 0%, ${C.bg2} 55%, ${C.bg3} 80%)`, overflow: "hidden" }}>
      <svg style={FULL_SVG} viewBox={`0 0 ${W} ${H}`}>
        <g transform={`translate(${W * 0.88},${H * 0.14})`}>
          <g transform={`rotate(${f * 0.3})`}>
            {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 -96 L14 -132 L-14 -132 Z" transform={`rotate(${i * 30})`} fill="#ffd84a" opacity={0.7} />)}
          </g>
          <circle r={80} fill="#ffe066" /><circle r={80} fill="none" stroke="#ffcf33" strokeWidth={8} />
        </g>
        <g opacity={0.95}>{CLOUDS.map((c, i) => cloud(wrap(c.ph * (W + 600) + f * c.sp, W + 600) - 300, c.y * H, c.s, i))}</g>
        <path d={hill(g1, H * 0.035, 0.6)} fill="#9fde83" />
        <path d={hill(g2, H * 0.02, 2.4)} fill="#6cc65a" />
        {FLOWERS.map((fl, i) => (
          <g key={i} transform={`translate(${fl.x * W},${g2 + H * 0.03 + fl.dy * H * 0.08})`}>
            <circle r={7} fill={["#ff6b8b", "#ffffff", "#ffd23f"][fl.c]} /><circle r={3} fill="#f28c00" />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

const BGS: Record<string, React.FC<{ f: number }>> = {
  night: NightBg, paper: PaperBg, neon: NeonBg, film: FilmBg, pop: PopBg,
  chalk: ChalkBg, whiteboard: WhiteboardBg, blueprint: BlueprintBg, newsroom: NewsBg, market: MarketBg, hacker: HackerBg, retro: RetroBg,
  comic: ComicBg, swiss: SwissBg, luxe: LuxeBg, earthy: EarthyBg, mystery: MysteryBg, desi: DesiBg, epic: EpicBg, glass: GlassBg,
  space: SpaceBg, sports: SportsBg, kids: KidsBg, lab: LabBg, cartoon: CartoonBg,
};

export const Background: React.FC<{ look?: string }> = ({ look }) => {
  const f = useCurrentFrame();
  const Bg = BGS[look ?? "night"] ?? NightBg;
  return <Bg f={f} />;
};

/* ───────────── Headline: bold grotesque + ONE amber italic serif accent ───────────── */
export const Headline: React.FC<{ pre?: string; acc?: string; post?: string; at?: number; size?: number; align?: "left" | "center"; style?: React.CSSProperties }> = ({
  pre, acc, post, at = 0, size = 64, align = "left", style,
}) => {
  const words: { t: string; a: boolean }[] = [
    ...(pre ? pre.split(" ").map((t) => ({ t, a: false })) : []),
    ...(acc ? [{ t: acc, a: true }] : []),
    ...(post ? post.split(" ").map((t) => ({ t, a: false })) : []),
  ];
  return (
    <div style={{ fontFamily: display, fontWeight: 800, fontSize: size, color: C.text, letterSpacing: -size * 0.025, lineHeight: 1.08, textAlign: align, ...style }}>
      {words.map((w, i) => <Word key={i} at={at + i * 2} a={w.a} size={size}>{w.t}</Word>)}
    </div>
  );
};
const Word: React.FC<{ at: number; a: boolean; size: number; children: React.ReactNode }> = ({ at, a, size, children }) => {
  const p = usePop(at, 20);
  const f = useCurrentFrame();
  const u = interpolate(f, [at + 8, at + 22], [0, 100], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <span style={{
      display: "inline-block", marginRight: "0.24em", opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 26}px)`,
      fontFamily: a ? accent : display, fontStyle: a ? accentStyle() : "normal", fontWeight: a ? 600 : 800, color: a ? C.amber : C.text,
      letterSpacing: a ? 0 : undefined, position: "relative",
    }}>
      {children}
      {a && <span style={{ position: "absolute", left: 0, bottom: size * 0.02, height: Math.max(3, size * 0.06), width: `${u}%`, background: C.amber, opacity: 0.35, borderRadius: 4 }} />}
    </span>
  );
};

/* ───────────── Chrome: chapter chip (top) + chapter rail (bottom) ───────────── */
export const ChapterChip: React.FC<{ num: number; title: string }> = ({ num, title }) => (
  <div style={{ position: "absolute", top: 40, left: 80, display: "flex", alignItems: "center", gap: 14, fontFamily: sans }}>
    <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 20, color: C.ink, background: C.amber, borderRadius: 8, padding: "4px 10px" }}>{String(num).padStart(2, "0")}</div>
    <div style={{ fontSize: 22, fontWeight: 600, color: C.muted, letterSpacing: 0.5 }}>{title}</div>
  </div>
);

export const Rail: React.FC<{ labels: string[]; current: number; progress: number }> = ({ labels, current, progress }) => (
  <div style={{ position: "absolute", left: 80, right: 80, bottom: 34, display: "flex", gap: 10 }}>
    {labels.map((l, i) => {
      const fill = i < current ? 1 : i === current ? progress : 0;
      return (
        <div key={l} style={{ flex: 1 }}>
          <div style={{ height: 5, borderRadius: 3, background: C.faint, overflow: "hidden" }}>
            <div style={{ height: 5, width: `${fill * 100}%`, background: i === current ? C.amber : `rgba(${C.amberRgb},0.45)` }} />
          </div>
          <div style={{ marginTop: 8, fontFamily: sans, fontSize: 17, fontWeight: i === current ? 700 : 500, color: i === current ? C.text : C.dim, letterSpacing: 0.3 }}>{l}</div>
        </div>
      );
    })}
  </div>
);

/* ───────────── Key points panel (subtitle points, one by one, they stay) ───────────── */
export const Points: React.FC<{ items: { t: string; at: number }[] }> = ({ items }) => {
  const f = useCurrentFrame();
  const shown = items.filter((p) => f >= p.at);
  const cur = shown.length - 1;
  return (
    <div style={{ position: "absolute", left: 1210, top: 236, width: 630 }}>
      <Pop at={items.length ? Math.max(0, items[0].at - 6) : 0}>
        <div style={{ fontFamily: sans, fontSize: 17, fontWeight: 700, letterSpacing: 4, color: C.dim, marginBottom: 22 }}>KEY POINTS</div>
      </Pop>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {items.map((p, i) => (
          <Pop key={i} at={p.at} x={30} y={0}>
            <div style={{
              display: "flex", gap: 18, alignItems: "flex-start", padding: "16px 20px", borderRadius: 16,
              background: i === cur ? `rgba(${C.amberRgb},0.08)` : C.panel,
              border: `1.5px solid ${i === cur ? `rgba(${C.amberRgb},0.45)` : C.panelBorder}`,
              opacity: i === cur ? 1 : 0.78,
            }}>
              <div style={{
                flexShrink: 0, width: 36, height: 36, borderRadius: 10, fontFamily: mono, fontWeight: 700, fontSize: 18,
                display: "flex", alignItems: "center", justifyContent: "center",
                background: i === cur ? C.amber : C.faint, color: i === cur ? C.ink : C.muted,
              }}>{i + 1}</div>
              <div style={{ fontFamily: sans, fontSize: 28, lineHeight: 1.3, fontWeight: 600, color: C.text, paddingTop: 1 }}>{p.t}</div>
            </div>
          </Pop>
        ))}
      </div>
    </div>
  );
};

/** Vertical / square formats: only the CURRENT key point, as one big card that swaps as the narration moves on. */
export const CurrentPoint: React.FC<{ items: { t: string; at: number }[]; top: number; left: number; width: number; size: number }> = ({ items, top, left, width, size }) => {
  const f = useCurrentFrame();
  let cur = -1; items.forEach((p, i) => { if (f >= p.at) cur = i; });
  if (cur < 0) return null;
  const p = items[cur];
  return (
    <div style={{ position: "absolute", top, left, width }}>
      <Pop key={cur} at={p.at} y={18}>
        <div style={{
          display: "flex", gap: 20, alignItems: "center", padding: "20px 26px", borderRadius: 20,
          background: `rgba(${C.amberRgb},0.09)`, border: `2px solid rgba(${C.amberRgb},0.5)`,
        }}>
          <div style={{ flexShrink: 0, width: size * 1.2, height: size * 1.2, borderRadius: 12, fontFamily: mono, fontWeight: 700, fontSize: size * 0.6,
            display: "flex", alignItems: "center", justifyContent: "center", background: C.amber, color: C.ink }}>{cur + 1}</div>
          <div style={{ fontFamily: sans, fontSize: size, lineHeight: 1.25, fontWeight: 700, color: C.text }}>{p.t}</div>
        </div>
      </Pop>
    </div>
  );
};

/* ───────────── Shared building blocks ───────────── */
export const Panel: React.FC<{ style?: React.CSSProperties; glow?: number; children: React.ReactNode }> = ({ style, glow = 0, children }) => (
  <div style={{
    background: C.panel, border: `1.5px solid ${glow > 0 ? `rgba(${C.amberRgb},${0.3 + 0.55 * glow})` : C.panelBorder}`, borderRadius: 20,
    boxShadow: `0 24px 60px rgba(0,0,0,0.35)${glow > 0 ? `, 0 0 ${40 * glow}px rgba(${C.amberRgb},${0.22 * glow})` : ""}`, ...style,
  }}>{children}</div>
);

export const Badge: React.FC<{ t: string; c?: string; size?: number }> = ({ t, c = C.amber, size = 64 }) => (
  <div style={{
    width: size, height: size, borderRadius: size * 0.28, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
    background: `${c}22`, border: `1.5px solid ${c}66`, color: c, fontFamily: mono, fontWeight: 700, fontSize: size * (t.length > 2 ? 0.3 : 0.38),
  }}>{t}</div>
);

export const Typed: React.FC<{ text: string; at: number; cps?: number; caret?: boolean }> = ({ text, at, cps = 28, caret = false }) => {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.min(text.length, Math.floor(((f - at) / 30) * cps)));
  const typing = f >= at && n < text.length;
  return (
    <span>
      {text.slice(0, n)}
      {caret && f >= at && (typing || Math.floor(f / 15) % 2 === 0) ? <span style={{ display: "inline-block", width: "0.5em", height: "1em", background: C.amber, verticalAlign: "text-bottom", marginLeft: 2 }} /> : null}
    </span>
  );
};

/** amber marker sweep behind text */
export const Mark: React.FC<{ at: number; c?: string; children: React.ReactNode }> = ({ at, c = C.amber, children }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 10], [0, 100], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <span style={{ backgroundImage: `linear-gradient(${c}, ${c})`, backgroundRepeat: "no-repeat", backgroundSize: `${p}% 100%`, color: p > 55 ? C.ink : "inherit", borderRadius: 5, padding: "0 5px", margin: "0 -5px" }}>{children}</span>
  );
};

export const Check: React.FC<{ on: number; size?: number; c?: string }> = ({ on, size = 30, c = C.mint }) => (
  <svg width={size} height={size} viewBox="0 0 34 34" style={{ flexShrink: 0 }}>
    <circle cx="17" cy="17" r="15" fill={on > 0 ? c : "none"} stroke={on > 0 ? c : C.dim} strokeWidth="2" />
    <path d="M10 17.5 L15 22 L24 12" fill="none" stroke={C.ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="22" strokeDashoffset={22 * (1 - on)} />
  </svg>
);

export const Small: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  // letter-spacing breaks Devanagari conjuncts / matras: none for Indic text
  <div style={{ fontFamily: sans, fontSize: 17, fontWeight: 700, letterSpacing: 3, color: C.dim, textTransform: "uppercase", ...style,
    ...(/[\u0900-\u0DFF]/.test(React.Children.toArray(children).join("")) ? { letterSpacing: 0 } : {}) }}>{children}</div>
);

export const S_ = S;
export { C, mono, sans, display, accent, accentStyle };
