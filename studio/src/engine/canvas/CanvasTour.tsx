/* CANVAS TOUR — the shared engine behind the Kathagyan "new formats" (strategy/devotional/08_new_video_formats.md).
   A big drawing (night sky, scroll, detective board, family tree, ocean, battle board, cosmic dial, blueprint, year wheel)
   holds nodes, edges, shapes and labels. A camera travels from step to step exactly like the map yatra (MapTour.tsx):
   each step has a banner, an optional fact card with stamps, and a progress counter. Works at any size: props.size =
   [1920,1080] (YouTube long) or [1080,1920] (Reels / Shorts). Props come from videos/Devotional/<Idea>/make_*.py; all
   times are frames. No burned subtitles (owner 2026-12-08). */
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadYatra } from "@remotion/google-fonts/YatraOne";
import { loadFont as loadKalam } from "@remotion/google-fonts/Kalam";
import { loadFont as loadRozha } from "@remotion/google-fonts/RozhaOne";
import { Sketch } from "../map/sketches";
import "../map/sketches_jyoti";
import "../map/sketches_shakti";

const { fontFamily: YATRA } = loadYatra("normal", { weights: ["400"], subsets: ["devanagari", "latin"] });
const { fontFamily: KALAM } = loadKalam("normal", { weights: ["400", "700"], subsets: ["devanagari", "latin"] });
const { fontFamily: ROZHA } = loadRozha("normal", { weights: ["400"], subsets: ["devanagari", "latin"] });

export type Theme = "sky" | "scroll" | "board" | "tree" | "ocean" | "battle" | "cosmos" | "blueprint" | "wheel" | "snow" | "jyotish" | "yantra";
export type CNode = {
  id: string; x: number; y: number; at: number;
  kind?: "star" | "note" | "medallion" | "item" | "token" | "dot" | "none" | "planet" | "dial" | "coin" | "plaque";
  ring?: boolean; tone?: string;
  /** dial: [frame, rashi index 0–11] keyframes, the index is turned to the top pointer; planets are kundli letters on brass coins */
  hiTrack?: [number, number][]; planets?: { t: string; sign: number; at?: number; until?: number; hot?: boolean }[]; pointer?: string;
  /** dial: light a group of sectors; "good" = bright with a brass edge, "care" = half-lit. While any is lit, the pointer sector is not special */
  lit?: { sign: number; at: number; until?: number; tone?: "good" | "care" }[];
  label?: string; sub?: string; lab?: "l" | "r" | "t" | "b" | "c"; size?: number; fs?: number; color?: string; icon?: string;
  fx?: "pop" | "rise" | "drop" | "fade" | "twinkle"; track?: [number, number, number][]; until?: number; minZ?: number; dim?: boolean;
};
export type CEdge = { from: string; to: string; at: number; dur?: number; kind?: "line" | "thread" | "branch" | "dotted" | "arrow" | "glow"; color?: string; w?: number; label?: string; bend?: number; until?: number };
export type CShape = { d: string; at: number; dur?: number; stroke?: string; fill?: string; w?: number; dash?: string; op?: number; fillAt?: number; until?: number; glow?: boolean };
export type CText = { x: number; y: number; t: string; at: number; fs?: number; color?: string; font?: "yatra" | "kalam" | "rozha"; anchor?: "start" | "middle" | "end"; until?: number; rot?: number; screen?: boolean };
export type Card = { title?: string; lines?: string[]; icon?: string; sketch?: string; big?: string; stamps?: { t: string; f: number }[]; at?: number };
export type CStep = {
  id: string; ta: number; a: number; x: number; y: number; z: number; rot?: number;
  banner?: { kicker: string; title: string; sub?: string }; card?: Card; focus?: string[]; n?: number;
};
export type CanvasTourProps = {
  size: [number, number]; theme: Theme; total: number; audio?: string;
  nodes: CNode[]; edges?: CEdge[]; shapes?: CShape[]; texts?: CText[]; steps: CStep[];
  progress?: { label: string; n: number; icon?: "star" | "diya" | "gem" | "dot" | "lotus" | "leaf"; count?: "done" | "max" | "left" };
  zref?: number; hideBanner?: boolean; hideProgress?: boolean; hideCard?: boolean;
  /** "yantra" = the राशि-भविष्य channel look: brass plaque banner, palm-leaf card */
  look?: "kathagyan" | "yantra";
};

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (t: number) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const outBack = (t: number) => { t = clamp(t); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- theme palettes ----------
type Pal = { bg: string[]; ink: string; line: string; accent: string; label: string; halo: string; card: string; cardInk: string; title: string; dark: boolean; grain: number; grid?: string };
const PAL: Record<Theme, Pal> = {
  sky: { bg: ["#03061a", "#0a1236", "#18204a"], ink: "#e9dcb4", line: "#f2c96b", accent: "#ffd77a", label: "#fbf1d6", halo: "#060b26", card: "#f8f1df", cardInk: "#33281d", title: "#8a1c12", dark: true, grain: 0.18 },
  cosmos: { bg: ["#02010a", "#120a2e", "#241246"], ink: "#e4d6ff", line: "#f2c96b", accent: "#ffcf6a", label: "#fff6e0", halo: "#0b0620", card: "#f8f1df", cardInk: "#33281d", title: "#8a1c12", dark: true, grain: 0.15 },
  scroll: { bg: ["#ece1c8", "#e8d9b8", "#e2cfa8"], ink: "#33281d", line: "#8a5a1e", accent: "#c0492a", label: "#33281d", halo: "#f6eedb", card: "#f8f1df", cardInk: "#33281d", title: "#8a1c12", dark: false, grain: 0.55 },
  tree: { bg: ["#efe5cc", "#e9dcbc", "#e0cfa6"], ink: "#33281d", line: "#6b4a26", accent: "#b0731c", label: "#33281d", halo: "#f6eedb", card: "#f8f1df", cardInk: "#33281d", title: "#8a1c12", dark: false, grain: 0.5 },
  wheel: { bg: ["#efe2c4", "#ead9b4", "#e3cda0"], ink: "#33281d", line: "#8a5a1e", accent: "#c0492a", label: "#33281d", halo: "#f6eedb", card: "#f8f1df", cardInk: "#33281d", title: "#8a1c12", dark: false, grain: 0.5 },
  board: { bg: ["#a87a4b", "#9a6c3f", "#7e5531"], ink: "#2b1d10", line: "#b3121f", accent: "#e2b04a", label: "#2b1d10", halo: "#f8f1df", card: "#f8f1df", cardInk: "#33281d", title: "#8a1c12", dark: false, grain: 0.7 },
  ocean: { bg: ["#0e2a4a", "#13406a", "#0b2a45"], ink: "#e9f2ff", line: "#f2c96b", accent: "#ffd77a", label: "#fff8e6", halo: "#0b2238", card: "#f8f1df", cardInk: "#33281d", title: "#8a1c12", dark: true, grain: 0.2 },
  battle: { bg: ["#cbb68a", "#bea775", "#a88f5e"], ink: "#2e2416", line: "#7a2a14", accent: "#b3121f", label: "#2e2416", halo: "#efe3c6", card: "#f8f1df", cardInk: "#33281d", title: "#8a1c12", dark: false, grain: 0.6, grid: "rgba(60,40,20,0.12)" },
  yantra: { bg: ["#05071a", "#0e1236", "#1a1b48"], ink: "#f3e4c0", line: "#d6a756", accent: "#e9bf6a", label: "#f6ead0", halo: "#080a22", card: "#e3c486", cardInk: "#3a2612", title: "#5a2a0c", dark: true, grain: 0.1 },
  jyotish: { bg: ["#020604", "#0a140f", "#121f18"], ink: "#efe3c4", line: "#d9b56a", accent: "#e8c77e", label: "#f4ead2", halo: "#06100b", card: "#f8f1df", cardInk: "#33281d", title: "#8a1c12", dark: true, grain: 0.12 },
  snow: { bg: ["#050a1f", "#121f45", "#2b3d6b"], ink: "#eef3ff", line: "#f2c96b", accent: "#ffd77a", label: "#fff8e6", halo: "#0a1430", card: "#f8f1df", cardInk: "#33281d", title: "#8a1c12", dark: true, grain: 0.14 },
  blueprint: { bg: ["#0f3d6e", "#0c3460", "#082a50"], ink: "#e8f3ff", line: "#ffffff", accent: "#ffd35a", label: "#ffffff", halo: "#0c3460", card: "#f8f1df", cardInk: "#33281d", title: "#8a1c12", dark: true, grain: 0.12, grid: "rgba(255,255,255,0.10)" },
};

type Cam = { x: number; y: number; z: number; r: number; fx: number; fy: number };

export const CanvasTour: React.FC<CanvasTourProps> = (P) => {
  const f = useCurrentFrame();
  const [W, H] = P.size;
  const land = W > H;
  const pal = PAL[P.theme];
  const zref = P.zref ?? 1;
  const byId = new Map(P.nodes.map((n) => [n.id, n]));

  // ---------- layout ----------
  const bannerS = land ? 0.74 : 1;
  const bannerH = 280 * bannerS;
  const yan = P.look === "yantra";
  const cardC = land ? { x: W * 0.745, y: H * 0.56, s: 0.92 } : { x: W / 2, y: yan ? 690 : 720, s: yan ? 0.9 : 1.04 };
  const focusCard = land ? { x: W * 0.34, y: H * 0.58 } : { x: W / 2, y: yan ? 1390 : 1290 };
  const focusFree = land ? { x: W / 2, y: H * 0.58 } : { x: W / 2, y: H * 0.56 };

  // ---------- camera ----------
  const camOf = (s: CStep): Cam => {
    const fc = s.card && !P.hideCard ? focusCard : focusFree;
    return { x: s.x, y: s.y, z: s.z, r: s.rot ?? 0, fx: fc.x, fy: fc.y };
  };
  const steps = P.steps;
  const holdEnd = (i: number) => (i + 1 < steps.length ? steps[i + 1].ta : P.total * 2);
  const drift = (c: Cam, from: number, to: number, at: number): Cam => ({ ...c, z: c.z * (1 + 0.05 * clamp((at - from) / Math.max(1, to - from))) });
  let cam: Cam = camOf(steps[0]);
  let si = 0;
  for (let i = 0; i < steps.length; i++) {
    const s = steps[i];
    if (f < s.ta) break;
    si = i;
    if (i > 0 && f < s.a) {
      const prev = steps[i - 1];
      const A = drift(camOf(prev), prev.a, holdEnd(i - 1), s.ta), B = camOf(s);
      const t = ease((f - s.ta) / Math.max(1, s.a - s.ta));
      const dist = Math.hypot(B.x - A.x, B.y - A.y);
      const zNeed = (Math.min(W, H) * 0.7) / Math.max(1, dist);
      const lo = Math.min(Math.log(A.z), Math.log(B.z));
      const dip = Math.max(0, lo - Math.log(zNeed));
      const lz = Math.log(A.z) + (Math.log(B.z) - Math.log(A.z)) * t - dip * Math.sin(Math.PI * t);
      cam = { x: A.x + (B.x - A.x) * t, y: A.y + (B.y - A.y) * t, z: Math.exp(lz), r: A.r + (B.r - A.r) * t, fx: A.fx + (B.fx - A.fx) * t, fy: A.fy + (B.fy - A.fy) * t };
    } else cam = drift(camOf(s), s.a, holdEnd(i), f);
  }
  const cur = steps[si];
  const curEnd = holdEnd(si);
  const rad = (cam.r * Math.PI) / 180, cr = Math.cos(rad), sr = Math.sin(rad);
  const toS = (x: number, y: number): [number, number] => {
    const dx = (x - cam.x) * cam.z, dy = (y - cam.y) * cam.z;
    return [dx * cr - dy * sr + cam.fx, dx * sr + dy * cr + cam.fy];
  };
  const worldT = `translate(${cam.fx},${cam.fy}) rotate(${cam.r}) scale(${cam.z}) translate(${-cam.x},${-cam.y})`;
  const k = clamp(Math.pow(cam.z / zref, 0.55), 0.55, 1.8);
  const focus = new Set(f >= cur.a ? cur.focus ?? [] : []);

  const nodePos = (n: CNode): [number, number] => {
    if (!n.track || !n.track.length) return [n.x, n.y];
    const tr = n.track;
    if (f <= tr[0][0]) return [tr[0][1], tr[0][2]];
    for (let i = 1; i < tr.length; i++) if (f < tr[i][0]) {
      const t = ease((f - tr[i - 1][0]) / Math.max(1, tr[i][0] - tr[i - 1][0]));
      return [tr[i - 1][1] + (tr[i][1] - tr[i - 1][1]) * t, tr[i - 1][2] + (tr[i][2] - tr[i - 1][2]) * t];
    }
    const l = tr[tr.length - 1]; return [l[1], l[2]];
  };
  const visible = (n: CNode) => f >= n.at && (n.until == null || f < n.until);

  // ---------- background ----------
  const bgStars = (pal.dark && (P.theme === "sky" || P.theme === "cosmos" || P.theme === "snow" || P.theme === "jyotish" || P.theme === "yantra")) ? Array.from({ length: 520 }, (_, i) => {
    const px = (rnd(i) * (W + 400) - 200 - cam.x * 0.02 * cam.z) % (W + 400), py = (rnd(i + 999) * (H + 400) - 200 - cam.y * 0.02 * cam.z) % (H + 400);
    const x = px < -200 ? px + W + 400 : px, y = py < -200 ? py + H + 400 : py;
    const r = 0.6 + Math.pow(rnd(i + 77), 4) * 2.4;
    const tw = 0.55 + 0.45 * Math.sin(f * (0.05 + rnd(i + 5) * 0.08) + i);
    return <circle key={i} cx={x} cy={y} r={r} fill="#fff8e6" opacity={(0.25 + rnd(i + 3) * 0.6) * tw} />;
  }) : null;

  // ---------- banner content ----------
  const banner = cur.banner && !P.hideBanner && f >= cur.a - (si === 0 ? 0 : 6) ? { ...cur.banner, t: f - cur.a + (si === 0 ? 12 : 6), out: clamp((curEnd - f) / 8) } : null;
  const card = cur.card && !P.hideCard ? cur.card : null;

  return <AbsoluteFill style={{ background: pal.bg[1] }}>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="ctbg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.bg[0]} /><stop offset="60%" stopColor={pal.bg[1]} /><stop offset="100%" stopColor={pal.bg[2]} />
        </linearGradient>
        <filter id="ctgrain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" />
          <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0 0.12  0 0 0 0.55 -0.12" />
        </filter>
        <filter id="ctrough" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="3" />
        </filter>
        <filter id="ctblur"><feGaussianBlur stdDeviation="6" /></filter>
        <radialGradient id="ctvig" cx="50%" cy="50%" r="75%">
          <stop offset="55%" stopColor="rgba(0,0,0,0)" /><stop offset="100%" stopColor={pal.dark ? "rgba(0,0,10,0.6)" : "rgba(90,55,20,0.5)"} />
        </radialGradient>
        <radialGradient id="ctglow"><stop offset="0%" stopColor="rgba(255,226,140,0.95)" /><stop offset="40%" stopColor="rgba(255,196,90,0.4)" /><stop offset="100%" stopColor="rgba(255,180,60,0)" /></radialGradient>
        <radialGradient id="ctglowb"><stop offset="0%" stopColor="rgba(190,220,255,0.95)" /><stop offset="40%" stopColor="rgba(150,190,255,0.35)" /><stop offset="100%" stopColor="rgba(120,170,255,0)" /></radialGradient>
        <radialGradient id="ctjy" cx="50%" cy="38%" r="60%"><stop offset="0%" stopColor="rgba(232,199,126,0.16)" /><stop offset="100%" stopColor="rgba(232,199,126,0)" /></radialGradient>
        <radialGradient id="ctmilky" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="rgba(150,160,230,0.16)" /><stop offset="100%" stopColor="rgba(150,160,230,0)" /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#ctbg)" />
      {P.theme === "sky" && <ellipse cx={W * 0.5} cy={H * 0.45} rx={W * 0.9} ry={H * 0.14} fill="url(#ctmilky)" transform={`rotate(-32,${W / 2},${H / 2})`} />}
      {P.theme === "jyotish" && <rect width={W} height={H} fill="url(#ctjy)" />}
      {P.theme === "yantra" && <ellipse cx={W * 0.5} cy={H * 0.42} rx={W * 0.8} ry={H * 0.42} fill="url(#ctmilky)" />}
      {P.theme === "cosmos" && <ellipse cx={W * 0.5} cy={H * 0.5} rx={W * 0.7} ry={H * 0.45} fill="url(#ctmilky)" />}
      {P.theme === "board" && Array.from({ length: 900 }, (_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i + 4000) * H} r={1 + rnd(i + 9) * 2.2} fill={rnd(i + 3) > 0.5 ? "rgba(60,35,15,0.28)" : "rgba(230,190,130,0.18)"} />)}
      {bgStars}
      {pal.grid && <GridLines W={W} H={H} toS={toS} z={cam.z} color={pal.grid} step={P.theme === "blueprint" ? 60 : 120} />}

      {/* ---------- world shapes (move with the camera) ---------- */}
      <g transform={worldT}>
        {(P.shapes ?? []).map((s, i) => {
          if (f < s.at || (s.until != null && f >= s.until + 12)) return null;
          const p = clamp((f - s.at) / Math.max(1, s.dur ?? 40));
          const out = s.until != null ? clamp((s.until + 12 - f) / 12) : 1;
          const fillP = s.fill ? clamp((f - (s.fillAt ?? s.at + (s.dur ?? 40))) / 20) : 0;
          return <g key={i} opacity={(s.op ?? 1) * out}>
            {s.fill && <path d={s.d} fill={s.fill} opacity={fillP} />}
            {s.glow && <path d={s.d} fill="none" stroke={s.stroke ?? pal.line} strokeWidth={(s.w ?? 3) * 4} vectorEffect="non-scaling-stroke" opacity={0.25} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />}
            {(s.w ?? 3) > 0 && <path d={s.d} fill="none" stroke={s.stroke ?? pal.line} strokeWidth={s.w ?? 3} vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round"
              {...(s.dash ? { strokeDasharray: s.dash, opacity: p } : { pathLength: 1, strokeDasharray: "1 1", strokeDashoffset: 1 - p })} />}
          </g>;
        })}
      </g>

      {/* ---------- world texts ---------- */}
      {(P.texts ?? []).map((t, i) => {
        if (f < t.at || (t.until != null && f >= t.until + 10)) return null;
        const [x, y] = t.screen ? [t.x, t.y] : toS(t.x, t.y);
        const fs = (t.fs ?? 34) * (t.screen ? 1 : k);
        const op = clamp((f - t.at) / 12) * (t.until != null ? clamp((t.until + 10 - f) / 10) : 1);
        return <text key={i} x={x} y={y} fontFamily={t.font === "kalam" ? KALAM : t.font === "rozha" ? ROZHA : YATRA} fontWeight={t.font === "kalam" ? 700 : 400} fontSize={fs} fill={t.color ?? pal.label}
          textAnchor={t.anchor ?? "middle"} opacity={op} transform={t.rot ? `rotate(${t.rot},${x},${y})` : undefined}
          style={{ paintOrder: "stroke" }} stroke={pal.halo} strokeWidth={fs * 0.16} strokeLinejoin="round">{t.t}</text>;
      })}

      {/* ---------- edges ---------- */}
      {(P.edges ?? []).map((e, i) => {
        const A = byId.get(e.from), B = byId.get(e.to);
        if (!A || !B || f < e.at || (e.until != null && f >= e.until + 10)) return null;
        const p = clamp((f - e.at) / Math.max(1, e.dur ?? 24));
        const [ax, ay] = toS(...nodePos(A)), [bx, by] = toS(...nodePos(B));
        const kind = e.kind ?? "line";
        const pts: [number, number][] = [];
        const N = 36;
        for (let j = 0; j <= Math.round(N * p); j++) {
          const t = j / N;
          if (kind === "thread") {
            const sag = Math.hypot(bx - ax, by - ay) * (e.bend ?? 0.12);
            const cx = (ax + bx) / 2, cy = (ay + by) / 2 + sag;
            pts.push([(1 - t) * (1 - t) * ax + 2 * (1 - t) * t * cx + t * t * bx, (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * cy + t * t * by]);
          } else if (kind === "branch") {
            const my = (ay + by) / 2;
            const x = Math.pow(1 - t, 3) * ax + 3 * Math.pow(1 - t, 2) * t * ax + 3 * (1 - t) * t * t * bx + t * t * t * bx;
            const y = Math.pow(1 - t, 3) * ay + 3 * Math.pow(1 - t, 2) * t * my + 3 * (1 - t) * t * t * my + t * t * t * by;
            pts.push([x, y]);
          } else if (e.bend) {
            const dx = bx - ax, dy = by - ay, cx = (ax + bx) / 2 - dy * e.bend, cy = (ay + by) / 2 + dx * e.bend;
            pts.push([(1 - t) * (1 - t) * ax + 2 * (1 - t) * t * cx + t * t * bx, (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * cy + t * t * by]);
          } else pts.push([ax + (bx - ax) * t, ay + (by - ay) * t]);
        }
        if (pts.length < 2) return null;
        const col = e.color ?? (kind === "thread" ? "#b3121f" : kind === "branch" ? "#6b4a26" : pal.line);
        const w = (e.w ?? (kind === "branch" ? 7 : kind === "thread" ? 3.6 : 3)) * (kind === "branch" ? k : 1);
        const out = e.until != null ? clamp((e.until + 10 - f) / 10) : 1;
        const poly = pts.map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" ");
        const end = pts[pts.length - 1], pre = pts[Math.max(0, pts.length - 3)];
        const ang = Math.atan2(end[1] - pre[1], end[0] - pre[0]);
        const mid = pts[Math.floor(pts.length / 2)];
        return <g key={i} opacity={out}>
          {kind === "glow" && <polyline points={poly} fill="none" stroke={col} strokeWidth={w * 5} opacity={0.22} strokeLinecap="round" />}
          {kind === "thread" && <polyline points={poly} fill="none" stroke="rgba(40,10,5,0.35)" strokeWidth={w} transform="translate(3,5)" strokeLinecap="round" />}
          <polyline points={poly} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={kind === "dotted" ? "2 12" : undefined} />
          {kind === "arrow" && p >= 1 && <path d={`M0,0 L-22,-11 L-22,11 Z`} fill={col} transform={`translate(${end[0]},${end[1]}) rotate(${(ang * 180) / Math.PI})`} />}
          {e.label && p >= 1 && <text x={mid[0]} y={mid[1] - 14} fontFamily={KALAM} fontWeight={700} fontSize={28 * k} fill={col} textAnchor="middle"
            style={{ paintOrder: "stroke" }} stroke={pal.halo} strokeWidth={6} opacity={clamp((f - e.at - (e.dur ?? 24)) / 10)}>{e.label}</text>}
        </g>;
      })}

      {/* ---------- nodes ---------- */}
      {P.nodes.map((n) => {
        if (!visible(n) || (n.minZ && cam.z < n.minZ && !focus.has(n.id))) return null;
        const t = f - n.at;
        const [wx, wy] = nodePos(n);
        let [x, y] = toS(wx, wy);
        const fx = n.fx ?? "pop";
        let s = 1, op = 1;
        if (fx === "pop") s = outBack(t / 14);
        else if (fx === "rise") { const r = ease(t / 26); y += (1 - r) * 260; op = clamp(t / 10); }
        else if (fx === "drop") { y -= (1 - clamp(t / 12)) * 160; s = 0.6 + 0.4 * outBack(t / 12); }
        else op = clamp(t / 18);
        if (n.until != null) op *= clamp((n.until - f) / 10);
        if (x < -300 || x > W + 300 || y < -300 || y > H + 300) return null;
        const isF = focus.has(n.id);
        const anyF = focus.size > 0;
        const dimmed = anyF && !isF && (n.kind !== "star" || n.dim);
        const sz = (n.size ?? 18) * k * (isF ? 1.18 : 1);
        return <g key={n.id} opacity={op * (dimmed ? 0.62 : 1)}>
          <NodeShape n={n} x={x} y={y} s={s * sz} f={f} t={t} pal={pal} focus={isF} />
          {n.label && n.kind !== "note" && n.kind !== "plaque" && <NodeLabel n={n} x={x} y={y} sz={sz} k={k} pal={pal} focus={isF} t={t} />}
        </g>;
      })}

      {P.theme === "snow" && Array.from({ length: 140 }, (_, i) => {
        const sp = 0.6 + rnd(i + 31) * 1.6, r = 1.2 + rnd(i + 57) * 3.2;
        const y = ((rnd(i + 11) * (H + 80) + f * sp * 1.6) % (H + 80)) - 40;
        const x = ((rnd(i + 23) * W + Math.sin(f * 0.02 + i) * 26 * sp + W) % W);
        return <circle key={"sn" + i} cx={x} cy={y} r={r} fill="#ffffff" opacity={0.18 + rnd(i + 5) * 0.4} />;
      })}

      {/* ---------- fact card ---------- */}
      {card && (() => {
        const o0 = (card.at ?? cur.a) + 16;
        const open = outBack((f - o0) / 14), close = clamp((curEnd - 4 - f) / 9);
        const s = Math.min(open, ease(close));
        if (s <= 0.01) return null;
        return <g opacity={clamp(s * 1.5)} transform={`translate(${cardC.x},${cardC.y}) scale(${cardC.s * s}) rotate(-1.2)`}>
          {P.look === "yantra" ? <LeafCard card={card} f={f} o0={o0} /> : <FactCard card={card} f={f} o0={o0} pal={pal} />}
        </g>;
      })()}

      {/* ---------- banner + progress ---------- */}
      {banner && <g transform={`translate(${W / 2 - 540 * bannerS},${land ? 18 : 40}) scale(${bannerS})`}>{P.look === "yantra" ? <BrassBanner {...banner} /> : <Banner {...banner} />}</g>}
      {P.progress && !P.hideProgress && <Progress f={f} W={W} H={H} land={land} n={P.progress.n} label={P.progress.label} icon={P.progress.icon ?? "dot"}
        done={(() => { const d = [...new Set(steps.filter((s) => f >= s.a && s.n).map((s) => s.n!))]; const c = P.progress!.count; if (c === "left") { const m = d.length ? Math.max(...d) : 0; return Array.from({ length: P.progress!.n - m }, (_, i) => i + 1); } if (c !== "max" || !d.length) return d; const m = Math.max(...d); return Array.from({ length: m }, (_, i) => i + 1); })()}
        curN={f >= cur.a && cur.n ? (P.progress.count === "left" ? P.progress.n - cur.n + 1 : cur.n) : undefined} out={P.progress.count === "left"} show={clamp((f - (steps[1]?.ta ?? 0) + 10) / 15)} />}

      {/* ---------- finish ---------- */}
      <rect width={W} height={H} fill="url(#ctvig)" />
      <rect width={W} height={H} filter="url(#ctgrain)" opacity={pal.grain} style={{ mixBlendMode: pal.dark ? "screen" : "multiply" }} />
    </svg>
    {P.audio ? <Audio src={staticFile(P.audio)} /> : null}
  </AbsoluteFill>;
  void bannerH;
};

// ---------- pieces ----------
const GridLines: React.FC<{ W: number; H: number; toS: (x: number, y: number) => [number, number]; z: number; color: string; step: number }> = ({ W, H, toS, z, color, step }) => {
  const [ox, oy] = toS(0, 0);
  const sp = step * z;
  if (sp < 14) return null;
  const xs: number[] = [], ys: number[] = [];
  for (let x = ((ox % sp) + sp) % sp; x < W; x += sp) xs.push(x);
  for (let y = ((oy % sp) + sp) % sp; y < H; y += sp) ys.push(y);
  return <g stroke={color} strokeWidth={1}>
    {xs.map((x, i) => <line key={"x" + i} x1={x} y1={0} x2={x} y2={H} />)}
    {ys.map((y, i) => <line key={"y" + i} x1={0} y1={y} x2={W} y2={y} />)}
  </g>;
};

const NodeShape: React.FC<{ n: CNode; x: number; y: number; s: number; f: number; t: number; pal: Pal; focus: boolean }> = ({ n, x, y, s, f, t, pal, focus }) => {
  const kind = n.kind ?? "dot";
  const col = n.color ?? pal.accent;
  if (kind === "none") return null;
  if (kind === "star") {
    const tw = 1 + 0.12 * Math.sin(f * 0.21 + x * 0.01);
    const r = s * 0.42;
    return <g>
      <circle cx={x} cy={y} r={s * (focus ? 3.4 : 2.2) * tw} fill={n.color === "blue" ? "url(#ctglowb)" : "url(#ctglow)"} opacity={focus ? 0.95 : 0.7} />
      {focus && t < 50 && <circle cx={x} cy={y} r={s * 1.2 + t * 2.4} fill="none" stroke={pal.accent} strokeWidth={2.5} opacity={1 - t / 50} />}
      <path d={`M${x - s * 1.6},${y} L${x + s * 1.6},${y} M${x},${y - s * 1.6} L${x},${y + s * 1.6}`} stroke="#fff8e6" strokeWidth={Math.max(1, s * 0.12)} opacity={0.75 * tw} strokeLinecap="round" />
      <circle cx={x} cy={y} r={r} fill="#fffdf4" />
    </g>;
  }
  if (kind === "dial") return <Dial n={n} x={x} y={y} R={s} f={f} />;
  if (kind === "coin") {
    // yantra look: the dial's brass planet coin, for kundli tokens (icon = kundli letter: सू चं मं बु गु शु श रा के)
    return <g transform={`translate(${x},${y})`}>
      {focus && <circle r={s * 2.2} fill="url(#ctglow)" opacity={0.7 + 0.2 * Math.sin(f * 0.15)} />}
      <circle r={s} fill="#e2b866" stroke="#7a5214" strokeWidth={s * 0.12} />
      <circle r={s * 0.78} fill="none" stroke="#9c6d22" strokeWidth={s * 0.05} />
      {n.icon && <text y={s * 0.36} fontFamily={ROZHA} fontSize={s * 1.0} fill="#3a2108" textAnchor="middle">{n.icon}</text>}
    </g>;
  }
  if (kind === "plaque") {
    // yantra look: a small brass plaque (dark glass, brass frame), the banner's little sibling; label Rozha, sub Kalam
    const lab = n.label ?? "", sub = n.sub ?? "", fs = n.fs ?? 46;
    const w = Math.max(lab.length * fs * 0.6, sub.length * fs * 0.4) + fs * 1.6, h = fs * (sub ? 2.7 : 1.8);
    return <g transform={`translate(${x},${y})`}>
      {focus && <rect x={-w / 2 - 10} y={-h / 2 - 10} width={w + 20} height={h + 20} rx={22} fill="url(#ctglow)" opacity={0.5} />}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill="rgba(8,10,32,0.9)" stroke={BRASS} strokeWidth={3} />
      <rect x={-w / 2 + 10} y={-h / 2 + 10} width={w - 20} height={h - 20} rx={12} fill="none" stroke={BRASS} strokeWidth={1} opacity={0.5} />
      {[-w / 2 + 22, w / 2 - 22].map((cx) => <circle key={cx} cx={cx} cy={-h / 2 + 20} r={5} fill={BRASS} />)}
      <text y={sub ? -fs * 0.12 : fs * 0.34} fontFamily={ROZHA} fontSize={fs} fill={focus ? "#e9bf6a" : "#f6ead0"} textAnchor="middle">{lab}</text>
      {sub && <text y={fs * 0.9} fontFamily={KALAM} fontWeight={700} fontSize={fs * 0.66} fill="#e9bf6a" textAnchor="middle">{sub}</text>}
    </g>;
  }
  if (kind === "planet") {
    // a drawn planet: soft halo, body with bands (tone = base colour), optional ring (Saturn); slow spin of the bands
    const r = s, tone = n.tone ?? "#c9a46a", cid = `pl_${n.id}`;
    const bands = [-0.62, -0.38, -0.12, 0.1, 0.34, 0.58];
    const off = ((f * 0.15) % 20) / 20;
    return <g transform={`translate(${x},${y})`}>
      <defs>
        <radialGradient id={cid + "g"} cx="34%" cy="30%" r="75%"><stop offset="0%" stopColor="#fff4d6" /><stop offset="35%" stopColor={tone} /><stop offset="100%" stopColor="#2a1d10" /></radialGradient>
        <clipPath id={cid + "c"}><circle r={r} /></clipPath>
      </defs>
      <circle r={r * 3.4} fill="url(#ctglow)" opacity={focus ? 0.5 : 0.32} />
      <g transform="rotate(-16)">
        {n.ring && <path d={`M${-r * 2.15},0 A${r * 2.15},${r * 0.5} 0 0 1 ${r * 2.15},0`} fill="none" stroke="#d9bd84" strokeWidth={r * 0.2} opacity={0.75} />}
        {n.ring && <path d={`M${-r * 1.75},0 A${r * 1.75},${r * 0.4} 0 0 1 ${r * 1.75},0`} fill="none" stroke="#8a6a3a" strokeWidth={r * 0.06} opacity={0.8} />}
        <circle r={r} fill={`url(#${cid}g)`} />
        <g clipPath={`url(#${cid}c)`} opacity={0.28}>
          {bands.map((b, i) => <ellipse key={i} cx={0} cy={r * b} rx={r * 1.2} ry={r * 0.06 * (1 + (i % 2))} fill={i % 2 ? "#3a2814" : "#fff0c8"} transform={`translate(${(off - 0.5) * r * 0.1},0)`} />)}
        </g>
        {n.ring && <path d={`M${-r * 2.15},0 A${r * 2.15},${r * 0.5} 0 0 0 ${r * 2.15},0`} fill="none" stroke="#e8cf98" strokeWidth={r * 0.2} opacity={0.95} />}
        {n.ring && <path d={`M${-r * 1.75},0 A${r * 1.75},${r * 0.4} 0 0 0 ${r * 1.75},0`} fill="none" stroke="#8a6a3a" strokeWidth={r * 0.06} opacity={0.9} />}
      </g>
    </g>;
  }
  if (kind === "medallion") {
    return <g transform={`translate(${x},${y})`}>
      {focus && <circle r={s * 1.9} fill="url(#ctglow)" opacity={0.7} />}
      <circle r={s * 1.18} fill="rgba(60,40,15,0.25)" transform="translate(3,5)" />
      <circle r={s * 1.18} fill="#f8f1df" stroke={pal.ink} strokeWidth={Math.max(1.5, s * 0.1)} />
      <circle r={s * 0.98} fill={col} opacity={0.92} />
      {n.icon && <text y={s * 0.36} fontSize={s * 1.05} textAnchor="middle" fontFamily={YATRA} fill="#fff8e6">{n.icon}</text>}
    </g>;
  }
  if (kind === "item") {
    const bob = Math.sin(f * 0.08 + x * 0.01) * s * 0.06;
    return <g transform={`translate(${x},${y + bob})`}>
      <circle r={s * 2.3} fill="url(#ctglow)" opacity={focus ? 0.95 : 0.55} />
      <circle r={s * 1.3} fill="#fbf4e2" stroke="#a8741a" strokeWidth={Math.max(2, s * 0.12)} />
      <circle r={s * 1.12} fill="none" stroke="#d9a441" strokeWidth={Math.max(1, s * 0.05)} />
      {n.icon && <text y={s * 0.42} fontSize={s * 1.25} textAnchor="middle">{n.icon}</text>}
    </g>;
  }
  if (kind === "token") {
    return <g transform={`translate(${x},${y})`}>
      <circle r={s * 0.62} fill="rgba(30,20,10,0.3)" transform="translate(2,3)" />
      <circle r={s * 0.62} fill={col} stroke={pal.ink} strokeWidth={Math.max(1, s * 0.08)} />
      {n.icon && <text y={s * 0.24} fontSize={s * 0.6} textAnchor="middle" fill="#fff8e6" fontFamily={YATRA}>{n.icon}</text>}
    </g>;
  }
  if (kind === "note") {
    const lab = n.label ?? "", sub = n.sub ?? "";
    const fs = (n.fs ?? 30) * (s / (n.size ?? 18));
    const w = Math.max(lab.length * fs * 0.62, sub.length * fs * 0.42) + fs * 1.4, h = fs * (sub ? 2.9 : 1.9);
    const rot = ((n.id.length * 37) % 9) - 4;
    return <g transform={`translate(${x},${y}) rotate(${rot})`}>
      <rect x={-w / 2 + 6} y={-h / 2 + 9} width={w} height={h} fill="rgba(30,15,5,0.35)" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={n.color ?? "#f8f1df"} stroke="rgba(60,40,20,0.6)" strokeWidth={1.5} />
      <text y={sub ? -fs * 0.12 : fs * 0.34} fontFamily={YATRA} fontSize={fs} fill={focus ? pal.title : "#33281d"} textAnchor="middle">{lab}</text>
      {sub && <text y={fs * 0.98} fontFamily={KALAM} fontWeight={700} fontSize={fs * 0.62} fill="#5a4630" textAnchor="middle">{sub}</text>}
      <circle cx={0} cy={-h / 2 + 4} r={fs * 0.28} fill="#c0392b" stroke="#5a1010" strokeWidth={1.5} />
      <circle cx={-fs * 0.08} cy={-h / 2 + 1} r={fs * 0.09} fill="#ffb3a8" />
      {focus && <rect x={-w / 2 - 8} y={-h / 2 - 8} width={w + 16} height={h + 16} fill="none" stroke="#e2b04a" strokeWidth={4} rx={4} />}
    </g>;
  }
  // dot
  return <g>
    {focus && <circle cx={x} cy={y} r={s * 2.2} fill="url(#ctglow)" opacity={0.85} />}
    <circle cx={x} cy={y} r={s * 0.5} fill={col} stroke={pal.ink} strokeWidth={Math.max(1, s * 0.1)} />
    {n.icon && <text x={x} y={y + s * 0.2} fontSize={s * 0.6} textAnchor="middle">{n.icon}</text>}
  </g>;
};

const NodeLabel: React.FC<{ n: CNode; x: number; y: number; sz: number; k: number; pal: Pal; focus: boolean; t: number }> = ({ n, x, y, sz, k, pal, focus, t }) => {
  const fs = (n.fs ?? 30) * k * (focus ? 1.22 : 1);
  const lab = n.lab ?? "b";
  const kind = n.kind ?? "dot";
  const off = kind === "planet" ? sz * 1.25 : kind === "medallion" ? sz * 1.4 : kind === "item" ? sz * 1.6 : kind === "star" ? sz * 1.3 : sz * 0.9;
  const lx = lab === "l" ? x - off - 6 : lab === "r" ? x + off + 6 : x;
  const ly = lab === "t" ? y - off - fs * 0.3 : lab === "b" ? y + off + fs * 0.85 : lab === "c" ? y + fs * 0.34 : y + fs * 0.34;
  const anchor = lab === "l" ? "end" : lab === "r" ? "start" : "middle";
  const op = clamp((t - 6) / 10);
  return <g opacity={op}>
    <text x={lx} y={ly} fontFamily={YATRA} fontSize={fs} fill={focus ? (pal.dark ? pal.accent : pal.title) : pal.label} textAnchor={anchor}
      style={{ paintOrder: "stroke" }} stroke={pal.halo} strokeWidth={fs * 0.2} strokeLinejoin="round">{n.label}</text>
    {n.sub && <text x={lx} y={ly + fs * 0.95} fontFamily={KALAM} fontWeight={700} fontSize={fs * 0.66} fill={pal.label} opacity={0.85} textAnchor={anchor}
      style={{ paintOrder: "stroke" }} stroke={pal.halo} strokeWidth={fs * 0.14} strokeLinejoin="round">{n.sub}</text>}
  </g>;
};

/** Paper fact card (636×466 at scale 1): an optional big line (a number), a title, up to 4 short lines, an icon or a sketch, stamps. */
const FactCard: React.FC<{ card: Card; f: number; o0: number; pal: Pal }> = ({ card, f, o0 }) => {
  const lines = card.lines ?? [];
  const hasArt = !!(card.icon || card.sketch);
  const ty = hasArt ? 40 : card.big ? -40 : -110;
  return <g>
    <rect x={-318} y={-226} width={636} height={466} fill="rgba(30,20,5,0.3)" transform="translate(10,14)" rx={6} />
    <rect x={-318} y={-226} width={636} height={466} fill="#f8f1df" stroke="#33281d" strokeWidth={2.6} rx={6} filter="url(#ctrough)" />
    <rect x={-304} y={-212} width={608} height={438} fill="none" stroke="#33281d" strokeWidth={1.1} opacity={0.5} rx={4} />
    <rect x={-60} y={-244} width={120} height={36} fill="rgba(226,200,140,0.8)" transform="rotate(3)" />
    {card.sketch && <g transform="translate(-280,-200) scale(1,0.56)" filter="url(#ctrough)"><Sketch name={card.sketch} p={clamp((f - o0 - 6) / 60)} font={KALAM} /></g>}
    {card.icon && !card.sketch && <text x={0} y={-62} fontSize={130} textAnchor="middle" opacity={clamp((f - o0) / 10)}>{card.icon}</text>}
    {card.big && <text x={0} y={hasArt ? 40 : -96} fontFamily={YATRA} fontSize={card.big.length > 14 ? 54 : 74} fill="#c0492a" textAnchor="middle" opacity={clamp((f - o0 - 4) / 10)}>{card.big}</text>}
    {card.title && <text x={0} y={card.big && hasArt ? 98 : ty + (card.big ? 40 : 0)} fontFamily={YATRA} fontSize={card.title.length > 16 ? 44 : 54} fill="#8a1c12" textAnchor="middle" opacity={clamp((f - o0 - 6) / 10)}>{card.title}</text>}
    {lines.map((l, i) => {
      const y0 = (card.big && hasArt ? 98 : ty + (card.big ? 40 : 0)) + 62 + i * 50;
      return <text key={i} x={0} y={y0} fontFamily={KALAM} fontWeight={700} fontSize={l.length > 26 ? 32 : 38} fill="#33281d" textAnchor="middle" opacity={clamp((f - o0 - 14 - i * 8) / 10)}>{l}</text>;
    })}
    {(card.stamps ?? []).map((st, i) => <Stamp key={i} t={st.t} f={f - st.f} x={i % 2 === 0 ? 205 : 180} y={i % 2 === 0 ? -214 : 262} rot={i % 2 === 0 ? 7 : -5} />)}
  </g>;
};

const Stamp: React.FC<{ t: string; f: number; x: number; y: number; rot: number }> = ({ t, f, x, y, rot }) => {
  if (f < 0) return null;
  const p = clamp(f / 7), s = 1.7 - 0.7 * ease(p);
  const w = 34 + t.length * 21;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={clamp(f / 4) * 0.94} filter="url(#ctrough)">
    <rect x={-w / 2} y={-34} width={w} height={68} rx={10} fill="rgba(248,241,223,0.88)" stroke="#8a1c12" strokeWidth={4} />
    <rect x={-w / 2 + 7} y={-27} width={w - 14} height={54} rx={7} fill="none" stroke="#8a1c12" strokeWidth={1.6} />
    <text x={0} y={12} fontFamily={YATRA} fontSize={34} fill="#8a1c12" textAnchor="middle">{t}</text>
  </g>;
};

const Banner: React.FC<{ kicker: string; title: string; sub?: string; t: number; out: number }> = ({ kicker, title, sub, t, out }) => {
  const inP = ease(t / 12);
  const w1 = clamp((t - 4) / 10), w2 = clamp((t - 10) / 16), w3 = clamp((t - 22) / 14);
  const y = 24 - (1 - inP) * 50;
  const id = `b${Math.abs(title.length * 7919) % 997}`;
  return <g opacity={Math.min(inP, out)} transform={`translate(0,${y})`}>
    <defs>
      <clipPath id={id + "1"}><rect x={0} y={-40} width={1080 * w1} height={400} /></clipPath>
      <clipPath id={id + "2"}><rect x={540 - 540 * w2} y={-40} width={1080 * w2} height={400} /></clipPath>
      <clipPath id={id + "3"}><rect x={0} y={-40} width={1080 * w3} height={400} /></clipPath>
    </defs>
    <path d="M70,12 L1012,4 L1006,40 L1016,90 L1004,150 L1014,206 L1008,262 L66,270 L74,210 L62,150 L72,90 L64,40 Z" fill="#f8f1df" stroke="#33281d" strokeWidth={2.4} strokeLinejoin="round" filter="url(#ctrough)" />
    <path d="M70,12 L1012,4 L1006,40 L1016,90 L1004,150 L1014,206 L1008,262 L66,270 L74,210 L62,150 L72,90 L64,40 Z" fill="none" stroke="rgba(160,110,50,0.35)" strokeWidth={18} />
    <rect x={140} y={-14} width={110} height={34} fill="rgba(226,200,140,0.85)" transform="rotate(-4,195,3)" />
    <rect x={830} y={-12} width={110} height={34} fill="rgba(226,200,140,0.85)" transform="rotate(5,885,5)" />
    <g clipPath={`url(#${id}1)`}><text x={540} y={70} fontFamily={YATRA} fontSize={40} fill="#b0631c" textAnchor="middle" letterSpacing={1}>{kicker}</text></g>
    <g clipPath={`url(#${id}2)`}><text x={540} y={170} fontFamily={YATRA} fontSize={title.length > 18 ? 64 : title.length > 14 ? 76 : 96} fill="#8a1c12" textAnchor="middle">{title}</text>
      <path d="M300,192 C420,184 660,198 780,186" fill="none" stroke="#8a1c12" strokeWidth={3.4} strokeLinecap="round" filter="url(#ctrough)" /></g>
    {sub && <g clipPath={`url(#${id}3)`}><text x={540} y={240} fontFamily={KALAM} fontWeight={700} fontSize={sub.length > 40 ? 32 : 38} fill="#33281d" textAnchor="middle">{sub}</text></g>}
  </g>;
};

const Progress: React.FC<{ f: number; W: number; H: number; land: boolean; n: number; label: string; done: number[]; curN?: number; show: number; icon: string; out?: boolean }> = ({ f, W, H, land, n, label, done, curN, show, icon, out }) => {
  if (show <= 0) return null;
  const bw = land ? Math.min(1100, W * 0.6) : 960, bx = W / 2 - bw / 2;
  const by = land ? H - 150 : 1650, bh = land ? 132 : 188;
  const sp = Math.min(70, (bw - 120) / Math.max(1, n - 1)), ks = sp / 70;
  const x0 = W / 2 - ((n - 1) * sp) / 2, y = by + bh * 0.7;
  return <g opacity={show} transform={`translate(0,${(1 - ease(show)) * 80})`}>
    <path d={`M${bx},${by + 6} L${bx + bw},${by} L${bx + bw - 6},${by + bh * 0.4} L${bx + bw + 2},${by + bh * 0.75} L${bx + bw - 8},${by + bh} L${bx + 6},${by + bh + 6} L${bx + 12},${by + bh * 0.66} L${bx - 2},${by + bh * 0.33} Z`}
      fill="#f8f1df" stroke="#33281d" strokeWidth={2.2} filter="url(#ctrough)" opacity={0.96} />
    <text x={W / 2} y={by + (land ? 44 : 56)} fontFamily={YATRA} fontSize={land ? 34 : 40} fill="#8a1c12" textAnchor="middle">{`${label} ${done.length} / ${n}`}</text>
    {Array.from({ length: n }, (_, i) => {
      const lit = done.includes(i + 1), now = curN === i + 1;
      const x = x0 + i * sp, sc = ks * (land ? 0.8 : 1) * (now && !out ? 1.3 + 0.06 * Math.sin(f * 0.3) : 1);
      return <g key={i} transform={`translate(${x},${y}) scale(${sc})`}>
        {now && out && <path d={`M0,-8 C-8,-20 8,-30 0,-42 C-8,-54 6,-62 0,-72`} fill="none" stroke="#7d7a80" strokeWidth={3} strokeLinecap="round" opacity={0.55 + 0.2 * Math.sin(f * 0.2)} transform={`translate(${Math.sin(f * 0.07) * 4},0)`} />}
        {lit && <circle r={26} fill="url(#ctglow)" />}
        {icon === "star" ? <path d="M0,-20 L5.9,-6.5 L19,-6.2 L8.6,2.6 L11.8,16.2 L0,8.5 L-11.8,16.2 L-8.6,2.6 L-19,-6.2 L-5.9,-6.5 Z" fill={lit ? "#f2c14e" : "#e3d6b8"} stroke="#33281d" strokeWidth={2} strokeLinejoin="round" />
          : icon === "gem" ? <path d="M-14,-8 L-6,-18 L6,-18 L14,-8 L0,16 Z M-14,-8 L14,-8" fill={lit ? "#3aa7a0" : "#e3d6b8"} stroke="#33281d" strokeWidth={2} strokeLinejoin="round" />
          : icon === "leaf" ? <path d="M0,16 C-16,4 -14,-14 0,-20 C14,-14 16,4 0,16 Z M0,16 L0,-14" fill={lit ? "#6f9a4a" : "#e3d6b8"} stroke="#33281d" strokeWidth={2} />
          : icon === "diya" ? <g><path d="M-20,-2 C-17,12 17,12 20,-2 Z" fill={lit ? "#c86a2c" : "#e3d6b8"} stroke="#33281d" strokeWidth={2} />
            {lit && <path d={`M0,-4 C-7,-12 -5,-22 0,${-30 * (1 + 0.08 * Math.sin(f * 0.8 + i))} C5,-22 7,-12 0,-4 Z`} fill="#ffb93a" stroke="#8a3412" strokeWidth={1.5} />}</g>
          : <circle r={13} fill={lit ? "#c0492a" : "#e3d6b8"} stroke="#33281d" strokeWidth={2} />}
      </g>;
    })}
  </g>;
};

// ---------- राशि-भविष्य ("yantra") pieces ----------
export const RASHI = ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"];
export const RASHI_COL = ["#d9483b", "#3f9a5b", "#e0b23a", "#c9d6e3", "#e8892f", "#6dbf8a", "#5b8fd6", "#a8355a", "#d4a017", "#7d8296", "#2fa3b5", "#8d6cc9"];
const BRASS = "#d6a756";

/** The rashi dial: engraved brass ring, 12 coloured sectors, the keyframed rashi turns to the top pointer. */
const Dial: React.FC<{ n: CNode; x: number; y: number; R: number; f: number }> = ({ n, x, y, R, f }) => {
  const tr = n.hiTrack ?? [[0, 0]];
  let k = tr[0][1];
  if (f > tr[0][0]) {
    k = tr[tr.length - 1][1];
    for (let i = 1; i < tr.length; i++) if (f < tr[i][0]) {
      const t = ease((f - tr[i - 1][0]) / Math.max(1, Math.min(40, tr[i][0] - tr[i - 1][0])));
      k = tr[i - 1][1] + (tr[i][1] - tr[i - 1][1]) * t; break;
    }
  }
  const rot = -30 * k;
  const top = ((Math.round(k) % 12) + 12) % 12;
  const settle = 1 - clamp(Math.abs(k - Math.round(k)) * 4);
  const ang = (i: number) => ((-90 + 30 * i + rot) * Math.PI) / 180;
  const arc = (r0: number, r1: number, a0: number, a1: number) => {
    const p = (r: number, a: number) => `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`;
    return `M${p(r0, a0)} L${p(r1, a0)} A${r1},${r1} 0 0 1 ${p(r1, a1)} L${p(r0, a1)} A${r0},${r0} 0 0 0 ${p(r0, a0)} Z`;
  };
  const d2r = Math.PI / 180;
  return <g transform={`translate(${x},${y})`}>
    <circle r={R * 1.32} fill="url(#ctglow)" opacity={0.18} />
    <circle r={R * 1.02} fill="#0b0d2a" stroke={BRASS} strokeWidth={R * 0.03} />
    {Array.from({ length: 72 }, (_, i) => {
      const a = ang(i / 6) - 15 * d2r, l = i % 6 === 0 ? 0.08 : 0.035;
      return <line key={"tk" + i} x1={R * (0.99 - l) * Math.cos(a)} y1={R * (0.99 - l) * Math.sin(a)} x2={R * 0.99 * Math.cos(a)} y2={R * 0.99 * Math.sin(a)} stroke={BRASS} strokeWidth={R * 0.006} opacity={0.8} />;
    })}
    {RASHI.map((nm, i) => {
      const a0 = ang(i) - 15 * d2r, a1 = ang(i) + 15 * d2r;
      const act = (n.lit ?? []).filter((l) => f >= l.at && (l.until == null || f < l.until));
      const L = act.find((l) => l.sign === i), grp = act.length > 0;
      const pop = L ? clamp((f - L.at) / 10) : 0;
      const on = !grp && i === top;
      const op = grp ? (L ? (L.tone === "care" ? 0.2 + 0.3 * pop : 0.2 + 0.7 * pop) : 0.1) : (on ? 0.35 + 0.55 * settle : 0.2);
      return <g key={"sc" + i}>
        <path d={arc(R * 0.56, R * 0.9, a0, a1)} fill={RASHI_COL[i]} opacity={op} stroke={BRASS} strokeWidth={R * 0.008} />
        {L && L.tone !== "care" && <path d={arc(R * 0.56, R * 0.9, a0, a1)} fill="none" stroke="#f3d28a" strokeWidth={R * 0.022} opacity={pop} />}
      </g>;
    })}
    {RASHI.map((nm, i) => {
      const a = ang(i), on = i === top;
      return <g key={"nm" + i}>
        <text x={R * 0.74 * Math.cos(a)} y={R * 0.74 * Math.sin(a) + R * 0.035} fontFamily={ROZHA} fontSize={R * (on ? 0.1 : 0.082)} fill={on ? "#fffaf0" : "#f3e4c0"} textAnchor="middle" opacity={on ? 1 : 0.85}>{nm}</text>
        <text x={R * 0.62 * Math.cos(a)} y={R * 0.62 * Math.sin(a) + R * 0.02} fontFamily={KALAM} fontWeight={700} fontSize={R * 0.05} fill={BRASS} textAnchor="middle" opacity={0.9}>{i + 1}</text>
      </g>;
    })}
    <circle r={R * 0.54} fill="#090b24" stroke={BRASS} strokeWidth={R * 0.012} />
    <circle r={R * 0.47} fill="none" stroke={BRASS} strokeWidth={R * 0.004} strokeDasharray={`${R * 0.01} ${R * 0.03}`} opacity={0.7} />
    {Array.from({ length: 27 }, (_, i) => { const a = (i * 360 / 27 + rot) * d2r; return <circle key={"nk" + i} cx={R * 0.5 * Math.cos(a)} cy={R * 0.5 * Math.sin(a)} r={R * 0.007} fill={BRASS} opacity={0.8} />; })}
    <text y={-R * 0.12} fontFamily={KALAM} fontWeight={700} fontSize={R * 0.06} fill={BRASS} textAnchor="middle">{n.pointer ?? "आपकी राशि"}</text>
    <text y={R * 0.06} fontFamily={ROZHA} fontSize={R * 0.17} fill={RASHI_COL[top]} textAnchor="middle" opacity={0.4 + 0.6 * settle}
      style={{ paintOrder: "stroke" }} stroke="#090b24" strokeWidth={R * 0.012}>{RASHI[top]}</text>
    <text y={R * 0.2} fontFamily={KALAM} fontWeight={700} fontSize={R * 0.055} fill="#f3e4c0" textAnchor="middle" opacity={0.7}>{`राशि ${top + 1}`}</text>
    {(n.planets ?? []).map((p, i) => {
      if ((p.at != null && f < p.at) || (p.until != null && f >= p.until)) return null;
      const same = (n.planets ?? []).filter((q) => q.sign === p.sign && !((q.at != null && f < q.at) || (q.until != null && f >= q.until))), k = same.indexOf(p);
      const a = ang(p.sign) + (k - (same.length - 1) / 2) * 12 * d2r, r = R * 1.15, s = R * 0.085;
      const pop = p.at != null ? outBack((f - p.at) / 14) : 1;
      return <g key={"pl" + i} transform={`translate(${r * Math.cos(a)},${r * Math.sin(a)}) scale(${pop})`}>
        {p.hot && <circle r={s * 2.2} fill="url(#ctglow)" opacity={0.7 + 0.2 * Math.sin(f * 0.15)} />}
        <circle r={s} fill="#e2b866" stroke="#7a5214" strokeWidth={s * 0.12} />
        <circle r={s * 0.78} fill="none" stroke="#9c6d22" strokeWidth={s * 0.05} />
        <text y={s * 0.36} fontFamily={ROZHA} fontSize={s * 1.0} fill="#3a2108" textAnchor="middle">{p.t}</text>
      </g>;
    })}
    <path d={`M0,${-R * 1.0} L${-R * 0.06},${-R * 1.13} L${R * 0.06},${-R * 1.13} Z`} fill={BRASS} stroke="#7a5214" strokeWidth={R * 0.006} />
  </g>;
};

/** Brass plaque banner (yantra look): dark glass, brass frame, Rozha title. Same 1080-wide box as Banner. */
const BrassBanner: React.FC<{ kicker: string; title: string; sub?: string; t: number; out: number }> = ({ kicker, title, sub, t, out }) => {
  const inP = ease(t / 12), w2 = clamp((t - 6) / 14), w3 = clamp((t - 16) / 12);
  return <g opacity={Math.min(inP, out)} transform={`translate(0,${24 - (1 - inP) * 40})`}>
    <rect x={70} y={0} width={940} height={sub ? 250 : 200} rx={26} fill="rgba(8,10,32,0.88)" stroke={BRASS} strokeWidth={3} />
    <rect x={84} y={14} width={912} height={sub ? 222 : 172} rx={18} fill="none" stroke={BRASS} strokeWidth={1} opacity={0.5} />
    {[100, 980].map((cx) => <circle key={cx} cx={cx} cy={30} r={6} fill={BRASS} />)}
    <text x={540} y={62} fontFamily={KALAM} fontWeight={700} fontSize={36} fill={BRASS} textAnchor="middle" letterSpacing={2}>{kicker}</text>
    <text x={540} y={150} fontFamily={ROZHA} fontSize={title.length > 18 ? 62 : title.length > 13 ? 74 : 88} fill="#f6ead0" textAnchor="middle" opacity={w2}>{title}</text>
    {sub && <text x={540} y={214} fontFamily={KALAM} fontWeight={700} fontSize={sub.length > 36 ? 32 : 38} fill="#e9bf6a" textAnchor="middle" opacity={w3}>{sub}</text>}
  </g>;
};

/** Palm-leaf (ताड़पत्र) card for scripture quotes, same 636×466 box as FactCard. */
const LeafCard: React.FC<{ card: Card; f: number; o0: number }> = ({ card, f, o0 }) => {
  const lines = card.lines ?? [];
  return <g>
    <rect x={-330} y={-200} width={660} height={420} rx={60} fill="rgba(0,0,0,0.35)" transform="translate(8,12)" />
    <rect x={-330} y={-200} width={660} height={420} rx={60} fill="#dcbd7f" stroke="#7a5214" strokeWidth={3} />
    {Array.from({ length: 13 }, (_, i) => <line key={i} x1={-300} x2={300} y1={-170 + i * 28} y2={-170 + i * 28} stroke="#b8935a" strokeWidth={1} opacity={0.45} />)}
    {[-250, 250].map((cx) => <circle key={cx} cx={cx} cy={10} r={11} fill="#2a1a08" stroke="#7a5214" strokeWidth={2} />)}
    {card.icon && <text x={0} y={-90} fontSize={86} textAnchor="middle" opacity={clamp((f - o0) / 10)}>{card.icon}</text>}
    {card.title && <text x={0} y={card.icon ? 0 : -60} fontFamily={ROZHA} fontSize={card.title.length > 16 ? 46 : 56} fill="#5a2a0c" textAnchor="middle" opacity={clamp((f - o0 - 6) / 10)}>{card.title}</text>}
    {lines.map((l, i) => <text key={i} x={0} y={(card.icon ? 60 : 0) + i * 48} fontFamily={KALAM} fontWeight={700} fontSize={l.length > 26 ? 31 : 36} fill="#3a2612" textAnchor="middle" opacity={clamp((f - o0 - 14 - i * 8) / 10)}>{l}</text>)}
  </g>;
};

export const calcCanvasTour = ({ props }: { props: CanvasTourProps }) => ({
  durationInFrames: Math.max(1, props.total ?? 1), width: props.size?.[0] ?? 1080, height: props.size?.[1] ?? 1920,
});
