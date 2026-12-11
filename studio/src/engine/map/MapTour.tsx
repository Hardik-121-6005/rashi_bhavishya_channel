/* MAP TOUR — a pencil-sketch map journey (portrait 1080×1920). The camera "drags" the paper map from place to place; at each
   place a pin drops, a hand-drawn circle rings it, the name is written in a banner and a small sketch card pops out of the
   pin and draws itself. Routes are drawn as dotted ink trails. Geometry: tools/scripts/map_geo.py (Natural Earth land +
   rivers, NO political borders). Props: videos/<…>/make_map.py. */
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadYatra } from "@remotion/google-fonts/YatraOne";
import { loadFont as loadKalam } from "@remotion/google-fonts/Kalam";
import { Captions } from "../captions";
import { Sketch, INK, OCHRE, MAROON, RIVER } from "./sketches";
import "./sketches_jyoti";
import "./sketches_shakti";

const { fontFamily: YATRA } = loadYatra("normal", { weights: ["400"], subsets: ["devanagari", "latin"] });
const { fontFamily: KALAM } = loadKalam("normal", { weights: ["400", "700"], subsets: ["devanagari", "latin"] });

const W = 1080, H = 1920;
const PAPER = "#ece1c8", LAND = "#f6eedb";

export type Place = { id: string; name: string; lat: number; lon: number; lab?: "l" | "r" | "t" | "b"; minZ?: number; forest?: boolean };
export type Stop = {
  id: string; place: string; z: number; ta: number; a: number; b: number; route?: boolean;
  kicker: string; title: string; today: string; sketch?: string; caption?: string; tally?: [number, number];
  stamps?: { t: string; f: number }[]; n?: number;
};
export type MapTourProps = {
  geo: { proj: { lon0: number; lat0: number; k: number }; land: string[]; rivers: { name: string; label: string | null; d: string; w: number; mid: [number, number] }[] };
  places: Place[]; stops: Stop[];
  intro: { title: string; sub: string; b: number; lat: number; lon: number; z: number; sketch?: string; caption?: string; a0?: number; kicker?: string };
  outro: { title: string; sub: string; ta: number; a: number; lat: number; lon: number; z: number; kicker?: string };
  total: number; audio?: string; lines?: any[]; captions?: any; hideBanner?: boolean;
  /** jyoti theme: light pillar at each place, diya markers, diya progress strip */
  jyoti?: boolean;
  /** "shakti" theme: Sudarshan chakra flash + a falling red flower that blooms into a lotus marker, lotus progress strip */
  theme?: "jyoti" | "shakti"; progress?: { label: string; n: number }; card?: { cy: number; scale: number }; focusY?: number;
};

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (t: number) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const outBack = (t: number) => { t = clamp(t); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// mountain ranges (lat, lon polylines) and how many rows of peaks each gets
const RANGES: { pts: [number, number][]; rows: number; step: number; size: number }[] = [
  { pts: [[35.8, 74.0], [34.6, 76.0], [33.2, 77.8], [31.8, 78.8], [30.9, 79.8], [30.0, 81.2], [29.2, 83.0], [28.3, 85.0], [27.9, 87.0], [27.9, 88.8], [27.8, 90.8], [28.0, 92.5], [28.4, 94.5], [28.8, 96.0]], rows: 3, step: 0.34, size: 1 },
  { pts: [[24.6, 72.7], [25.3, 73.6], [26.4, 74.6], [27.3, 75.9], [28.0, 76.4]], rows: 1, step: 0.42, size: 0.6 },
  { pts: [[23.4, 75.2], [23.9, 77.5], [24.3, 80.0], [24.6, 82.0]], rows: 1, step: 0.5, size: 0.55 },
  { pts: [[20.6, 73.6], [18.0, 73.7], [15.5, 74.3], [12.8, 75.5], [10.5, 77.0], [9.0, 77.3]], rows: 1, step: 0.45, size: 0.6 },
];

type Cam = { x: number; y: number; z: number; fy: number };

export const MapTour: React.FC<MapTourProps> = (P) => {
  const f = useCurrentFrame();
  const { lon0, lat0, k } = P.geo.proj;
  const CL = Math.cos((lat0 * Math.PI) / 180);
  const proj = (lat: number, lon: number): [number, number] => [(lon - lon0) * CL * k, (lat0 - lat) * k];
  const place = (id: string) => P.places.find((p) => p.id === id)!;
  const pxy = (id: string) => { const p = place(id); return proj(p.lat, p.lon); };

  // ---------- camera ----------
  const [ix, iy] = proj(P.intro.lat, P.intro.lon);
  const introCam: Cam = { x: ix, y: iy, z: P.intro.z, fy: 1000 };
  const targets: { ta: number; a: number; hold: number; cam: Cam }[] = P.stops.map((s, i) => {
    const [x, y] = pxy(s.place);
    const next = i + 1 < P.stops.length ? P.stops[i + 1].ta : P.outro.ta;
    return { ta: s.ta, a: s.a, hold: next, cam: { x, y, z: s.z, fy: P.focusY ?? 1150 } };
  });
  const [ox, oy] = proj(P.outro.lat, P.outro.lon);
  targets.push({ ta: P.outro.ta, a: P.outro.a, hold: P.total * 3, cam: { x: ox, y: oy, z: P.outro.z, fy: 1040 } });
  const drift = (c: Cam, from: number, to: number): Cam => ({ ...c, z: c.z * (1 + 0.07 * clamp((f - from) / Math.max(1, to - from))) });
  const endOf = (i: number): Cam => (i < 0 ? drift(introCam, 0, targets[0].ta) : { ...targets[i].cam, z: targets[i].cam.z * (1 + 0.07 * clamp((targets[i].hold - targets[i].a) / Math.max(1, targets[i].hold - targets[i].a))) });
  let cam: Cam = drift(introCam, 0, targets[0].ta);
  let travel = -1, travelS = 0;
  for (let i = 0; i < targets.length; i++) {
    const t = targets[i];
    if (f < t.ta) break;
    if (f < t.a) {
      const A = endOf(i - 1), B = t.cam;
      const s = ease((f - t.ta) / (t.a - t.ta));
      const dist = Math.hypot(B.x - A.x, B.y - A.y);
      const zNeed = (W * 0.62) / Math.max(1, dist);
      const lo = Math.min(Math.log(A.z), Math.log(B.z));
      const dip = Math.max(0, lo - Math.log(zNeed));
      const lz = Math.log(A.z) + (Math.log(B.z) - Math.log(A.z)) * s - dip * Math.sin(Math.PI * s);
      cam = { x: A.x + (B.x - A.x) * s, y: A.y + (B.y - A.y) * s, z: Math.exp(lz), fy: A.fy + (B.fy - A.fy) * s };
      travel = i; travelS = s;
    } else cam = drift(t.cam, t.a, t.hold);
  }
  const toS = (x: number, y: number): [number, number] => [(x - cam.x) * cam.z + W / 2, (y - cam.y) * cam.z + cam.fy];
  const worldT = `translate(${W / 2},${cam.fy}) scale(${cam.z}) translate(${-cam.x},${-cam.y})`;

  // intro: the coastline draws itself
  const coastP = clamp(f / 75), fillP = clamp((f - 30) / 40), riverP = clamp((f - 45) / 50), mtnP = clamp((f - 60) / 40);

  // ---------- routes (screen space) ----------
  const mainStops = P.stops.filter((s) => s.route);
  const routes: { pts: [number, number][]; p: number; cur: boolean }[] = [];
  let prevPlace: string | null = null;
  for (const s of P.stops) {
    if (s.route && prevPlace && prevPlace !== s.place) {
      const ti = P.stops.indexOf(s);
      let p = 0;
      if (f >= s.a) p = 1; else if (travel === ti) p = travelS;
      if (p > 0) {
        const [ax, ay] = pxy(prevPlace), [bx, by] = pxy(s.place);
        const mx = (ax + bx) / 2, my = (ay + by) / 2, dx = bx - ax, dy = by - ay;
        const cx = mx - dy * 0.22, cy = my + dx * 0.22;
        const pts: [number, number][] = [];
        const N = 60;
        for (let j = 0; j <= Math.round(N * p); j++) {
          const t = j / N;
          const x = (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * cx + t * t * bx, y = (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * cy + t * t * by;
          pts.push(toS(x, y));
        }
        routes.push({ pts, p, cur: p < 1 || f < s.a + 30 });
      }
    }
    if (s.route || !prevPlace) prevPlace = s.place;
    if (f < s.a) break;
  }
  void mainStops;

  // ---------- current stop ----------
  let si = -1;
  for (let i = 0; i < P.stops.length; i++) if (f >= P.stops[i].a) si = i;
  const cur = si >= 0 && f < (si + 1 < P.stops.length ? P.stops[si + 1].ta : P.outro.ta) ? P.stops[si] : null;
  const visited = new Set(P.stops.filter((s) => f >= s.a).map((s) => s.place));

  // ---------- banner ----------
  let banner: { kicker: string; title: string; today: string; t: number; out: number } | null = null;
  if (f < P.intro.b + 8) banner = { kicker: P.intro.kicker ?? "कथाज्ञान · नक्शे पर कथा", title: P.intro.title, today: P.intro.sub, t: f - 12, out: clamp((P.intro.b + 8 - f) / 8) };
  else if (cur) {
    const end = si + 1 < P.stops.length ? P.stops[si + 1].ta : P.outro.ta;
    banner = { kicker: cur.kicker, title: cur.title, today: cur.today, t: f - cur.a, out: clamp((end - f) / 8) };
  } else if (f >= P.outro.a - 10) banner = { kicker: P.outro.kicker ?? "महाभारत यात्रा", title: P.outro.title, today: P.outro.sub, t: f - P.outro.a + 10, out: 1 };

  return <AbsoluteFill style={{ background: PAPER }}>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <pattern id="seaHatch" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)">
          <line x1="0" y1="8" x2="16" y2="8" stroke="rgba(75,111,138,0.16)" strokeWidth="1.3" />
        </pattern>
        <filter id="grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" />
          <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0 0.12  0 0 0 0.55 -0.12" />
        </filter>
        <filter id="rough" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" />
        </filter>
        <radialGradient id="vig" cx="50%" cy="50%" r="75%">
          <stop offset="55%" stopColor="rgba(90,60,25,0)" />
          <stop offset="100%" stopColor="rgba(90,55,20,0.55)" />
        </radialGradient>
        <radialGradient id="jglow"><stop offset="0%" stopColor="rgba(255,214,110,0.95)" /><stop offset="45%" stopColor="rgba(255,180,60,0.45)" /><stop offset="100%" stopColor="rgba(255,170,50,0)" /></radialGradient>
        <radialGradient id="sglow"><stop offset="0%" stopColor="rgba(255,120,110,0.85)" /><stop offset="45%" stopColor="rgba(235,70,70,0.35)" /><stop offset="100%" stopColor="rgba(220,60,60,0)" /></radialGradient>
        <linearGradient id="jbeam" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stopColor="rgba(255,190,70,0.85)" /><stop offset="70%" stopColor="rgba(255,215,120,0.35)" /><stop offset="100%" stopColor="rgba(255,230,160,0)" /></linearGradient>
        <clipPath id="landClip" clipPathUnits="userSpaceOnUse">{P.geo.land.map((d, i) => <path key={i} d={d} />)}</clipPath>
      </defs>
      <rect width={W} height={H} fill="url(#seaHatch)" />

      {/* ---------- world (moves with the camera) ---------- */}
      <g transform={worldT}>
        {/* water lines along the coast */}
        <g opacity={fillP}>
          {[46, 32, 18].map((w, j) => <g key={j}>
            {P.geo.land.map((d, i) => <path key={i} d={d} fill="none" stroke="rgba(75,111,138,0.42)" strokeWidth={w} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />)}
            {P.geo.land.map((d, i) => <path key={"p" + i} d={d} fill="none" stroke={PAPER} strokeWidth={w - 2.4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />)}
          </g>)}
        </g>
        {P.geo.land.map((d, i) => <path key={i} d={d} fill={LAND} opacity={fillP} />)}
        <g clipPath="url(#landClip)" opacity={fillP * 0.8}>
          {P.geo.land.map((d, i) => <path key={i} d={d} fill="none" stroke="rgba(170,120,60,0.28)" strokeWidth={16} vectorEffect="non-scaling-stroke" />)}
        </g>
        {P.geo.land.map((d, i) => <path key={i} d={d} fill="none" stroke={INK} strokeWidth={2.3} vectorEffect="non-scaling-stroke" strokeLinejoin="round"
          pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - coastP} />)}
        <g transform={`translate(${1.6 / cam.z},${1.2 / cam.z})`} opacity={0.45 * fillP}>
          {P.geo.land.map((d, i) => <path key={i} d={d} fill="none" stroke={INK} strokeWidth={0.9} vectorEffect="non-scaling-stroke" />)}
        </g>
        {P.geo.rivers.map((r, i) => <path key={i} d={r.d} fill="none" stroke={RIVER} strokeWidth={r.w * 1.3} vectorEffect="non-scaling-stroke"
          strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - riverP} opacity={0.85} />)}
      </g>

      {/* ---------- mountains, forests, labels (screen space, sized by zoom) ---------- */}
      <g opacity={mtnP}>
        {RANGES.flatMap((R, ri) => {
          const out: React.ReactNode[] = [];
          let idx = 0;
          for (let s = 0; s < R.pts.length - 1; s++) {
            const [la0, lo0] = R.pts[s], [la1, lo1] = R.pts[s + 1];
            const len = Math.hypot(la1 - la0, lo1 - lo0), n = Math.max(1, Math.round(len / R.step));
            for (let j = 0; j < n; j++) for (let row = 0; row < R.rows; row++) {
              idx++;
              const t = (j + rnd(ri * 1000 + idx) * 0.6) / n;
              const la = la0 + (la1 - la0) * t + row * 0.55 + (rnd(idx + 7) - 0.5) * 0.25, lo = lo0 + (lo1 - lo0) * t + (rnd(idx + 3) - 0.5) * 0.25 - row * 0.15;
              const [wx, wy] = proj(la, lo);
              const [x, y] = toS(wx, wy);
              const sz = clamp(cam.z * 13 * R.size * (0.8 + rnd(idx) * 0.5), 7, 64);
              if (x < -80 || x > W + 80 || y < -80 || y > H + 80) continue;
              out.push(<g key={`${ri}-${idx}`} transform={`translate(${x.toFixed(1)},${y.toFixed(1)})`}>
                <path d={`M${-sz},0 L${-sz * 0.15},${-sz * 1.15} L${sz},0`} fill={LAND} stroke={INK} strokeWidth={clamp(sz / 18, 0.8, 2.2)} strokeLinejoin="round" />
                {sz > 14 && <path d={`M${-sz * 0.02},${-sz * 0.95} L${sz * 0.38},${-sz * 0.18} M${sz * 0.14},${-sz * 0.75} L${sz * 0.6},${-sz * 0.12} M${sz * 0.3},${-sz * 0.55} L${sz * 0.8},${-sz * 0.08}`} stroke={INK} strokeWidth={clamp(sz / 30, 0.6, 1.4)} opacity={0.65} />}
                {sz > 22 && ri === 0 && <path d={`M${-sz * 0.42},${-sz * 0.62} L${-sz * 0.15},${-sz * 1.15} L${sz * 0.22},${-sz * 0.85}`} fill="none" stroke={INK} strokeWidth={1.2} />}
              </g>);
            }
          }
          return out;
        })}
        {/* forest of the vanvas */}
        {P.places.filter((p) => p.forest && visitedOrNow(p.id)).flatMap((p) => {
          const [cx, cy] = pxy(p.id);
          return Array.from({ length: 26 }, (_, i) => {
            const a = rnd(i + 50) * Math.PI * 2, r = Math.sqrt(rnd(i + 90)) * 22;
            const [x, y] = toS(cx + Math.cos(a) * r * 1.3, cy + Math.sin(a) * r);
            const sz = clamp(cam.z * 2.4 * (0.8 + rnd(i) * 0.4), 4, 26);
            const grow = clamp((f - (P.stops.find((s) => s.place === p.id)?.a ?? 0) - i * 0.8) / 10);
            return <g key={p.id + i} transform={`translate(${x},${y}) scale(${grow})`}>
              <path d={`M0,0 L0,${-sz * 0.4} M${-sz * 0.45},${-sz * 0.4} L0,${-sz * 1.4} L${sz * 0.45},${-sz * 0.4} Z`} fill="rgba(110,130,70,0.35)" stroke={INK} strokeWidth={1.2} strokeLinejoin="round" />
            </g>;
          });
        })}
        {/* sea / range labels */}
        {[["अरब सागर", 17.5, 65.5, 1], ["बंगाल की खाड़ी", 16.5, 88.5, 1], ["हिमालय", 32.2, 82.2, 1.1]].map(([t, la, lo, s]: any, i) => {
          const [x, y] = toS(...proj(la, lo));
          const fs = clamp(cam.z * 70 * s, 22, 120);
          return <text key={i} x={x} y={y} fontFamily={KALAM} fontSize={fs} fill={i === 2 ? "rgba(51,40,29,0.55)" : "rgba(75,111,138,0.75)"} textAnchor="middle" letterSpacing={fs * 0.12}>{t}</text>;
        })}
        {P.geo.rivers.filter((r) => r.label).map((r, i) => {
          const [x, y] = toS(r.mid[0], r.mid[1]);
          const fs = clamp(cam.z * 12, 0, 40);
          if (fs < 16) return null;
          return <text key={i} x={x + 10} y={y - 8} fontFamily={KALAM} fontSize={fs} fill={RIVER} opacity={0.9} style={{ paintOrder: "stroke" }} stroke={LAND} strokeWidth={5}>{r.label}</text>;
        })}
        <Compass x={toS(...proj(12.5, 64.0))[0]} y={toS(...proj(12.5, 64.0))[1]} s={clamp(cam.z * 0.5, 0.25, 1.4)} />
      </g>

      {/* ---------- routes ---------- */}
      <g filter="url(#rough)">
        {routes.map((r, i) => r.pts.length > 1 && <g key={i}>
          <polyline points={r.pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={OCHRE} strokeWidth={r.cur ? 5 : 3.6} strokeDasharray="2 11" strokeLinecap="round" opacity={r.cur ? 1 : 0.75} />
          {r.p < 1 && <circle cx={r.pts[r.pts.length - 1][0]} cy={r.pts[r.pts.length - 1][1]} r={9} fill={OCHRE} />}
        </g>)}
      </g>

      {/* ---------- place markers ---------- */}
      {P.places.map((p) => {
        if (!visited.has(p.id)) return null;
        const [x, y] = toS(...pxy(p.id));
        if (x < -100 || x > W + 100 || y < -100 || y > H + 100) return null;
        const isCur = cur?.place === p.id;
        const first = P.stops.find((s) => s.place === p.id)!;
        const t = f - (isCur ? cur!.a : first.a);
        const [cx0, cy0] = cur ? toS(...pxy(cur.place)) : [-9999, -9999];
        const near = !isCur && Math.hypot(x - cx0, y - cy0) < 150;
        const showLab = isCur || (cam.z >= (p.minZ ?? 0) && !near);
        const fs = isCur ? 44 : 32;
        const off = isCur ? 96 : 20;
        const lx = p.lab === "l" ? x - off : p.lab === "r" ? x + off : x;
        const ly = p.lab === "t" ? y - off - 10 : p.lab === "b" ? y + off + fs * 0.8 : y + fs * 0.32;
        const anchor = p.lab === "l" ? "end" : p.lab === "r" ? "start" : "middle";
        return <g key={p.id}>
          {P.theme === "shakti" ? <Shakti x={x} y={y} t={t} f={f} cur={isCur} /> : (P.jyoti || P.theme === "jyoti") ? <Jyoti x={x} y={y} t={t} f={f} cur={isCur} /> : isCur ? <Pin x={x} y={y} t={t} /> : <g>
            <circle cx={x} cy={y} r={8} fill={OCHRE} stroke={INK} strokeWidth={2} />
            <circle cx={x} cy={y} r={14} fill="none" stroke={INK} strokeWidth={1.2} opacity={0.6} />
          </g>}
          {showLab && <text x={lx} y={ly} fontFamily={KALAM} fontWeight={700} fontSize={fs} fill={isCur ? MAROON : INK} textAnchor={anchor}
            style={{ paintOrder: "stroke" }} stroke={LAND} strokeWidth={isCur ? 10 : 7} strokeLinejoin="round" opacity={isCur ? clamp((t - 14) / 10) : 1}>{p.name}</text>}
        </g>;
      })}

      {/* ---------- sketch card ---------- */}
      {cur && cur.sketch && (() => {
        const end = si + 1 < P.stops.length ? P.stops[si + 1].ta : P.outro.ta;
        const [px, py] = toS(...pxy(cur.place));
        const o0 = cur.a + 22;
        const open = outBack((f - o0) / 14), close = clamp((end - 4 - f) / 9);
        const s = Math.min(open, ease(close));
        if (s <= 0.01) return null;
        const cx = 540, cy = P.card?.cy ?? 700, cs = P.card?.scale ?? 1;
        const draw = clamp((f - o0 - 8) / 70);
        return <g opacity={clamp(s * 1.5)}>
          <line x1={cx} y1={cy + 236 * cs} x2={px} y2={py - (P.jyoti || P.theme ? 40 : 52)} stroke={INK} strokeWidth={2.4} strokeDasharray="3 9" strokeLinecap="round" opacity={clamp(s)} />
          <g transform={`translate(${px},${py}) scale(${s}) translate(${-px},${-py}) translate(${cx},${cy}) scale(${cs}) rotate(-1.6)`}>
            <rect x={-318} y={-226} width={636} height={466} fill="rgba(60,40,15,0.25)" transform="translate(10,14)" rx={6} />
            <rect x={-318} y={-226} width={636} height={466} fill="#f8f1df" stroke={INK} strokeWidth={2.6} rx={6} filter="url(#rough)" />
            <rect x={-304} y={-212} width={608} height={438} fill="none" stroke={INK} strokeWidth={1.1} opacity={0.5} rx={4} />
            <rect x={-60} y={-244} width={120} height={36} fill="rgba(226,200,140,0.75)" transform="rotate(3)" />
            <g transform="translate(-280,-200)" filter="url(#rough)"><Sketch name={cur.sketch} p={draw} font={KALAM} /></g>
            {cur.tally && <Tally f={f} from={cur.tally[0]} to={cur.tally[1]} />}
            <text x={0} y={202} fontFamily={KALAM} fontWeight={700} fontSize={40} fill={MAROON} textAnchor="middle" opacity={clamp((f - o0 - 30) / 12)}>{cur.caption}</text>
            {(cur.stamps ?? []).map((st, k) => <Stamp key={k} t={st.t} f={f - st.f} x={k % 2 === 0 ? 205 : 190} y={k % 2 === 0 ? -214 : 262} rot={k % 2 === 0 ? 7 : -5} />)}
          </g>
        </g>;
      })()}

      {/* ---------- top banner ---------- */}
      {P.intro.sketch && f < P.intro.b + 6 && (() => {
        const o0 = P.intro.a0 ?? 40;
        const s = Math.min(outBack((f - o0) / 14), ease(clamp((P.intro.b + 4 - f) / 9)));
        if (s <= 0.01) return null;
        const cy = P.card?.cy ?? 700, cs = P.card?.scale ?? 1;
        return <g opacity={clamp(s * 1.5)} transform={`translate(540,${cy}) scale(${s * cs}) rotate(-1.6)`}>
          <rect x={-318} y={-226} width={636} height={466} fill="rgba(60,40,15,0.25)" transform="translate(10,14)" rx={6} />
          <rect x={-318} y={-226} width={636} height={466} fill="#f8f1df" stroke={INK} strokeWidth={2.6} rx={6} filter="url(#rough)" />
          <rect x={-304} y={-212} width={608} height={438} fill="none" stroke={INK} strokeWidth={1.1} opacity={0.5} rx={4} />
          <rect x={-60} y={-244} width={120} height={36} fill="rgba(226,200,140,0.75)" transform="rotate(3)" />
          <g transform="translate(-280,-200)" filter="url(#rough)"><Sketch name={P.intro.sketch} p={clamp((f - o0 - 8) / 80)} font={KALAM} /></g>
          <text x={0} y={202} fontFamily={KALAM} fontWeight={700} fontSize={40} fill={MAROON} textAnchor="middle" opacity={clamp((f - o0 - 40) / 12)}>{P.intro.caption}</text>
        </g>;
      })()}
      {banner && !P.hideBanner && <Banner {...banner} />}
      {P.progress && <Progress f={f} n={P.progress.n} label={P.progress.label} done={P.stops.filter((s) => f >= s.a && s.n).map((s) => s.n!)} curN={cur?.n} icon={P.theme === "shakti" ? "lotus" : "diya"} show={clamp((f - (P.intro.b - 20)) / 15)} />}

      {/* ---------- paper finish ---------- */}
      <rect width={W} height={H} fill="url(#vig)" />
      <rect width={W} height={H} filter="url(#grain)" opacity={0.55} style={{ mixBlendMode: "multiply" }} />
    </svg>
    {P.lines && P.captions && <Captions lines={P.lines} cfg={P.captions} />}
    {P.audio ? <Audio src={staticFile(P.audio)} /> : null}
  </AbsoluteFill>;

  function visitedOrNow(id: string) { return P.stops.some((s) => s.place === id && f >= s.a); }
};

const Pin: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const drop = outBack(t / 12);
  const yy = y - (1 - clamp(t / 10)) * 160;
  const ring = clamp((t - 6) / 20);
  // hand-drawn circle: 1.15 turns with a little wobble
  const pts: string[] = [];
  for (let i = 0; i <= 80; i++) {
    const a = -2.2 + (i / 80) * Math.PI * 2 * 1.15, r = 74 + Math.sin(i * 0.31) * 4 + i * 0.12;
    pts.push(`${(x + r * Math.cos(a) * 1.12).toFixed(1)},${(y + r * Math.sin(a) * 0.88).toFixed(1)}`);
  }
  return <g>
    <ellipse cx={x} cy={y + 4} rx={18 * drop} ry={6 * drop} fill="rgba(40,25,10,0.3)" />
    <polyline points={pts.join(" ")} fill="none" stroke={MAROON} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ring} filter="url(#rough)" />
    {t > 8 && t < 40 && <circle cx={x} cy={y} r={20 + (t - 8) * 3} fill="none" stroke={OCHRE} strokeWidth={3} opacity={1 - (t - 8) / 32} />}
    <g transform={`translate(${x},${yy}) scale(${0.6 + 0.4 * drop})`}>
      <path d="M0,0 C-8,-16 -24,-28 -24,-46 C-24,-60 -13,-70 0,-70 C13,-70 24,-60 24,-46 C24,-28 8,-16 0,0 Z" fill="#c0492a" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <circle cx={0} cy={-46} r={9} fill="#f8f1df" stroke={INK} strokeWidth={2} />
    </g>
  </g>;
};

const Banner: React.FC<{ kicker: string; title: string; today: string; t: number; out: number }> = ({ kicker, title, today, t, out }) => {
  const inP = ease(t / 12);
  const w1 = clamp((t - 4) / 10), w2 = clamp((t - 10) / 16), w3 = clamp((t - 22) / 14);
  const y = 64 - (1 - inP) * 50;
  return <g opacity={Math.min(inP, out)} transform={`translate(0,${y})`}>
    <defs>
      <clipPath id="bw1"><rect x={0} y={0} width={1080 * w1} height={400} /></clipPath>
      <clipPath id="bw2"><rect x={540 - 540 * w2} y={0} width={1080 * w2} height={400} /></clipPath>
      <clipPath id="bw3"><rect x={0} y={0} width={1080 * w3} height={400} /></clipPath>
    </defs>
    <path d="M70,12 L1012,4 L1006,40 L1016,90 L1004,150 L1014,206 L1008,262 L66,270 L74,210 L62,150 L72,90 L64,40 Z" fill="#f8f1df" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" filter="url(#rough)" />
    <path d="M70,12 L1012,4 L1006,40 L1016,90 L1004,150 L1014,206 L1008,262 L66,270 L74,210 L62,150 L72,90 L64,40 Z" fill="none" stroke="rgba(160,110,50,0.35)" strokeWidth={18} />
    <rect x={140} y={-14} width={110} height={34} fill="rgba(226,200,140,0.8)" transform="rotate(-4,195,3)" />
    <rect x={830} y={-12} width={110} height={34} fill="rgba(226,200,140,0.8)" transform="rotate(5,885,5)" />
    <g clipPath="url(#bw1)"><text x={540} y={70} fontFamily={YATRA} fontSize={40} fill={OCHRE} textAnchor="middle" letterSpacing={1}>{kicker}</text></g>
    <g clipPath="url(#bw2)"><text x={540} y={170} fontFamily={YATRA} fontSize={title.length > 14 ? 76 : 96} fill={MAROON} textAnchor="middle">{title}</text>
      <path d="M300,192 C420,184 660,198 780,186" fill="none" stroke={MAROON} strokeWidth={3.4} strokeLinecap="round" filter="url(#rough)" /></g>
    <g clipPath="url(#bw3)"><text x={540} y={240} fontFamily={KALAM} fontSize={38} fill={INK} textAnchor="middle">{today}</text></g>
  </g>;
};

const Tally: React.FC<{ f: number; from: number; to: number }> = ({ f, from, to }) => {
  const n = Math.round(18 * clamp((f - from) / Math.max(1, to - from)));
  const marks: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const g = Math.floor(i / 5), j = i % 5, x0 = -290 + g * 64;
    marks.push(j < 4 ? <line key={i} x1={x0 + j * 12} y1={-196} x2={x0 + j * 12 + 2} y2={-152} stroke={MAROON} strokeWidth={3.4} strokeLinecap="round" />
      : <line key={i} x1={x0 - 6} y1={-160} x2={x0 + 44} y2={-190} stroke={MAROON} strokeWidth={3.4} strokeLinecap="round" />);
  }
  return <g filter="url(#rough)">{marks}
    <text x={-290 + 4 * 64 + 6} y={-160} fontFamily={YATRA} fontSize={44} fill={MAROON}>{n > 0 ? `दिन ${n}` : ""}</text></g>;
};

const Compass: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={0.8}>
    <circle r={70} fill="none" stroke={INK} strokeWidth={1.6} />
    <circle r={58} fill="none" stroke={INK} strokeWidth={0.8} strokeDasharray="3 5" />
    <path d="M0,-92 L14,0 L0,92 L-14,0 Z M-92,0 L0,14 L92,0 L0,-14 Z" fill={LAND} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
    <path d="M0,-92 L14,0 L0,0 Z M92,0 L0,14 L0,0 Z M0,92 L-14,0 L0,0 Z M-92,0 L0,-14 L0,0 Z" fill={INK} opacity={0.7} />
    <text y={-104} fontFamily={KALAM} fontWeight={700} fontSize={30} fill={MAROON} textAnchor="middle">उ</text>
  </g>
);

/** Jyotirlinga marker: on arrival a pillar of light rises from the place, then it settles into a small lit diya. */
const Jyoti: React.FC<{ x: number; y: number; t: number; f: number; cur: boolean }> = ({ x, y, t, f, cur }) => {
  const rise = cur ? ease(t / 16) : 1;
  const beam = cur ? clamp(t / 10) * (1 - 0.7 * clamp((t - 40) / 30)) : 0;
  const ring = cur ? clamp((t - 4) / 22) : 1;
  const flick = 1 + 0.08 * Math.sin(f * 0.7) + 0.05 * Math.sin(f * 1.9);
  const sc = cur ? 1.25 : 0.62;
  const pts: string[] = [];
  for (let i = 0; i <= 80; i++) {
    const a = -2.2 + (i / 80) * Math.PI * 2 * 1.15, r = 78 + Math.sin(i * 0.31) * 4 + i * 0.12;
    pts.push(`${(x + r * Math.cos(a) * 1.12).toFixed(1)},${(y + r * Math.sin(a) * 0.88).toFixed(1)}`);
  }
  return <g>
    <circle cx={x} cy={y - 10 * sc} r={(cur ? 120 : 34) * (0.9 + 0.1 * flick)} fill="url(#jglow)" opacity={cur ? 0.9 : 0.75} />
    {beam > 0 && <g opacity={beam}>
      <rect x={x - 46} y={y - 900 * rise} width={92} height={900 * rise} fill="url(#jbeam)" />
      <rect x={x - 12} y={y - 900 * rise} width={24} height={900 * rise} fill="rgba(255,250,225,0.85)" />
      {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2 + f * 0.01; return <line key={i} x1={x + Math.cos(a) * 40} y1={y - 20 + Math.sin(a) * 40} x2={x + Math.cos(a) * 150} y2={y - 20 + Math.sin(a) * 150} stroke="rgba(240,170,40,0.55)" strokeWidth={4} strokeLinecap="round" />; })}
    </g>}
    {cur && <polyline points={pts.join(" ")} fill="none" stroke={MAROON} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ring} filter="url(#rough)" />}
    <g transform={`translate(${x},${y}) scale(${sc * (cur ? 0.6 + 0.4 * outBack(t / 12) : 1)})`}>
      <path d="M-30,-6 C-26,14 26,14 30,-6 Z" fill="#c86a2c" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <path d="M-30,-6 L30,-6" stroke={INK} strokeWidth={3} />
      <path d={`M0,-8 C-10,-20 -8,-34 0,${-48 * flick} C8,-34 10,-20 0,-8 Z`} fill="#ffb93a" stroke="#8a3412" strokeWidth={2} />
      <path d={`M0,-12 C-4,-20 -3,-28 0,${-36 * flick} C3,-28 4,-20 0,-12 Z`} fill="#fff4c8" />
    </g>
  </g>;
};

/** Front-view lotus, origin = bottom centre of the petals. */
const Lotus: React.FC<{ lit: boolean }> = ({ lit }) => {
  const pf = lit ? "#e0566c" : "#e8dcc2", pi = lit ? "#f6a9b5" : "#efe6d2", sw = lit ? 2.6 : 2;
  return <g strokeLinejoin="round" stroke={INK} strokeWidth={sw}>
    <path d="M-4,-2 C-24,-2 -42,-14 -46,-26 C-30,-28 -12,-16 -4,-2 Z M4,-2 C24,-2 42,-14 46,-26 C30,-28 12,-16 4,-2 Z" fill={pf} />
    <path d="M-2,-4 C-20,-12 -32,-32 -30,-46 C-14,-40 -4,-24 -2,-4 Z M2,-4 C20,-12 32,-32 30,-46 C14,-40 4,-24 2,-4 Z" fill={pf} />
    <path d="M0,-4 C-13,-20 -11,-40 0,-54 C11,-40 13,-20 0,-4 Z" fill={pi} />
    <path d="M-34,0 C-22,10 22,10 34,0 Z" fill={lit ? "#5f8a4a" : "#ddd2b6"} />
    {lit && <circle cx={0} cy={-24} r={4.5} fill="#b3121f" stroke="none" />}
  </g>;
};

/** Shakti Peeth marker: the Sudarshan chakra flashes in, a glowing red flower falls onto the place and bursts into
 *  petals, then a lotus with a kumkum bindu stays. Visited places keep a small glowing lotus. */
const Shakti: React.FC<{ x: number; y: number; t: number; f: number; cur: boolean }> = ({ x, y, t, f, cur }) => {
  const sc = cur ? 1.3 : 0.6;
  const pulse = 1 + 0.06 * Math.sin(f * 0.25);
  const ring = cur ? clamp((t - 18) / 22) : 1;
  const pts: string[] = [];
  for (let i = 0; i <= 80; i++) {
    const a = -2.2 + (i / 80) * Math.PI * 2 * 1.15, r = 82 + Math.sin(i * 0.31) * 4 + i * 0.12;
    pts.push(`${(x + r * Math.cos(a) * 1.12).toFixed(1)},${(y + r * Math.sin(a) * 0.88).toFixed(1)}`);
  }
  // chakra: drops in spinning, fades after the flower lands
  const cIn = ease(clamp(t / 14)), cOut = 1 - clamp((t - 22) / 14);
  const cy = y - 420 + 260 * cIn, rot = t * 24;
  // flower falls t 8 → 20, burst t 20 → 44
  const fall = clamp((t - 8) / 12), fy = y - 260 * (1 - ease(fall));
  const burst = clamp((t - 20) / 24);
  const bloom = cur ? outBack((t - 20) / 14) : 1;
  return <g>
    <circle cx={x} cy={y - 18 * sc} r={(cur ? 150 : 40) * pulse} fill="url(#sglow)" opacity={cur ? 0.9 * clamp((t - 18) / 10) : 0.75} />
    {cur && cOut > 0 && t >= 0 && <g transform={`translate(${x},${cy}) rotate(${rot}) scale(1.7)`} opacity={cOut * clamp(t / 4)}>
      <circle r={64} fill="url(#jglow)" />
      <circle r={40} fill="rgba(255,214,110,0.35)" stroke="#a8741a" strokeWidth={4} />
      <circle r={12} fill="#f3c24f" stroke="#a8741a" strokeWidth={3} />
      {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <g key={i}>
        <line x1={Math.cos(a) * 12} y1={Math.sin(a) * 12} x2={Math.cos(a) * 40} y2={Math.sin(a) * 40} stroke="#a8741a" strokeWidth={3} />
        <path d={`M${Math.cos(a - 0.12) * 40},${Math.sin(a - 0.12) * 40} L${Math.cos(a) * 54},${Math.sin(a) * 54} L${Math.cos(a + 0.12) * 40},${Math.sin(a + 0.12) * 40} Z`} fill="#f3c24f" stroke="#a8741a" strokeWidth={2} />
      </g>; })}
    </g>}
    {cur && t >= 8 && fall < 1 && <rect x={x - 10} y={fy - 120} width={20} height={120} fill="url(#jbeam)" opacity={0.8} transform={`rotate(180,${x},${fy - 60})`} />}
    {cur && t >= 8 && fall < 1 && <g transform={`translate(${x},${fy}) rotate(${Math.sin(t * 0.5) * 18}) scale(1.8)`}>
      <circle r={34} fill="url(#sglow)" />
      <path d="M0,-22 C14,-10 14,10 0,22 C-14,10 -14,-10 0,-22 Z" fill="#d93a4a" stroke={INK} strokeWidth={2.4} />
    </g>}
    {cur && burst > 0 && burst < 1 && Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2 + 0.3, d = 30 + 150 * ease(burst);
      return <path key={i} transform={`translate(${x + Math.cos(a) * d * 1.3},${y - 20 + Math.sin(a) * d + 40 * burst * burst}) rotate(${(a * 180) / Math.PI + t * 6}) scale(1.7)`}
        d="M0,-10 C7,-4 7,4 0,10 C-7,4 -7,-4 0,-10 Z" fill={i % 2 ? "#e0566c" : "#f08a3c"} stroke={INK} strokeWidth={1.4} opacity={1 - burst} />;
    })}
    {cur && t > 20 && t < 60 && <circle cx={x} cy={y - 10} r={30 + (t - 20) * 4} fill="none" stroke="#c0392b" strokeWidth={3} opacity={1 - (t - 20) / 40} />}
    {cur && <polyline points={pts.join(" ")} fill="none" stroke={MAROON} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ring} filter="url(#rough)" />}
    {(!cur || t >= 18) && <g transform={`translate(${x},${y + 6}) scale(${sc * clamp(bloom, 0, 1.3)})`}><Lotus lit /></g>}
  </g>;
};

/** A rubber stamp that thumps onto the card. */
const Stamp: React.FC<{ t: string; f: number; x: number; y: number; rot: number }> = ({ t, f, x, y, rot }) => {
  if (f < 0) return null;
  const p = clamp(f / 7), s = 1.7 - 0.7 * ease(p);
  const w = 34 + t.length * 21;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={clamp(f / 4) * 0.92} filter="url(#rough)">
    <rect x={-w / 2} y={-34} width={w} height={68} rx={10} fill="rgba(248,241,223,0.82)" stroke={MAROON} strokeWidth={4} />
    <rect x={-w / 2 + 7} y={-27} width={w - 14} height={54} rx={7} fill="none" stroke={MAROON} strokeWidth={1.6} />
    <text x={0} y={12} fontFamily={YATRA} fontSize={34} fill={MAROON} textAnchor="middle">{t}</text>
  </g>;
};

/** Bottom strip: N diyas, lit one by one as each place is visited. */
const Progress: React.FC<{ f: number; n: number; label: string; done: number[]; curN?: number; show: number; icon?: "diya" | "lotus" }> = ({ f, n, label, done, curN, show, icon = "diya" }) => {
  if (show <= 0) return null;
  const sp = Math.min(74, 880 / Math.max(1, n - 1)), ks = sp / 74;
  const y = 1745, x0 = 540 - ((n - 1) * sp) / 2;
  const count = done.length;
  return <g opacity={show} transform={`translate(0,${(1 - ease(show)) * 80})`}>
    <path d="M60,1650 L1020,1644 L1014,1700 L1022,1760 L1012,1832 L66,1838 L72,1770 L58,1706 Z" fill="#f8f1df" stroke={INK} strokeWidth={2.2} filter="url(#rough)" opacity={0.96} />
    <text x={540} y={1702} fontFamily={YATRA} fontSize={40} fill={MAROON} textAnchor="middle">{`${label} ${count} / ${n}`}</text>
    {Array.from({ length: n }, (_, i) => {
      const lit = done.includes(i + 1), now = curN === i + 1;
      const fl = 1 + 0.1 * Math.sin(f * 0.8 + i);
      const x = x0 + i * sp;
      if (icon === "lotus") return <g key={i} transform={`translate(${x},${y + 44}) scale(${ks * 0.62 * (now ? 1.3 + 0.06 * Math.sin(f * 0.3) : 1)})`}>
        {lit && <circle cx={0} cy={-20} r={52} fill="url(#sglow)" />}
        <Lotus lit={lit} />
      </g>;
      return <g key={i} transform={`translate(${x},${y + 40}) scale(${now ? 1.25 + 0.06 * Math.sin(f * 0.3) : 1})`}>
        {lit && <circle cx={0} cy={-14} r={30} fill="url(#jglow)" />}
        <path d="M-22,-4 C-19,12 19,12 22,-4 Z" fill={lit ? "#c86a2c" : "#e3d6b8"} stroke={INK} strokeWidth={2.2} />
        {lit ? <path d={`M0,-6 C-8,-15 -6,-26 0,${-36 * fl} C6,-26 8,-15 0,-6 Z`} fill="#ffb93a" stroke="#8a3412" strokeWidth={1.6} />
          : <path d="M0,-6 L0,-14" stroke={INK} strokeWidth={2} opacity={0.5} />}
      </g>;
    })}
  </g>;
};

export const calcMapTour = ({ props }: { props: MapTourProps }) => ({ durationInFrames: Math.max(1, props.total ?? 1) });
