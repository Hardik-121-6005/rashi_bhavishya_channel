/* TOON SHOT — renders one shot (set + characters + props + camera + light/grade) per frame range.
   Props: { shots: Shot[], fps } ; for stills each shot is 1 frame (frame i = shots[i]). */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Character, Dog, Hand, INK, Pose } from "./rig";
import { ROOMS, ITEMS } from "./sets";
import "./rooms";
import { loadFont as loadBaloo } from "@remotion/google-fonts/Baloo2";
// Hindi (Devanagari) text on cards / shouts / labels falls through from Arial Black to Baloo 2 (rounded, bold, cartoon-friendly)
const { fontFamily: BALOO } = loadBaloo("normal", { weights: ["800"], subsets: ["devanagari", "latin"] });
export const DISPLAY = `'Arial Black', ${BALOO}, sans-serif`;

export type Item =
  | { kind: "char"; id: string; x: number; y: number; s?: number; flip?: boolean; pose?: Pose; expr?: string; mouth?: string; hold?: any; holdB?: any; blink?: boolean; z?: number; blur?: number }
  | { kind: "dog"; x: number; y: number; s?: number; flip?: boolean; mood?: string; z?: number; blur?: number }
  | { kind: "item"; id: string; x: number; y: number; s?: number; flip?: boolean; rot?: number; z?: number; o?: any; blur?: number }
  | { kind: "head"; id: string; x: number; y: number; s?: number; flip?: boolean; expr?: string; mouth?: string; z?: number; pose?: Pose }
  | { kind: "hand"; g: string; x: number; y: number; s?: number; rot?: number; z?: number }
  | { kind: "label"; text: string; x: number; y: number; size?: number; color?: string; z?: number; sub?: string };
export type Shot = {
  name?: string; room?: string; time?: "day" | "morning" | "evening" | "night"; bg?: string; t?: number;
  cam?: { x: number; y: number; zoom: number; rot?: number }; items: Item[]; opt?: any; grade?: string; vignette?: number;
  fx?: any[]; overlay?: any; title?: string;
};

function HoldEl({ h }: { h: any }) {
  if (!h) return null;
  const it = ITEMS[h.id]; if (!it) return null;
  return <g transform={`translate(${h.dx ?? 0} ${h.dy ?? 0}) rotate(${h.rot ?? 0}) scale(${h.s ?? 1})`}>{it({ ...(h.o ?? {}), t: 0 })}</g>;
}

export function ShotSVG({ shot, f = 0 }: { shot: Shot; f?: number }) {
  const t = (shot.t ?? 0) + f / 30;
  const W = (shot as any).w ?? 1920, H = (shot as any).h ?? 1080;
  const cam = shot.cam ?? { x: W / 2, y: H / 2, zoom: 1 };
  const room = shot.room ? ROOMS[shot.room] : null;
  const items = [...shot.items].map((it, i) => ({ it, i })).sort((a, b) => ((a.it as any).z ?? (a.it as any).y ?? 0) - ((b.it as any).z ?? (b.it as any).y ?? 0) || a.i - b.i);
  const camT = `translate(${W / 2} ${H / 2}) rotate(${cam.rot ?? 0}) scale(${cam.zoom}) translate(${-cam.x} ${-cam.y})`;
  const grade: Record<string, [string, number, string]> = {
    morning: ["#FFE7C2", 0.1, "soft-light"], noir: ["#20183A", 0.42, "multiply"], day: ["#FFFFFF", 0, "normal"], evening: ["#FF9A5C", 0.16, "soft-light"], night: ["#1C2A6B", 0.38, "multiply"],
    blackout: ["#080A1C", 0.8, "multiply"], freeze: ["#7A7A7A", 0.75, "saturation"],
    moon: ["#2A3570", 0.24, "multiply"], ember: ["#FF7A3A", 0.2, "soft-light"], ash: ["#6A7088", 0.3, "saturation"],
  };
  const g = grade[shot.grade ?? shot.time ?? "day"] ?? grade.day;
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <filter id="blur6"><feGaussianBlur stdDeviation={6} /></filter>
      <filter id="blur3"><feGaussianBlur stdDeviation={3} /></filter>
      <radialGradient id="vig" cx="50%" cy="50%" r="75%"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#1A1020" stopOpacity={shot.vignette ?? 0.35} /></radialGradient>
    </defs>
    <rect width={W} height={H} fill={shot.bg ?? "#F3EEE6"} />
    {(shot as any).mblur > 0 && <defs><filter id="mblur" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={`${(shot as any).mblur} 0`} /></filter></defs>}
    <g filter={(shot as any).mblur > 0 ? "url(#mblur)" : undefined}><g transform={camT}>
      {room && room.back({ t, time: shot.time ?? "day", opt: shot.opt ?? {} })}
      {items.filter(({ it }) => !(it as any).top).map(({ it, i }) => {
        const blur = (it as any).blur ? `url(#blur${(it as any).blur})` : undefined;
        if (it.kind === "char") return <g key={i} transform={`translate(${it.x} ${it.y}) rotate(${(it as any).rot ?? 0}) scale(${it.s ?? 1})`} filter={blur}>
          <Character id={it.id} pose={it.pose} expr={it.expr} mouth={it.mouth} t={t + ((it as any).to ?? i * 0.37)} flip={it.flip} blink={it.blink} hold={<HoldEl h={it.hold} />} holdB={<HoldEl h={it.holdB} />} /></g>;
        if (it.kind === "head") return <g key={i} transform={`translate(${it.x} ${it.y}) scale(${it.s ?? 1})`}><Character id={it.id} expr={it.expr} mouth={it.mouth} flip={it.flip} pose={it.pose} t={t} headOnly /></g>;
        if (it.kind === "hand") return <g key={i} transform={`translate(${it.x} ${it.y}) rotate(${it.rot ?? 0}) scale(${it.s ?? 1})`}><Hand g={it.g} /></g>;
        if (it.kind === "dog") return <g key={i} transform={`translate(${it.x} ${it.y}) scale(${it.s ?? 1})`} filter={blur}><Dog mood={it.mood} t={t + ((it as any).to ?? i * 0.53)} flip={it.flip} blink={(it as any).blink} /></g>;
        if (it.kind === "item") { const draw = ITEMS[it.id]; if (!draw) return null;
          return <g key={i} transform={`translate(${it.x} ${it.y}) rotate(${it.rot ?? 0}) scale(${(it.flip ? -1 : 1) * (it.s ?? 1)} ${it.s ?? 1})`} filter={blur}>{draw({ ...(it.o ?? {}), t })}</g>; }
        if (it.kind === "label") return <g key={i}><text x={it.x} y={it.y} textAnchor="middle" fontFamily={`'Arial Rounded MT Bold', ${DISPLAY}`} fontWeight={800} fontSize={it.size ?? 40} fill={it.color ?? INK}>{it.text}</text>
          {it.sub && <text x={it.x} y={it.y + (it.size ?? 40) * 0.9} textAnchor="middle" fontFamily="Arial, sans-serif" fontSize={(it.size ?? 40) * 0.5} fill="#6A5F66">{it.sub}</text>}</g>;
        return null;
      })}
      {room && room.front && room.front({ t, time: shot.time ?? "day", opt: shot.opt ?? {} })}
      {items.filter(({ it }) => (it as any).top).map(({ it, i }) => { const draw = it.kind === "item" ? ITEMS[(it as any).id] : null; if (!draw) return null; const o = it as any;
        return <g key={"t" + i} transform={`translate(${o.x} ${o.y}) rotate(${o.rot ?? 0}) scale(${(o.flip ? -1 : 1) * (o.s ?? 1)} ${o.s ?? 1})`}>{draw({ ...(o.o ?? {}), t })}</g>; })}
      {(shot.fx ?? []).map((fx, i) => fx.after ? null : fx._s == null && fx._o == null ? fxEl(fx, i, t)
        : <g key={"w" + i} opacity={fx._o ?? 1} transform={`translate(${fx.x ?? 960} ${fx.y ?? 540}) scale(${fx._s ?? 1}) translate(${-(fx.x ?? 960)} ${-(fx.y ?? 540)})`}>{fxEl(fx, i, t)}</g>)}
    </g></g>
    {g[1] > 0 && <rect width={W} height={H} fill={g[0]} opacity={g[1]} style={{ mixBlendMode: g[2] as any }} />}
    {room && room.light && <g transform={camT}>{room.light({ t, time: shot.time ?? "day", opt: shot.opt ?? {} })}</g>}
    {(shot.fx ?? []).some((fx) => fx.after) && <g transform={camT}>{(shot.fx ?? []).map((fx, i) => !fx.after ? null : fx._s == null && fx._o == null ? fxEl(fx, i, t)
      : <g key={"a" + i} opacity={fx._o ?? 1} transform={`translate(${fx.x ?? 960} ${fx.y ?? 540}) scale(${fx._s ?? 1}) translate(${-(fx.x ?? 960)} ${-(fx.y ?? 540)})`}>{fxEl(fx, i, t)}</g>)}</g>}
    {shot.overlay && overlayEl(shot.overlay, t)}
    {(shot as any).frozen && <g><rect x={14} y={14} width={W - 28} height={H - 28} fill="none" stroke="#FFFFFF" strokeWidth={10} opacity={0.9} /></g>}
    <rect width={W} height={H} fill="url(#vig)" />
    {(shot as any).flash > 0 && <rect width={W} height={H} fill={(shot as any).flashColor ?? "#FFFFFF"} opacity={(shot as any).flash} />}
    {(shot as any).fade > 0 && <rect width={W} height={H} fill="#000" opacity={(shot as any).fade} />}
  </svg>;
}

function fxEl(fx: any, i: number, t: number) {
  switch (fx.id) {
    case "speedlines": return <g key={i} opacity={0.8}>{Array.from({ length: 36 }, (_, k) => { const a = (k / 36) * Math.PI * 2 + Math.floor(t * 12) * 0.05, r0 = (fx.r0 ?? 420) * (1 + 0.15 * (((k * 7 + Math.floor(t * 12)) % 5) / 5)), r1 = 2000;
      return <path key={k} d={`M${fx.x + Math.cos(a) * r0} ${fx.y + Math.sin(a) * r0} L${fx.x + Math.cos(a + 0.03) * r1} ${fx.y + Math.sin(a + 0.03) * r1} L${fx.x + Math.cos(a - 0.03) * r1} ${fx.y + Math.sin(a - 0.03) * r1} Z`} fill={fx.c ?? INK} opacity={0.5 + (k % 3) * 0.15} />; })}</g>;
    case "beam": return <g key={i}><defs><linearGradient id={"bm" + i} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={fx.c ?? "#FFF3C0"} stopOpacity={0.75} /><stop offset="1" stopColor={fx.c ?? "#FFF3C0"} stopOpacity={0.15} /></linearGradient></defs>
      <path d={`M${fx.x - (fx.w0 ?? 60)} ${fx.y0 ?? -200} L${fx.x + (fx.w0 ?? 60)} ${fx.y0 ?? -200} L${fx.x + (fx.w1 ?? 260)} ${fx.y} L${fx.x - (fx.w1 ?? 260)} ${fx.y} Z`} fill={`url(#bm${i})`} style={{ mixBlendMode: "screen" }} />
      <ellipse cx={fx.x} cy={fx.y} rx={fx.w1 ?? 260} ry={30} fill={fx.c ?? "#FFF3C0"} opacity={0.4} /></g>;
    case "sparkles": return <g key={i}>{Array.from({ length: fx.n ?? 10 }, (_, k) => { const a = k * 2.4, rr = (fx.r ?? 160) * (0.4 + ((k * 37) % 10) / 16), s = (10 + (k % 3) * 6) * (0.55 + 0.45 * Math.abs(Math.sin(t * 3.1 + k * 1.7)));
      const x = fx.x + Math.cos(a) * rr, y = fx.y + Math.sin(a) * rr * 0.7;
      return <path key={k} d={`M${x} ${y - s} Q${x + s * 0.15} ${y - s * 0.15} ${x + s} ${y} Q${x + s * 0.15} ${y + s * 0.15} ${x} ${y + s} Q${x - s * 0.15} ${y + s * 0.15} ${x - s} ${y} Q${x - s * 0.15} ${y - s * 0.15} ${x} ${y - s} Z`} fill="#FFF6C8" stroke={INK} strokeWidth={2} />; })}</g>;
    case "shock_lines": return <g key={i}>{[-1, 1].map((sd) => [0, 1, 2].map((k) => <path key={sd + "" + k} d={`M${fx.x + sd * (60 + k * 6)} ${fx.y - 40 + k * 30} l${sd * 40} ${-14 + k * 14}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />))}</g>;
    case "sweat": return <path key={i} transform={`translate(0 ${((t * 40 + i * 13) % 36)})`} d={`M${fx.x} ${fx.y} q-14 22 0 32 q14 -10 0 -32 Z`} fill="#BFE6F7" stroke={INK} strokeWidth={4} />;
    case "anger": return <g key={i} transform={`translate(${fx.x} ${fx.y}) scale(${fx.s ?? 1})`}>{[0, 90, 180, 270].map((a) => <path key={a} transform={`rotate(${a})`} d="M6 -26 Q8 -8 26 -6" fill="none" stroke="#E5484D" strokeWidth={8} strokeLinecap="round" />)}</g>;
    case "question": return <text key={i} x={fx.x} y={fx.y} fontFamily="Arial Black, sans-serif" fontSize={fx.size ?? 80} fill="#FFFFFF" stroke={INK} strokeWidth={6} paintOrder="stroke">?</text>;
    case "motion": return <g key={i}>{[0, 1, 2].map((k) => <path key={k} d={`M${fx.x} ${fx.y + k * 26} l${fx.dx ?? -90} 0`} stroke={INK} strokeWidth={5} strokeLinecap="round" opacity={0.7} />)}</g>;
    case "crumbs": return <g key={i}>{[[0, 0, 5], [14, 8, 4], [-12, 12, 4], [6, 20, 3], [24, -4, 3], [-20, -2, 3]].map(([x, y, r], k) => <circle key={k} cx={fx.x + x} cy={fx.y + y} r={r} fill="#E2B060" stroke={INK} strokeWidth={1.4} />)}</g>;
    case "zzz": return <text key={i} x={fx.x} y={fx.y} fontFamily="Arial Black, sans-serif" fontSize={40} fill="#FFFFFF" stroke={INK} strokeWidth={4} paintOrder="stroke">z Z</text>;
    case "hearts": return <g key={i}>{[[0, 0, 1], [50, -40, 0.7], [-40, -60, 0.6]].map(([x, y, s], k) => <path key={k} transform={`translate(${fx.x + x + 8 * Math.sin(t * 3 + k)} ${fx.y + y - ((t * 30 + k * 20) % 60)}) scale(${s * (1 + 0.12 * Math.sin(t * 8 + k))})`} d="M0 10 C-30 -10 -18 -36 0 -20 C18 -36 30 -10 0 10 Z" fill="#F2708F" stroke={INK} strokeWidth={4} />)}</g>;
    case "birds": return <g key={i}>{Array.from({ length: fx.n ?? 7 }, (_, k) => { const x = fx.x + (k % 4) * 90 + (k > 3 ? 40 : 0), y = fx.y - (k * 37) % 120 - (k > 3 ? 60 : 0), s = 0.8 + (k % 3) * 0.2;
      const fl = Math.sin(t * 16 + k * 1.3);
      return <path key={k} transform={`translate(${x + t * (fx.vx ?? 120)} ${y - t * (fx.vy ?? 70)}) scale(${s})`} d={`M-26 ${-4 * fl} Q-12 ${-18 * fl} 0 0 Q12 ${-18 * fl} 26 ${-4 * fl}`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />; })}</g>;
    case "sugar": return <g key={i}>{[[0, 0], [12, 6], [-14, 8], [22, -4], [-6, 12], [30, 8]].map(([x, y], k) => <rect key={k} x={fx.x + x - 3} y={fx.y + y - 3} width={6} height={6} fill="#FFFFFF" stroke={INK} strokeWidth={1.2} transform={`rotate(45 ${fx.x + x} ${fx.y + y})`} />)}
      {[[50, -4], [-38, 12]].map(([x, y], k) => <path key={"s" + k} d={`M${fx.x + x} ${fx.y + y - 12} l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3 l9 -3 Z`} fill="#FFF6C8" stroke={INK} strokeWidth={1.6} />)}</g>;
    case "card": return <g key={i} transform={`translate(${fx.x} ${fx.y}) rotate(${fx.rot ?? -4})`}><rect x={-(fx.w ?? 420) / 2} y={-62} width={fx.w ?? 420} height={124} rx={14} fill={fx.bg ?? "#F2C14E"} stroke={INK} strokeWidth={7} />
      <rect x={-(fx.w ?? 420) / 2 + 12} y={-50} width={(fx.w ?? 420) - 24} height={100} rx={8} fill="none" stroke={INK} strokeWidth={2.5} strokeDasharray="10 8" />
      <text x={0} y={22} textAnchor="middle" fontFamily={DISPLAY} fontSize={fx.size ?? 64} fill={fx.color ?? INK}>{fx.text}</text></g>;
    case "shout": return <g key={i} transform={`translate(${fx.x} ${fx.y}) rotate(${fx.rot ?? -6})`}><text x={0} y={0} textAnchor="middle" fontFamily={DISPLAY} fontSize={fx.size ?? 120} fill={fx.color ?? "#E5484D"} stroke={INK} strokeWidth={12} paintOrder="stroke" strokeLinejoin="round">{fx.text}</text></g>;
    case "moonbeam": return <path key={i} d={`M${fx.x0} ${fx.y0} L${fx.x0 + (fx.w0 ?? 200)} ${fx.y0} L${fx.x + (fx.w1 ?? 300)} ${fx.y} L${fx.x - (fx.w1 ?? 300)} ${fx.y} Z`} fill="#CFE0FF" opacity={0.28} style={{ mixBlendMode: "screen" }} />;
    case "glow": return <g key={i}><defs><radialGradient id={"gl" + i}><stop offset="0" stopColor={fx.c ?? "#FFE39A"} stopOpacity={1} /><stop offset="0.55" stopColor={fx.c ?? "#FFE39A"} stopOpacity={0.45} /><stop offset="1" stopColor={fx.c ?? "#FFE39A"} stopOpacity={0} /></radialGradient></defs><circle cx={fx.x} cy={fx.y} r={fx.r ?? 200} fill={`url(#gl${i})`} opacity={fx.o ?? 0.35} style={{ mixBlendMode: "screen" }} /></g>;
    case "lightpool": return <g key={i}><defs><radialGradient id={"lp" + i}><stop offset="0" stopColor={fx.c ?? "#CFE6FF"} stopOpacity={0.55} /><stop offset="0.6" stopColor={fx.c ?? "#CFE6FF"} stopOpacity={0.18} /><stop offset="1" stopColor={fx.c ?? "#CFE6FF"} stopOpacity={0} /></radialGradient></defs><ellipse cx={fx.x} cy={fx.y} rx={fx.r ?? 260} ry={(fx.r ?? 260) * (fx.sy ?? 1)} fill={`url(#lp${i})`} style={{ mixBlendMode: "screen" }} opacity={(fx.o ?? 1) * (0.92 + 0.08 * Math.sin(t * 9))} /></g>;
    case "rewind": return <g key={i}>{Array.from({ length: 9 }, (_, k) => <rect key={k} x={0} y={((k * 131 + Math.floor(t * 30) * 47) % 1080)} width={1920} height={6 + (k % 3) * 4} fill="#FFFFFF" opacity={0.25} />)}<text x={fx.x ?? 1780} y={fx.y ?? 120} textAnchor="end" fontFamily="Arial Black, sans-serif" fontSize={64} fill="#FFFFFF" stroke={INK} strokeWidth={6} paintOrder="stroke">◀◀</text></g>;
    /* ── Ep002 v2: highlight + cartoon-action effects (strategy 05 §highlight) ── */
    case "ring": { const p = 1 + 0.12 * Math.sin(t * 9), r = (fx.r ?? 90) * p;   // pulsing highlight ring on an object
      return <g key={i}><ellipse cx={fx.x} cy={fx.y} rx={r * (fx.sx ?? 1)} ry={r * (fx.sy ?? 1)} fill="none" stroke="#FFFFFF" strokeWidth={22} opacity={0.9} />
        <ellipse cx={fx.x} cy={fx.y} rx={r * (fx.sx ?? 1)} ry={r * (fx.sy ?? 1)} fill="none" stroke={fx.c ?? "#E5484D"} strokeWidth={11} strokeDasharray={fx.dash ? "26 16" : undefined} /></g>; }
    case "arrow": { const b = 18 * Math.abs(Math.sin(t * 7)), a = (fx.rot ?? 0);                 // bouncing arrow pointing at (x, y)
      return <g key={i} transform={`translate(${fx.x} ${fx.y}) rotate(${a}) translate(0 ${-(fx.gap ?? 40) - b}) scale(${fx.s ?? 1})`}>
        <path d="M0 0 L-46 -60 L-18 -60 L-18 -150 L18 -150 L18 -60 L46 -60 Z" fill={fx.c ?? "#E5484D"} stroke="#FFFFFF" strokeWidth={14} strokeLinejoin="round" paintOrder="stroke" />
        <path d="M0 0 L-46 -60 L-18 -60 L-18 -150 L18 -150 L18 -60 L46 -60 Z" fill={fx.c ?? "#E5484D"} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {fx.text && <text x={0} y={-176} textAnchor="middle" fontFamily={DISPLAY} fontSize={fx.size ?? 54} fill="#FFFFFF" stroke={INK} strokeWidth={9} paintOrder="stroke" strokeLinejoin="round" transform={`rotate(${-a} 0 -176)`}>{fx.text}</text>}</g>; }
    case "xray": { const draw = ITEMS[fx.item ?? "remote"]; if (!draw) return null;              // see-through view of a hidden object
      const p = 0.55 + 0.35 * Math.abs(Math.sin(t * 6));
      return <g key={i}><g transform={`translate(${fx.x} ${fx.y}) rotate(${fx.rot ?? 0}) scale(${fx.s ?? 1})`} opacity={p}>{draw({ ...(fx.o ?? {}), t })}</g>
        <g transform={`translate(${fx.x} ${fx.y}) rotate(${fx.rot ?? 0}) scale(${fx.s ?? 1})`}><rect x={-26} y={-92} width={52} height={104} rx={14} fill="none" stroke="#FFFFFF" strokeWidth={7} strokeDasharray="14 10" /></g></g>; }
    case "iris": { const r = fx.r1 != null ? (fx.r ?? 900) + ((fx.r1 as number) - (fx.r ?? 900)) * (fx._p ?? 0) : fx.r ?? 200;                                                          // spotlight: darken everything but a circle
      return <path key={i} d={`M${fx.x - 6000} ${fx.y - 6000} H${fx.x + 6000} V${fx.y + 6000} H${fx.x - 6000} Z M${fx.x - r} ${fx.y} a${r} ${r * (fx.sy ?? 1)} 0 1 0 ${2 * r} 0 a${r} ${r * (fx.sy ?? 1)} 0 1 0 ${-2 * r} 0 Z`} fill="#120C18" fillRule="evenodd" opacity={fx.o ?? 0.72} />; }
    case "stars": return <g key={i}>{Array.from({ length: fx.n ?? 4 }, (_, k) => { const a = t * 6 + k * (Math.PI * 2 / (fx.n ?? 4)), x = fx.x + Math.cos(a) * (fx.r ?? 70), y = fx.y + Math.sin(a) * (fx.r ?? 70) * 0.35, s = 16;
      return <path key={k} d={`M${x} ${y - s} L${x + s * 0.3} ${y - s * 0.3} L${x + s} ${y} L${x + s * 0.3} ${y + s * 0.3} L${x} ${y + s} L${x - s * 0.3} ${y + s * 0.3} L${x - s} ${y} L${x - s * 0.3} ${y - s * 0.3} Z`} fill="#FFD84A" stroke={INK} strokeWidth={3} />; })}</g>;
    case "dust": return <g key={i}>{Array.from({ length: 11 }, (_, k) => { const a = k * 0.571 + t * 3, rr = (fx.r ?? 220) * (0.55 + 0.25 * Math.sin(k * 1.9 + t * 11)), x = fx.x + Math.cos(a) * rr * 0.9, y = fx.y + Math.sin(a) * rr * 0.55;
      return <circle key={k} cx={x} cy={y} r={(fx.r ?? 220) * (0.32 + 0.08 * Math.sin(k + t * 9))} fill="#F1E6D2" stroke={INK} strokeWidth={6} />; })}
      {Array.from({ length: 11 }, (_, k) => { const a = k * 0.571 + t * 3, rr = (fx.r ?? 220) * (0.55 + 0.25 * Math.sin(k * 1.9 + t * 11)); return <circle key={"f" + k} cx={fx.x + Math.cos(a) * rr * 0.9} cy={fx.y + Math.sin(a) * rr * 0.55} r={(fx.r ?? 220) * (0.32 + 0.08 * Math.sin(k + t * 9)) - 5} fill="#F1E6D2" />; })}
      {[0, 1, 2, 3].map((k) => { const a = t * 13 + k * 1.6, x = fx.x + Math.cos(a) * (fx.r ?? 220) * 0.75, y = fx.y + Math.sin(a * 1.3) * (fx.r ?? 220) * 0.4;
        return <g key={"s" + k}><path d={`M${x - 30} ${y} l60 ${12 * Math.sin(a)}`} stroke={INK} strokeWidth={14} strokeLinecap="round" /><path d={`M${x - 30} ${y} l60 ${12 * Math.sin(a)}`} stroke={["#C68A5C", "#CC9264", "#DDAA7C", "#D3A47E"][k]} strokeWidth={8} strokeLinecap="round" /></g>; })}
      {[0, 1, 2].map((k) => { const x = fx.x - 120 + k * 120 + 20 * Math.sin(t * 17 + k), y = fx.y - (fx.r ?? 220) * 0.5 - 20 * Math.abs(Math.sin(t * 9 + k)), s = 18;
        return <path key={"st" + k} d={`M${x} ${y - s} L${x + s * 0.3} ${y - s * 0.3} L${x + s} ${y} L${x + s * 0.3} ${y + s * 0.3} L${x} ${y + s} L${x - s * 0.3} ${y + s * 0.3} L${x - s} ${y} L${x - s * 0.3} ${y - s * 0.3} Z`} fill="#FFD84A" stroke={INK} strokeWidth={3} />; })}</g>;
    case "battery": { const blink = Math.floor(t * 4) % 2 === 0;                                    // low-battery bubble
      return <g key={i} transform={`translate(${fx.x} ${fx.y}) scale(${fx.s ?? 1})`}><path d="M-70 -50 Q-70 -80 -40 -80 L40 -80 Q70 -80 70 -50 L70 -10 Q70 20 40 20 L0 20 L-24 46 L-18 20 L-40 20 Q-70 20 -70 -10 Z" fill="#FFFFFF" stroke={INK} strokeWidth={5} />
        <rect x={-44} y={-52} width={78} height={40} rx={6} fill="#FFFFFF" stroke={INK} strokeWidth={5} /><rect x={36} y={-40} width={10} height={16} rx={3} fill={INK} />{blink && <rect x={-38} y={-46} width={14} height={28} rx={3} fill="#E5484D" />}</g>; }
    case "pat": return <g key={i}>{[0, 1, 2].map((k) => <path key={k} d={`M${fx.x - 70 + k * 70} ${fx.y - 40 - 10 * (k % 2)} l${-14 + k * 14} -30`} stroke={INK} strokeWidth={6} strokeLinecap="round" />)}</g>;
    default: return null;
  }
}
function overlayEl(o: any, t: number) {
  const m = 60;
  return <g>
    {o.tint !== false && <rect width={1920} height={1080} fill={o.tint ?? "#3CCB7F"} opacity={0.75} style={{ mixBlendMode: "color" }} />}
    <rect width={1920} height={1080} fill="#0A2A18" opacity={0.18} />
    {Array.from({ length: 180 }, (_, i) => <rect key={i} x={0} y={i * 6} width={1920} height={2} fill="#000" opacity={0.07} />)}
    <path d={`M${m} ${m + 80} V${m} H${m + 80} M${1920 - m - 80} ${m} H${1920 - m} V${m + 80} M${m} ${1080 - m - 80} V${1080 - m} H${m + 80} M${1920 - m - 80} ${1080 - m} H${1920 - m} V${1080 - m - 80}`} fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={0.9} />
    {o.rec !== false && <><circle cx={m + 50} cy={m + 50} r={16} fill="#FF3B3B" /><text x={m + 80} y={m + 64} fontFamily="Arial Black, sans-serif" fontSize={40} fill="#FFFFFF">REC</text></>}
    {o.time && <text x={1920 - m - 30} y={1080 - m - 30} textAnchor="end" fontFamily="Courier New, monospace" fontWeight={700} fontSize={44} fill="#FFFFFF">{o.time}</text>}
    {o.label && <text x={m + 30} y={1080 - m - 30} fontFamily="Courier New, monospace" fontWeight={700} fontSize={30} fill="#FFFFFF">{o.label}</text>}
  </g>;
}

export const ToonShots: React.FC<{ shots: Shot[] }> = ({ shots }) => {
  const f = useCurrentFrame();
  const shot = shots[Math.min(shots.length - 1, f)] ?? { items: [] };
  return <AbsoluteFill style={{ background: "#fff" }}><ShotSVG shot={shot} f={0} /></AbsoluteFill>;
};
export const calcToonShots = ({ props }: { props: { shots: Shot[] } }) => ({ durationInFrames: Math.max(1, props.shots?.length ?? 1) });
