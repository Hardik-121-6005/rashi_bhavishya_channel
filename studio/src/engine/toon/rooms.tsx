/* THE FAMILY HOME — Flat 302. One fixed layout (strategy/22 §3 "home bible"); every room is drawn in detail.
   living_room · kitchen (with the dining corner) · kids_room · dadi_room · building (outside, for establishing shots).
   World units: wall bottom (floor line) y = FL; ceiling ≈ y 30; characters stand at y 760–1000. */
import React from "react";
import { INK } from "./rig";
import { ROOMS, S, Ln, RoomCtx, ITEMS } from "./sets";

const FL = 700, BL = 3.6;
const r1 = (n: number) => Math.round(n * 10) / 10;
type E = React.ReactNode;
const R = (x: number, y: number, w: number, h: number, fill: string, rx = 0, k?: string | number, sw = BL) => <rect key={k} x={r1(x)} y={r1(y)} width={r1(w)} height={r1(h)} rx={rx} fill={fill} stroke={INK} strokeWidth={sw} />;
const C = (x: number, y: number, r: number, fill: string, k?: string | number, sw = BL) => <circle key={k} cx={r1(x)} cy={r1(y)} r={r} fill={fill} stroke={INK} strokeWidth={sw} />;
const g = (x: number, y: number, children: E, s = 1, k?: string | number) => <g key={k} transform={`translate(${r1(x)} ${r1(y)}) scale(${s})`}>{children}</g>;
const sky = (time: string) => time === "night" ? ["#1B2350", "#2E3A78"] : time === "evening" ? ["#F59A6A", "#FAD08C"] : time === "morning" ? ["#BFE3F2", "#FCE9C8"] : ["#9ED3EE", "#DFF1F7"];

/* ── shared pieces ── */
function shell(W: number, wall: string, wallLow: string, floor: "wood" | "tile" | "marble", fcol: string, k: string, cornice = "#F4ECE0") {
  const VX = W / 2, VY = 240, B = 1500;
  const fx = (x: number) => VX + (x - VX) * ((B - VY) / (FL - VY));
  const rows = Array.from({ length: 9 }, (_, i) => FL + (B - FL) * Math.pow((i + 1) / 9, 1.8));
  const cols = Array.from({ length: Math.ceil(W / (floor === "wood" ? 150 : 180)) + 12 }, (_, i) => -900 + i * (floor === "wood" ? 150 : 180));
  return <g key={k}>
    <rect x={-1000} y={-600} width={W + 2000} height={FL + 600} fill={wall} />
    <rect x={-1000} y={FL - 120} width={W + 2000} height={120} fill={wallLow} opacity={0.55} />
    {Ln(`M-1000 ${FL - 120} L${W + 1000} ${FL - 120}`, 3, INK, "dado", 0.5)}
    <rect x={-1000} y={-600} width={W + 2000} height={630} fill={cornice} stroke={INK} strokeWidth={BL} />
    {Ln(`M-1000 18 L${W + 1000} 18`, 2, INK, "cn", 0.45)}
    <rect x={-1000} y={FL} width={W + 2000} height={900} fill={fcol} />
    {floor === "wood" && rows.map((y, i) => Ln(`M-1000 ${r1(y)} L${W + 1000} ${r1(y)}`, 1.6, "#8A5A36", "fr" + i, 0.35))}
    {cols.map((x, i) => Ln(`M${x} ${FL} L${r1(fx(x))} ${B}`, floor === "wood" ? 1.4 : 2, floor === "wood" ? "#8A5A36" : "#A9A196", "fc" + i, floor === "wood" ? 0.25 : 0.5))}
    {floor !== "wood" && rows.map((y, i) => Ln(`M-1000 ${r1(y)} L${W + 1000} ${r1(y)}`, 2, "#A9A196", "fr" + i, 0.5))}
    {floor === "marble" && Array.from({ length: 14 }, (_, i) => Ln(`M${-200 + i * 260} ${FL + 40 + (i % 3) * 90} q60 30 140 10 t120 40`, 1.4, "#C9C0B4", "mv" + i, 0.6))}
    <rect x={-1000} y={FL - 16} width={W + 2000} height={16} fill="#E9DFD0" stroke={INK} strokeWidth={BL} />
  </g>;
}
function windowGrill(x: number, y: number, w: number, h: number, time: string, k: string, curtain = "#5FA89F", view: "trees" | "buildings" = "trees") {
  const [s0, s1] = sky(time), id = "sk" + k, night = time === "night";
  return <g key={k}>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={s0} /><stop offset="1" stopColor={s1} /></linearGradient></defs>
    {R(x - 16, y - 16, w + 32, h + 32, "#F6F1E8", 4)}
    <rect x={x} y={y} width={w} height={h} fill={`url(#${id})`} stroke={INK} strokeWidth={BL} />
    <clipPath id={id + "c"}><rect x={x} y={y} width={w} height={h} /></clipPath>
    <g clipPath={`url(#${id}c)`}>
      {night ? <><circle cx={x + w * 0.75} cy={y + h * 0.25} r={26} fill="#FBF6E0" stroke={INK} strokeWidth={2} />{[[0.2, 0.15], [0.4, 0.3], [0.1, 0.4], [0.55, 0.12]].map(([a, b], i) => <circle key={i} cx={x + w * a} cy={y + h * b} r={2.5} fill="#FFF" />)}</>
        : <><ellipse cx={x + w * 0.3} cy={y + h * 0.22} rx={54} ry={16} fill="#FFFFFF" opacity={0.85} /><ellipse cx={x + w * 0.7} cy={y + h * 0.35} rx={40} ry={12} fill="#FFFFFF" opacity={0.7} /></>}
      {view === "buildings" ? <g>{[[0, 0.45, 0.3], [0.32, 0.3, 0.28], [0.62, 0.5, 0.4]].map(([a, b, c], i) => <g key={i}><rect x={x + w * a} y={y + h * b} width={w * c} height={h} fill={night ? "#2C2F55" : "#D7C9B6"} stroke={INK} strokeWidth={2} />
          {Array.from({ length: 12 }, (_, j) => <rect key={j} x={x + w * a + 12 + (j % 3) * (w * c / 3.2)} y={y + h * b + 14 + Math.floor(j / 3) * 34} width={16} height={18} fill={night ? (j % 4 ? "#F7D27A" : "#3A3F66") : "#9FC6DB"} stroke={INK} strokeWidth={1.2} />)}</g>)}</g>
        : <g>{[[0.15, 0.62, 70], [0.45, 0.55, 90], [0.8, 0.66, 70]].map(([a, b, r], i) => <g key={i}><rect x={x + w * a - 7} y={y + h * b} width={14} height={h} fill="#7A5236" stroke={INK} strokeWidth={2} />
          <circle cx={x + w * a} cy={y + h * b} r={r} fill={night ? "#23395A" : "#6DB37A"} stroke={INK} strokeWidth={2.4} /><circle cx={x + w * a - r * 0.4} cy={y + h * b - r * 0.3} r={r * 0.45} fill={night ? "#2B4468" : "#82C48D"} /></g>)}</g>}
    </g>
    {/* grill: bars + curly motif (Indian window grill) */}
    {Array.from({ length: Math.floor(w / 34) }, (_, i) => Ln(`M${x + 17 + i * 34} ${y} L${x + 17 + i * 34} ${y + h}`, 3, "#3A3A44", "gb" + i))}
    {Ln(`M${x} ${y + h * 0.5} L${x + w} ${y + h * 0.5}`, 3.5, "#3A3A44", "gm")}
    {Array.from({ length: Math.floor(w / 68) }, (_, i) => <path key={"gc" + i} d={`M${x + 17 + i * 68} ${y + h * 0.5} q17 -26 34 0 q17 26 34 0`} fill="none" stroke="#3A3A44" strokeWidth={3} />)}
    {Ln(`M${x + w / 2} ${y} L${x + w / 2} ${y + h}`, BL, INK, "mid")}
    {/* curtains with folds */}
    <rect x={x - 70} y={y - 60} width={w + 140} height={12} rx={6} fill="#8A5A3B" stroke={INK} strokeWidth={BL} />
    {[-1, 1].map((sd) => { const cx0 = sd < 0 ? x - 60 : x + w + 60, inner = sd < 0 ? x + 34 : x + w - 34;
      return <g key={"cu" + sd}>{S(`M${cx0} ${y - 48} L${inner} ${y - 48} C${inner - sd * 20} ${y + h * 0.4} ${inner - sd * 6} ${y + h * 0.7} ${inner - sd * 30} ${y + h + 40} L${cx0} ${y + h + 40} Z`, curtain)}
        {[0.25, 0.5, 0.75].map((f, i) => Ln(`M${cx0 + (inner - cx0) * f} ${y - 40} C${cx0 + (inner - cx0) * f - sd * 6} ${y + h * 0.4} ${cx0 + (inner - cx0) * f} ${y + h * 0.7} ${cx0 + (inner - cx0) * f - sd * 8} ${y + h + 36}`, 2, "#2F6E66", "cf" + i, 0.7))}
        <path d={`M${cx0} ${y + h * 0.55} Q${(cx0 + inner) / 2} ${y + h * 0.62} ${inner - sd * 22} ${y + h * 0.55}`} fill="none" stroke="#E9B949" strokeWidth={6} /></g>; })}
  </g>;
}
function doorEl(x: number, w: number, h: number, color: string, k: string, open = 0, plate?: string) {
  const y = FL - h;
  return <g key={k}>
    {R(x - 18, y - 18, w + 36, h + 18, "#EDE2D2", 3)}
    <rect x={x} y={y} width={w} height={h} fill="#3B3448" stroke={INK} strokeWidth={BL} />
    <g transform={`translate(${x} 0) scale(${Math.max(0.14, 1 - 0.86 * open)} 1)`}>
      {R(0, y, w, h, color, 2)}
      {R(22, y + 26, w - 44, h * 0.38, shade2(color, 1.1), 4)}{R(22, y + h * 0.48, w - 44, h * 0.46, shade2(color, 1.1), 4)}
      {Ln(`M30 ${y + 40} l${w - 60} 0 M30 ${y + h * 0.5} l${w - 60} 0`, 1.4, "#6A4A30", "gr", 0.5)}
      {C(w - 26, y + h * 0.5, 9, "#E9B949")}{R(w - 34, y + h * 0.42, 16, 30, "#C9A24A", 3)}
      <circle cx={w / 2} cy={y + h * 0.3} r={5} fill="#2A2024" />
      {plate && <g>{R(w / 2 - 54, y + h * 0.2 - 64, 108, 34, "#F6EEDB", 4)}<text x={w / 2} y={y + h * 0.2 - 40} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={18} fill="#5A3A28">{plate}</text></g>}
    </g>
  </g>;
}
const shade2 = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(k < 1 ? v * k : v + (255 - v) * (k - 1))))); return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join(""); };
function clock(x: number, y: number, r: number, k: string, hour = 10, min = 10) {
  return <g key={k}>{C(x, y, r + 8, "#8A5A3B")}{C(x, y, r, "#FBF8F0", "f", 2)}
    {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return Ln(`M${x + Math.sin(a) * r * 0.78} ${y - Math.cos(a) * r * 0.78} L${x + Math.sin(a) * r * 0.9} ${y - Math.cos(a) * r * 0.9}`, i % 3 ? 2 : 4, INK, i); })}
    {Ln(`M${x} ${y} L${x + Math.sin(((hour % 12) + min / 60) / 12 * 6.283) * r * 0.5} ${y - Math.cos(((hour % 12) + min / 60) / 12 * 6.283) * r * 0.5}`, 5, INK, "h")}
    {Ln(`M${x} ${y} L${x + Math.sin(min / 60 * 6.283) * r * 0.75} ${y - Math.cos(min / 60 * 6.283) * r * 0.75}`, 3, INK, "m")}<circle cx={x} cy={y} r={4} fill="#E5484D" /></g>;
}
function photo(x: number, y: number, w: number, h: number, k: string, kind: "family" | "hills" | "old" | "certificate" | "poster_space" | "poster_cricket", tilt = 0) {
  const inner = () => {
    switch (kind) {
      case "family": return <g>{R(0, 0, w, h, "#CFE6EF", 0, "b", 0)}{[[0.2, "#86A9D6", 1], [0.4, "#2F9E96", 0.92], [0.6, "#9B4A5C", 0.86], [0.78, "#B9A3E3", 0.8], [0.92, "#F28C38", 0.6]].map(([f, c, s], i) => { const px = w * (f as number), sz = (s as number) * h * 0.22;
        return <g key={i}><circle cx={px} cy={h * 0.95 - sz * 2.6} r={sz * 0.6} fill="#D9A274" stroke={INK} strokeWidth={1.4} /><rect x={px - sz * 0.7} y={h * 0.95 - sz * 2} width={sz * 1.4} height={sz * 2} rx={sz * 0.4} fill={c as string} stroke={INK} strokeWidth={1.4} /></g>; })}</g>;
      case "hills": return <g><rect width={w} height={h} fill="#BFE0EE" /><path d={`M0 ${h} L${w * 0.3} ${h * 0.35} L${w * 0.55} ${h * 0.7} L${w * 0.78} ${h * 0.3} L${w} ${h * 0.75} L${w} ${h} Z`} fill="#6DA67A" stroke={INK} strokeWidth={1.4} /><circle cx={w * 0.8} cy={h * 0.2} r={h * 0.1} fill="#F2C14E" /></g>;
      case "old": return <g><rect width={w} height={h} fill="#D9CFBF" /><circle cx={w / 2} cy={h * 0.4} r={w * 0.2} fill="#9A8F80" stroke={INK} strokeWidth={1.4} /><rect x={w * 0.25} y={h * 0.58} width={w * 0.5} height={h * 0.5} rx={10} fill="#8A7F70" stroke={INK} strokeWidth={1.4} /><path d={`M${w * 0.38} ${h * 0.46} q${w * 0.12} ${h * 0.05} ${w * 0.24} 0`} stroke="#5A5048" strokeWidth={3} fill="none" /></g>;
      case "certificate": return <g><rect width={w} height={h} fill="#FBF4DE" />{Ln(`M${w * 0.2} ${h * 0.3} L${w * 0.8} ${h * 0.3}`, 4, "#B5452F", 1)}{[0.45, 0.55, 0.65].map((f, i) => Ln(`M${w * 0.15} ${h * f} L${w * 0.85} ${h * f}`, 2, "#9A8F80", "c" + i))}<circle cx={w * 0.75} cy={h * 0.82} r={h * 0.1} fill="#E9B949" stroke={INK} strokeWidth={1.4} /></g>;
      case "poster_space": return <g><rect width={w} height={h} fill="#1E2450" /><circle cx={w * 0.35} cy={h * 0.4} r={w * 0.2} fill="#E5784D" stroke={INK} strokeWidth={1.6} /><ellipse cx={w * 0.35} cy={h * 0.4} rx={w * 0.34} ry={w * 0.06} fill="none" stroke="#F2C14E" strokeWidth={3} />
        {[[0.7, 0.2], [0.8, 0.6], [0.2, 0.8], [0.6, 0.85]].map(([a, b], i) => <circle key={i} cx={w * a} cy={h * b} r={3} fill="#FFF" />)}<text x={w / 2} y={h * 0.95} textAnchor="middle" fontFamily="Arial Black" fontSize={w * 0.12} fill="#F2C14E">SPACE</text></g>;
      case "poster_cricket": return <g><rect width={w} height={h} fill="#2E7D4F" /><rect x={w * 0.42} y={h * 0.2} width={w * 0.16} height={h * 0.55} fill="#E9D9A6" stroke={INK} strokeWidth={1.6} /><circle cx={w * 0.7} cy={h * 0.3} r={w * 0.08} fill="#D7263D" stroke={INK} strokeWidth={1.6} /><text x={w / 2} y={h * 0.92} textAnchor="middle" fontFamily="Arial Black" fontSize={w * 0.13} fill="#FFF">HOWZAT!</text></g>;
    }
  };
  return <g key={k} transform={`translate(${x} ${y}) rotate(${tilt})`}>{R(-10, -10, w + 20, h + 20, kind === "old" ? "#5A3A28" : kind.startsWith("poster") ? "#FFFFFF" : "#8A5A3B", 2)}<clipPath id={"ph" + k}><rect width={w} height={h} /></clipPath><g clipPath={`url(#ph${k})`}>{inner()}</g><rect width={w} height={h} fill="none" stroke={INK} strokeWidth={2} />
    {!kind.startsWith("poster") && <path d={`M${w / 2 - 20} -10 L${w / 2} -40 L${w / 2 + 20} -10`} fill="none" stroke={INK} strokeWidth={1.6} />}</g>;
}
const switchboard = (x: number, y: number, k: string) => <g key={k}>{R(x, y, 90, 56, "#FBFAF6", 6)}{[0, 1, 2, 3].map((i) => R(x + 10 + i * 19, y + 12, 13, 20, i === 1 ? "#E5484D" : "#EDEBE4", 2, i, 1.6))}{C(x + 30, y + 44, 4, "#3A3F4E", "s1", 1.2)}{C(x + 60, y + 44, 4, "#3A3F4E", "s2", 1.2)}</g>;
const plant = (x: number, y: number, s: number, k: string, t: number, pot = "#C8553D") => g(x, y, <g>
  {[-60, -30, 0, 26, 54].map((a, i) => <g key={i} transform={`rotate(${a + 2 * Math.sin(t * 1.3 + i)} 0 -70)`}>{S("M0 -70 C-26 -110 -24 -170 0 -200 C24 -170 26 -110 0 -70 Z", i % 2 ? "#4FA36A" : "#3E8E5A")}{Ln("M0 -78 L0 -190", 1.6, "#2E6E46")}</g>)}
  {S("M-46 0 L-54 -74 L54 -74 L46 0 Z", pot)}{R(-60, -86, 120, 16, shade2(pot, 0.85), 4)}</g>, s, k);
function fan(x: number, y: number, t: number, k: string) {
  const a = (t * 400) % 360;
  return <g key={k}>{R(x - 6, y - 80, 12, 70, "#6A6F7E", 3)}<ellipse cx={x} cy={y} rx={34} ry={14} fill="#8A8F9E" stroke={INK} strokeWidth={BL} />
    {[0, 120, 240].map((b) => { const r = ((a + b) * Math.PI) / 180, len = 240 * Math.cos(r); return <path key={b} d={`M${x} ${y} L${x + len} ${y + 6 + Math.sin(r) * 10} L${x + len * 0.92} ${y + 16 + Math.sin(r) * 10} Z`} fill="#D9D3C6" stroke={INK} strokeWidth={2.4} opacity={0.9} />; })}</g>;
}
const ac = (x: number, y: number, k: string) => <g key={k}>{R(x, y, 260, 84, "#FBFAF6", 16)}{R(x + 10, y + 56, 240, 16, "#E6E3DA", 6, "v", 1.8)}{Array.from({ length: 10 }, (_, i) => Ln(`M${x + 20 + i * 23} ${y + 60} l0 8`, 1.2, "#9A968C", i))}<circle cx={x + 236} cy={y + 20} r={4} fill="#4FD08A" /><text x={x + 22} y={y + 30} fontFamily="Arial" fontSize={13} fill="#9A968C">COOL·AIR</text></g>;

/* TV channels (Ep002): screen inside the TV frame (x -214..214, y -386..-154) */
function tvScreen(ch: string, t: number) {
  const clip = <clipPath id={"tvc" + ch}><rect x={-214} y={-386} width={428} height={232} rx={4} /></clipPath>;
  let body: any = null;
  if (ch === "cricket") body = <g><rect x={-214} y={-386} width={428} height={232} fill="#6FBF5A" /><ellipse cx={0} cy={-230} rx={260} ry={120} fill="#86D06C" /><rect x={-26} y={-330} width={52} height={150} fill="#E6D3A0" stroke={INK} strokeWidth={1.4} />
    {[-10, 0, 10].map((x) => <rect key={x} x={x - 2} y={-326} width={4} height={18} fill="#F6F4F0" />)}<circle cx={60 + 40 * Math.sin(t * 2)} cy={-260} r={7} fill="#E5484D" stroke={INK} strokeWidth={1.4} />
    <rect x={-200} y={-376} width={150} height={30} rx={4} fill="#1F3A8A" /><text x={-125} y={-354} textAnchor="middle" fontFamily="Arial Black" fontSize={16} fill="#FFF">FINAL · LIVE</text></g>;
  if (ch === "cartoon") body = <g><rect x={-214} y={-386} width={428} height={232} fill="#FFE27A" /><circle cx={-90} cy={-300} r={40} fill="#F28C38" stroke={INK} strokeWidth={2} />
    <g transform={`translate(${60 + 20 * Math.sin(t * 3)} ${-260 + 10 * Math.sin(t * 6)}) rotate(-30)`}><path d="M0 -50 Q22 -20 18 30 L-18 30 Q-22 -20 0 -50 Z" fill="#F6F4F0" stroke={INK} strokeWidth={2.4} /><circle cx={0} cy={-10} r={9} fill="#5FB8E8" stroke={INK} strokeWidth={1.6} /><path d="M-12 30 L0 54 L12 30 Z" fill="#E5484D" /></g></g>;
  if (ch === "serial") body = <g><rect x={-214} y={-386} width={428} height={232} fill="#B0306A" />{Array.from({ length: 16 }, (_, k) => { const a = k / 16 * Math.PI * 2 + t * 0.6; return <path key={k} d={`M0 -270 L${Math.cos(a) * 300} ${-270 + Math.sin(a) * 300} L${Math.cos(a + 0.12) * 300} ${-270 + Math.sin(a + 0.12) * 300} Z`} fill="#D8508E" opacity={0.6} />; })}
    <circle cx={0} cy={-262} r={58} fill="#E8B08A" stroke={INK} strokeWidth={2.4} /><path d="M-60 -280 Q-56 -340 0 -338 Q56 -340 60 -280 Q40 -310 0 -306 Q-40 -310 -60 -280 Z" fill="#2A2024" /><circle cx={-20} cy={-266} r={8} fill="#FFF" stroke={INK} strokeWidth={1.4} /><circle cx={20} cy={-266} r={8} fill="#FFF" stroke={INK} strokeWidth={1.4} /><circle cx={-20} cy={-266} r={3} fill={INK} /><circle cx={20} cy={-266} r={3} fill={INK} /><ellipse cx={0} cy={-232} rx={12} ry={9} fill="#7A2030" /><circle cx={0} cy={-300} r={5} fill="#E5484D" /></g>;
  if (ch === "cooking") body = <g><rect x={-214} y={-386} width={428} height={232} fill="#F6E2B8" /><rect x={-214} y={-200} width={428} height={46} fill="#C98E5E" /><ellipse cx={-40} cy={-206} rx={90} ry={22} fill="#3A3F4E" stroke={INK} strokeWidth={2} />
    {[0, 1, 2].map((k) => <path key={k} d={`M${-70 + k * 30} -226 q-10 ${-20 - 6 * Math.sin(t * 4 + k)} 0 -40 q10 -20 0 -40`} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.7} strokeLinecap="round" />)}
    <circle cx={120} cy={-300} r={36} fill="#E8B08A" stroke={INK} strokeWidth={2} /><path d="M92 -330 Q120 -372 148 -330 Z" fill="#FFFFFF" stroke={INK} strokeWidth={2} /><rect x={-200} y={-376} width={120} height={28} rx={4} fill="#E5484D" /><text x={-140} y={-356} textAnchor="middle" fontFamily="Arial Black" fontSize={15} fill="#FFF">COOK-OFF</text></g>;
  if (ch === "dog") body = <g><rect x={-214} y={-386} width={428} height={232} fill="#9EDB8A" /><circle cx={150} cy={-340} r={30} fill="#FFE27A" />
    {[[-160, -190], [-100, -220], [-40, -190], [130, -200]].map(([x, y], k) => <g key={k} transform={`translate(${x} ${y})`} fill="#5C8F4A"><ellipse cx={0} cy={0} rx={10} ry={8} /><circle cx={-9} cy={-11} r={4} /><circle cx={0} cy={-14} r={4} /><circle cx={9} cy={-11} r={4} /></g>)}
    <g transform={`translate(${-10 + 14 * Math.sin(t * 5)} ${-262 - 10 * Math.abs(Math.sin(t * 5))}) rotate(${-14 + 10 * Math.sin(t * 5)})`}><rect x={-60} y={-12} width={120} height={24} rx={12} fill="#FBF4DE" stroke={INK} strokeWidth={2.4} />
      {[-60, 60].map((x) => <g key={x}><circle cx={x} cy={-12} r={16} fill="#FBF4DE" stroke={INK} strokeWidth={2.4} /><circle cx={x} cy={12} r={16} fill="#FBF4DE" stroke={INK} strokeWidth={2.4} /></g>)}<rect x={-58} y={-10} width={116} height={20} fill="#FBF4DE" /></g>
    <rect x={-200} y={-376} width={130} height={28} rx={4} fill="#F28C38" /><text x={-135} y={-356} textAnchor="middle" fontFamily="Arial Black" fontSize={15} fill="#FFF">DOGGY TV</text></g>;
  if (ch === "static") body = <g><rect x={-214} y={-386} width={428} height={232} fill="#8A8F9A" />{Array.from({ length: 60 }, (_, k) => { const s = Math.sin(k * 91.7 + Math.floor(t * 20) * 13.1) * 43758.5; const r = s - Math.floor(s); return <rect key={k} x={-214 + (k % 10) * 43} y={-386 + Math.floor(k / 10) * 39} width={43} height={39} fill={r > 0.5 ? "#D8DCE4" : "#4A4F5A"} opacity={0.4 + r * 0.6} />; })}</g>;
  return <g><defs>{clip}</defs><g clipPath={`url(#tvc${ch})`}>{body}</g></g>;
}

/* ═════════ LIVING ROOM (W 2800): main door ← shoe rack · window · sofa · coffee table · TV unit + showcase · Dadi's chair · arch to the kitchen → ═════════ */
ROOMS.living_room = { W: 2800, floorY: FL,
  back: (c: RoomCtx) => { const t = c.t, o = c.opt ?? {};
    return <g>
      {shell(2800, "#F3DCC4", "#E8C7A6", "wood", "#C98E5E", "sh")}
      <rect x={1180} y={30} width={760} height={FL - 30} fill="#7FB3AE" opacity={0.9} />{Ln(`M1180 30 L1180 ${FL}`, 2, INK, "fw1", 0.4)}{Ln(`M1940 30 L1940 ${FL}`, 2, INK, "fw2", 0.4)}
      {/* main door + nameplate, shoe rack, key hooks, mirror */}
      {doorEl(120, 230, 470, "#9A6440", "door", o.door ?? 0, "302 · MEHRA")}
      {g(470, FL, <g>{R(-90, -150, 180, 150, "#B98258", 4)}{[0, 1].map((i) => Ln(`M-90 ${-100 + i * 50} L90 ${-100 + i * 50}`, 2.4, INK, i))}
        {[[-60, -104, "#E5484D"], [-14, -104, "#3E6FB0"], [34, -104, "#F2C14E"], [-50, -54, "#7A4A2E"], [0, -54, "#F6F4F0"], [50, -54, "#6A4A3A"]].map(([x, y, cc], i) => <path key={i} d={`M${x} ${y} l36 0 q4 -16 -10 -18 l-26 0 Z`} fill={cc as string} stroke={INK} strokeWidth={2} />)}</g>)}
      {g(470, 300, <g>{R(-70, 0, 140, 12, "#8A5A3B", 3)}{[-40, 0, 40].map((x, i) => <g key={i}><path d={`M${x} 12 l0 14`} stroke={INK} strokeWidth={3} /><circle cx={x} cy={40} r={9} fill="none" stroke="#C9A24A" strokeWidth={3} /><rect x={x - 5} y={46} width={10} height={24} rx={3} fill={["#E5484D", "#3E6FB0", "#C9CED6"][i]} stroke={INK} strokeWidth={1.6} /></g>)}</g>)}
      {g(620, 150, <g>{<ellipse cx={0} cy={0} rx={70} ry={92} fill="#C9A24A" stroke={INK} strokeWidth={BL} />}<ellipse cx={0} cy={0} rx={56} ry={78} fill="#D6EDF3" stroke={INK} strokeWidth={2} /><path d="M-30 -40 l26 -20 M-34 -10 l40 -30" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" /></g>)}
      {switchboard(380, 380, "sw1")}
      {/* window */}
      {windowGrill(760, 170, 360, 320, c.time, "lw", "#5FA89F", "buildings")}
      {/* family wall: portrait + paintings + clock on the teal feature wall */}
      {photo(1300, 110, 240, 170, "pf", "family")}{photo(1600, 140, 150, 110, "ph", "hills")}{photo(1800, 120, 90, 120, "pc", "certificate", 2)}
      {clock(1560, 60 + 330, 46, "clk", 10, 10)}
      {ac(1440, 46, "ac")}
      {/* sofa against the teal wall */}
      {g(1560, FL + 30, <g>
        {S("M-330 -250 C-330 -290 330 -290 330 -250 L330 -120 L-330 -120 Z", "#5E86C9")}
        {[-200, 0, 200].map((x, i) => S(`M${x - 92} -240 Q${x} -262 ${x + 92} -240 L${x + 92} -130 L${x - 92} -130 Z`, "#6E97D8", BL, "bk" + i))}
        {S("M-350 -140 L350 -140 L350 -60 L-350 -60 Z", "#5E86C9")}{[-200, 0, 200].map((x, i) => S(`M${x - 96} -150 L${x + 96} -150 L${x + 96} -96 L${x - 96} -96 Z`, "#7AA3E0", BL, "st" + i))}
        {S("M-400 -200 C-400 -230 -330 -230 -330 -200 L-330 -40 L-400 -40 Z", "#4E74B5")}{S("M330 -200 C330 -230 400 -230 400 -200 L400 -40 L330 -40 Z", "#4E74B5")}
        {S("M-250 -230 L-150 -222 L-160 -150 L-262 -158 Z", "#F2C14E")}{Ln("M-238 -220 l70 60", 1.6, "#C9962A")}{S("M150 -226 L250 -236 L262 -160 L160 -150 Z", "#E5784D")}{Ln("M170 -220 l70 0 M168 -190 l80 -6", 1.6, "#B5452F")}
        {[-180, 120, 340].map((x, i) => R(x - 6, -60, 12, 40, "#5A3A28", 2, "lg" + i))}{R(-340, -60, 12, 40, "#5A3A28", 2, "lg9")}
        {o.blanket !== false && <g>{S("M220 -150 C240 -180 320 -170 330 -130 L320 -70 L230 -80 Z", "#E9B949")}{Array.from({ length: 5 }, (_, i) => Ln(`M${236 + i * 18} -150 l0 70`, 2, "#C9962A", "bl" + i))}</g>}</g>)}
      {/* side table with lamp */}
      {g(1100, FL + 20, <g>{R(-60, -170, 120, 14, "#9A6A42", 3)}{R(-50, -156, 10, 156, "#7A5234", 2, "l1")}{R(40, -156, 10, 156, "#7A5234", 2, "l2")}
        {R(-10, -270, 20, 100, "#C9A24A", 4)}{S("M-60 -280 L60 -280 L40 -350 L-40 -350 Z", "#F6E7C6")}{R(-40, -186, 40, 16, "#E5484D", 3)}</g>)}
      {/* TV unit + showcase (right of the teal wall) */}
      {g(2250, FL + 10, <g>
        {R(-330, -120, 660, 120, "#8A5A3B", 6)}{[-220, 0, 220].map((x, i) => R(x - 100, -100, 200, 80, "#A8794E", 4, "dr" + i))}{[-220, 0, 220].map((x, i) => R(x - 20, -64, 40, 8, "#E9B949", 3, "hd" + i, 1.6))}
        {R(-230, -400, 460, 260, "#1F2230", 10)}<rect x={-214} y={-386} width={428} height={232} rx={4} fill={o.tv === "on" ? "#7FC8E0" : "#2D3346"} stroke={INK} strokeWidth={2} />
        {o.tv && o.tv !== "on" && o.tv !== "off" ? tvScreen(o.tv, t)
          : o.tv === "on" ? <g><circle cx={-80} cy={-280} r={46} fill="#F6C1D4" stroke={INK} strokeWidth={2} /><rect x={0} y={-320} width={150} height={20} rx={8} fill="#FFFFFF" /><rect x={0} y={-284} width={110} height={16} rx={8} fill="#FFFFFF" opacity={0.7} /></g>
          : <path d="M-190 -370 L-120 -370 L-200 -200 Z" fill="#FFFFFF" opacity={0.08} />}
        {R(-30, -140, 60, 20, "#1F2230", 3)}{R(-120, -150, 90, 24, "#2A2F3E", 4)}<circle cx={-48} cy={-138} r={4} fill="#4FD08A" />
        {plant(300, -120, 0.7, "tp", t, "#E9DFD0")}
      </g>)}
      {g(2660, FL + 10, <g>{R(-110, -560, 220, 560, "#8A5A3B", 6)}{R(-96, -540, 192, 330, "#BFE0EE", 4)}<path d="M-80 -520 L-40 -520 L-90 -300 Z" fill="#FFFFFF" opacity={0.35} />
        {[-470, -380, -290].map((y, i) => <g key={i}>{Ln(`M-96 ${y + 70} L96 ${y + 70}`, 3, INK, "sh" + i)}
          {i === 0 && <>{[-60, -20, 20, 60].map((x, j) => <g key={j}><ellipse cx={x} cy={y + 56} rx={16} ry={6} fill="#FFFFFF" stroke={INK} strokeWidth={1.6} /><path d={`M${x - 14} ${y + 56} q14 -26 28 0`} fill="#F6F4F0" stroke={INK} strokeWidth={1.6} /></g>)}</>}
          {i === 1 && <><path d={`M-60 ${y + 70} l0 -44 l-14 -10 l40 0 l-14 10 l0 44 Z`} fill="#E9B949" stroke={INK} strokeWidth={1.8} /><rect x={0} y={y + 20} width={60} height={50} rx={4} fill="#FBF4DE" stroke={INK} strokeWidth={1.8} /><circle cx={30} cy={y + 44} r={12} fill="#E9B949" stroke={INK} strokeWidth={1.4} /></>}
          {i === 2 && <>{[-70, -40, -10].map((x, j) => <rect key={j} x={x} y={y + 22} width={24} height={48} fill={["#B5452F", "#3E6FB0", "#4FA36A"][j]} stroke={INK} strokeWidth={1.6} />)}<path d={`M30 ${y + 70} q20 -50 50 0 Z`} fill="#E5784D" stroke={INK} strokeWidth={1.6} /></>}</g>)}
        {R(-96, -200, 192, 180, "#A8794E", 4)}{Ln("M0 -200 L0 -20", 2.4, INK, "c")}{C(-14, -110, 5, "#E9B949", "k1", 1.6)}{C(14, -110, 5, "#E9B949", "k2", 1.6)}</g>)}
      {/* arch to the dining / kitchen */}
      {g(2900, FL, <g>{S("M-120 0 L-120 -440 Q0 -540 120 -440 L120 0 Z", "#E4C9A8")}<path d="M-96 0 L-96 -432 Q0 -510 96 -432 L96 0 Z" fill="#F7E6CC" stroke={INK} strokeWidth={BL} /></g>)}
      {/* rug + coffee table (in front of the sofa) */}
      <ellipse cx={1560} cy={FL + 150} rx={520} ry={86} fill="#B5452F" stroke={INK} strokeWidth={BL} /><ellipse cx={1560} cy={FL + 150} rx={460} ry={66} fill="none" stroke="#F2C14E" strokeWidth={6} />
      <ellipse cx={1560} cy={FL + 150} rx={380} ry={48} fill="none" stroke="#F6E7C6" strokeWidth={4} strokeDasharray="14 10" />
      {g(1560, FL + 170, <g>{S("M-210 -90 L210 -90 L240 -60 L-240 -60 Z", "#A8794E")}{R(-240, -60, 480, 20, "#8A5A3B", 4)}{R(-226, -40, 16, 40, "#6A4A30", 2, "a")}{R(210, -40, 16, 40, "#6A4A30", 2, "b")}
        {g(-110, -86, ITEMS.newspaper({}), 0.6)}{o.remote !== false && <g>{R(20, -100, 56, 14, "#2A2F3E", 4, "rem")}{[30, 42, 54].map((x, i) => <circle key={i} cx={x} cy={-93} r={2.5} fill={["#E5484D", "#FFF", "#FFF"][i]} />)}</g>}
        {[110, 160].map((x, i) => <g key={i}><path d={`M${x - 14} -112 L${x + 14} -112 L${x + 10} -88 L${x - 10} -88 Z`} fill="#F6F4F0" stroke={INK} strokeWidth={2} /><path d={`M${x + 14} -106 q12 2 0 12`} fill="none" stroke={INK} strokeWidth={2} /></g>)}</g>)}
    </g>; },
  light: (c: RoomCtx) => c.opt?.power === false ? null : c.time === "night" ? <g><circle cx={1100} cy={FL - 300} r={260} fill="#FFD98A" opacity={0.16} /><circle cx={1100} cy={FL - 310} r={90} fill="#FFE9B0" opacity={0.28} /></g>
    : <g style={{ mixBlendMode: "screen" }} opacity={c.time === "evening" ? 0.4 : 0.24}><defs><linearGradient id="lrsun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.time === "evening" ? "#FFB070" : "#FFF3D0"} stopOpacity={0.9} /><stop offset="1" stopColor={c.time === "evening" ? "#FFB070" : "#FFF3D0"} stopOpacity={0.1} /></linearGradient></defs><path d={`M760 170 L1120 170 L1360 ${FL + 260} L900 ${FL + 260} Z`} fill="url(#lrsun)" /></g>,
  front: (c: RoomCtx) => c.opt?.fan === false ? null : fan(1560, 110, c.t, "fan"),
};

/* ═════════ KITCHEN + DINING (W 2800): dining table + pendant lamp (left) · fridge · counter: stove, cooker, utensils, masala dabba, sink, window (right) ═════════ */
ROOMS.kitchen = { W: 2800, floorY: FL,
  back: (c: RoomCtx) => { const t = c.t, o = c.opt ?? {}, night = c.time === "night";
    const ct = FL - 250; // counter top
    return <g>
      {shell(2800, "#F4E9D2", "#E9D6B2", "tile", "#E8E1D4", "sh")}
      {/* dining corner */}
      {photo(330, 140, 200, 140, "kp", "hills")}{clock(700, 170, 50, "kclk", o.clock_h ?? 10, o.clock_m ?? 0)}
      {g(840, 120, <g>{R(-70, 0, 140, 190, "#FBFAF6", 3)}<text x={0} y={34} textAnchor="middle" fontFamily="Arial Black" fontSize={20} fill="#B5452F">DECEMBER</text>{Array.from({ length: 20 }, (_, i) => <rect key={i} x={-56 + (i % 5) * 24} y={50 + Math.floor(i / 5) * 30} width={18} height={20} fill={i === 9 ? "#F28C38" : "#EDEBE4"} stroke={INK} strokeWidth={1} />)}{C(0, -10, 6, "#9A968C", "nail", 1.4)}</g>)}
      {/* fridge */}
      {g(1080, FL + 6, <g>{R(-130, -560, 260, 556, "#E3ECEF", 26)}{Ln("M-130 -360 L130 -360", BL, INK, "split")}{R(96, -520, 12, 120, "#B9C4CA", 6, "h1", 2)}{R(96, -330, 12, 160, "#B9C4CA", 6, "h2", 2)}
        {R(-96, -500, 70, 50, "#F6C1D4", 3, "n1", 1.6)}{R(-20, -470, 60, 70, "#FFF6C8", 3, "n2", 1.6)}{C(-60, -330, 14, "#F2C14E", "m1", 1.6)}{C(30, -310, 12, "#5FB8E8", "m2", 1.6)}{R(-100, -290, 90, 110, "#FBFAF6", 3, "n3", 1.6)}
        {[0, 1, 2, 3].map((i) => Ln(`M-90 ${-270 + i * 20} l70 0`, 1.4, "#9A968C", "nl" + i))}<text x={-56} y={-196} textAnchor="middle" fontFamily="Arial" fontSize={14} fill="#B5452F">NO SWEETS!</text>
        {R(-40, -240, 120, 90, "#FFFFFF", 3, "dr", 1.6)}{[0, 1, 2].map((i) => Ln(`M-28 ${-220 + i * 22} l90 0`, 2, "#3E6FB0", "dl" + i))}<path d={`M-116 -6 L116 -6`} stroke="#8C9AA2" strokeWidth={8} /></g>)}
      {/* counter run */}
      <rect x={1240} y={ct - 260} width={1700} height={260} fill="#FFFFFF" />
      {Array.from({ length: 30 }, (_, i) => Ln(`M${1240 + i * 60} ${ct - 260} L${1240 + i * 60} ${ct}`, 1.6, "#C9D6DA", "tv" + i))}{Array.from({ length: 5 }, (_, i) => Ln(`M1240 ${ct - 260 + i * 60} L2940 ${ct - 260 + i * 60}`, 1.6, "#C9D6DA", "th" + i))}
      {Array.from({ length: 14 }, (_, i) => <rect key={"tl" + i} x={1250 + i * 120} y={ct - 140} width={50} height={50} fill="#6FAFD0" opacity={0.6} transform={`rotate(45 ${1275 + i * 120} ${ct - 115})`} />)}
      {/* upper cabinets */}
      {[1300, 1560, 2380, 2640].map((x, i) => <g key={"uc" + i}>{R(x, 60, 240, 200, "#C98E5E", 6)}{R(x + 14, 74, 100, 172, "#D9A274", 4, "a", 2)}{R(x + 126, 74, 100, 172, "#D9A274", 4, "b", 2)}{R(x + 104, 150, 6, 30, "#E9B949", 2, "h", 1.4)}{R(x + 130, 150, 6, 30, "#E9B949", 2, "h2", 1.4)}</g>)}
      {/* chimney hood */}
      {g(1980, 60, <g>{R(-70, -80, 140, 160, "#C9CED6", 4)}{S("M-170 80 L170 80 L210 200 L-210 200 Z", "#DDE2E8")}{R(-210, 200, 420, 20, "#A9B0BA", 3)}<circle cx={130} cy={150} r={6} fill="#4FD08A" stroke={INK} strokeWidth={1.4} /></g>)}
      {/* utensil rack with steel plates */}
      {g(1560, 330, <g>{R(-110, 0, 220, 10, "#9AA3AE", 3)}{R(-110, 70, 220, 10, "#9AA3AE", 3)}{[-80, -50, -20, 10, 40, 70].map((x, i) => <ellipse key={i} cx={x} cy={30} rx={12} ry={40} fill="#DDE3EA" stroke={INK} strokeWidth={2} />)}
        {[-90, -60, -30].map((x, i) => <g key={"l" + i}><path d={`M${x + 200} 0 l0 90`} stroke={INK} strokeWidth={3} /><ellipse cx={x + 200} cy={100} rx={12} ry={8} fill="#C9CED6" stroke={INK} strokeWidth={2} /></g>)}</g>)}
      {/* window above the sink */}
      {windowGrill(2440, ct - 230, 280, 190, c.time, "kw", "#E2A33B", "trees")}
      {/* counter + cabinets below */}
      <rect x={1240} y={ct} width={1700} height={30} fill="#4A4652" stroke={INK} strokeWidth={BL} />{Ln(`M1240 ${ct + 8} L2940 ${ct + 8}`, 1.4, "#7A7682", "gr")}
      <rect x={1240} y={ct + 30} width={1700} height={FL - ct - 30} fill="#B98258" stroke={INK} strokeWidth={BL} />
      {[1240, 1480, 1720, 1960, 2200, 2440, 2680].map((x, i) => <g key={"lc" + i}>{R(x + 14, ct + 46, 212, FL - ct - 70, o.cabinet_open === i ? "#3A3044" : "#C99468", 4, "d", 2.4)}{R(x + 110, ct + 70, 20, 8, "#E9B949", 3, "h", 1.4)}</g>)}
      {o.cabinet_open === 3 && g(2080, FL - 26, <g>{S("M-46 0 L-46 -120 Q0 -150 46 -120 L46 0 Z", "#D7263D")}{R(-14, -160, 28, 20, "#3A3F4E", 4)}</g>)}
      {/* stove + pressure cooker + kadhai + tea pot */}
      {g(1980, ct, <g>{R(-160, -24, 320, 24, "#2A2F3E", 6)}{[-80, 80].map((x, i) => <ellipse key={i} cx={x} cy={-24} rx={50} ry={10} fill="#3A3F4E" stroke={INK} strokeWidth={2} />)}
        {S("M-130 -24 L-126 -120 Q-80 -146 -34 -120 L-30 -24 Z", "#C9CED6")}{R(-96, -160, 32, 22, "#2A2F3E", 4)}{Ln("M-130 -110 L-170 -118", 8, INK, "ch")}{Ln("M-130 -110 L-168 -117", 4, "#2A2F3E", "ch2")}
        {night ? null : <g opacity={0.8}>{[0, 1, 2].map((i) => <path key={i} d={`M${-84 + i * 8} -166 q-10 -20 0 -36 t0 -36`} fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.7} />)}</g>}
        {S("M30 -24 Q80 -100 130 -24 Z", "#5A5F6E")}{Ln("M30 -60 L0 -70 M130 -60 L160 -70", 5, INK, "kh")}
        {[-150, 150].map((x, i) => <circle key={i} cx={x} cy={-12} r={7} fill="#E9E4D6" stroke={INK} strokeWidth={1.6} />)}</g>)}
      {/* masala dabba + jars */}
      {g(1420, ct, <g>{S("M-90 0 L-90 -34 Q0 -50 90 -34 L90 0 Z", "#C9CED6")}<ellipse cx={0} cy={-36} rx={90} ry={14} fill="#DDE3EA" stroke={INK} strokeWidth={2} />
        {[["#E9B949", -40], ["#D7263D", 0], ["#7A4A2E", 40]].map(([cc, x], i) => <ellipse key={i} cx={x as number} cy={-38} rx={16} ry={6} fill={cc as string} stroke={INK} strokeWidth={1.4} />)}
        {[["#E9B949", 160], ["#E5784D", 230], ["#6AA84F", 300]].map(([cc, x], i) => <g key={"j" + i}>{R((x as number) - 26, -96, 52, 96, "#EAF4F6", 8, "jb", 2.4)}<rect x={(x as number) - 22} y={-60} width={44} height={56} rx={6} fill={cc as string} opacity={0.85} />{R((x as number) - 28, -110, 56, 18, "#C9502E", 5, "jl", 2)}</g>)}</g>)}
      {/* sink + tap + steel utensils */}
      {g(2580, ct, <g>{S("M-150 2 L150 2 L130 26 L-130 26 Z", "#C9CED6")}{Ln("M60 -4 L60 -80 Q60 -100 30 -100 L20 -100", 9, INK, "tap")}{Ln("M60 -4 L60 -80 Q60 -100 30 -100 L20 -100", 5, "#DDE3EA", "tap2")}
        {[[-90, -40], [-50, -30]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={30} ry={30} fill="#DDE3EA" stroke={INK} strokeWidth={2} />)}{R(-140, -56, 50, 56, "#C9CED6", 6)}</g>)}
      {/* microwave + rice bin on the right */}
      {g(2830, ct, <g>{R(-90, -120, 180, 120, "#2A2F3E", 10)}{R(-76, -106, 110, 92, "#3E4458", 4, "w", 2)}{[0, 1, 2].map((i) => <circle key={i} cx={60} cy={-90 + i * 26} r={6} fill="#C9CED6" stroke={INK} strokeWidth={1.4} />)}</g>)}
      {/* dining table + 2 back chairs + pendant lamp */}
      {g(560, 0, <g>
        <path d={`M0 0 L0 ${FL - 520}`} stroke={INK} strokeWidth={4} />
        {S(`M-110 ${FL - 460} Q0 ${FL - 560} 110 ${FL - 460} Z`, "#3E5A4E")}<ellipse cx={0} cy={FL - 460} rx={110} ry={16} fill={o.lamp === "on" || night ? "#FFF6D0" : "#E6E0C8"} stroke={INK} strokeWidth={BL} />
        {[-240, 240].map((x, i) => <g key={"bc" + i}>{R(x - 60, FL - 270, 120, 200, "#8A5A3B", 10)}{R(x - 44, FL - 254, 88, 120, "#A8794E", 6, "cb", 2)}{R(x - 70, FL - 80, 140, 20, "#8A5A3B", 4, "cs")}</g>)}
      </g>)}
      {/* sweet box on the dining table comes from the shot (ITEMS.sweet_box) */}
    </g>; },
  front: (c: RoomCtx) => {
    if (c.opt?.table === false) return null;
    return g(560, FL + 10, <g>
      {S("M-330 -190 L330 -190 L370 -150 L-370 -150 Z", "#B98258")}{R(-370, -150, 740, 24, "#9A6A42", 4)}
      {S("M-360 -150 L360 -150 L352 -96 L-352 -96 Z", "#F6F0E4", 2.6)}{Array.from({ length: 18 }, (_, i) => <path key={i} d={`M${-352 + i * 39} -96 q20 14 39 0`} fill="#F6F0E4" stroke={INK} strokeWidth={2} />)}
      {Array.from({ length: 9 }, (_, i) => <rect key={"ck" + i} x={-340 + i * 80} y={-146} width={40} height={46} fill="#E5484D" opacity={0.18} />)}
      {[-330, 310].map((x, i) => R(x, -126, 22, 126, "#7A5234", 3, "lg" + i))}
      {c.opt?.fruit !== false && <g>{S("M120 -190 Q170 -150 220 -190 Z", "#C9CED6")}<circle cx={150} cy={-200} r={18} fill="#E5484D" stroke={INK} strokeWidth={2} /><circle cx={180} cy={-206} r={16} fill="#F2C14E" stroke={INK} strokeWidth={2} /><path d="M196 -214 q30 -20 40 10 q-20 -6 -40 -10 Z" fill="#F2D23A" stroke={INK} strokeWidth={2} /></g>}
      {c.opt?.jug !== false && <g>{S("M-260 -190 L-262 -270 Q-240 -284 -214 -270 L-216 -190 Z", "#DDE3EA")}<path d="M-216 -250 q22 4 4 34" fill="none" stroke={INK} strokeWidth={3} />{[-196, -170].map((x, i) => S(`M${x - 12} -190 L${x - 12} -232 L${x + 12} -232 L${x + 12} -190 Z`, "#E8F2F6", 2, "gl" + i))}</g>}
    </g>);
  },
  light: (c: RoomCtx) => c.time === "night" ? <g><path d={`M450 ${FL - 460} L670 ${FL - 460} L900 ${FL + 120} L220 ${FL + 120} Z`} fill="#FFF3C4" opacity={c.opt?.lamp === "on" ? 0.1 : 0.03} style={{ mixBlendMode: "screen" }} /></g>
    : <g style={{ mixBlendMode: "screen" }} opacity={0.22}><defs><linearGradient id="ktsun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF3D0" stopOpacity={0.9} /><stop offset="1" stopColor="#FFF3D0" stopOpacity={0.1} /></linearGradient></defs><path d={`M2440 ${FL - 480} L2720 ${FL - 480} L2620 ${FL + 200} L2200 ${FL + 200} Z`} fill="url(#ktsun)" /></g>,
};

/* ═════════ KIDS' ROOM (W 2400): bunk bed (Pinky top, Chintu bottom) · study desk + laptop · posters · ring light + phone tripod · cricket kit ═════════ */
ROOMS.kids_room = { W: 2400, floorY: FL,
  back: (c: RoomCtx) => { const t = c.t, night = c.time === "night";
    return <g>
      {shell(2400, "#CFE3F2", "#B9D2E6", "wood", "#C8935F", "sh")}
      {Array.from({ length: 14 }, (_, i) => <path key={"st" + i} d={`M${120 + (i * 173) % 2200} ${80 + (i * 97) % 260} l6 14 l14 2 l-10 10 l2 14 l-12 -7 l-12 7 l2 -14 l-10 -10 l14 -2 Z`} fill="#FFF1B8" stroke={INK} strokeWidth={1.6} opacity={0.9} />)}
      {windowGrill(1080, 160, 300, 280, c.time, "kw", "#F28FB5", "buildings")}
      {photo(160, 150, 170, 230, "p1", "poster_space", -3)}{photo(1530, 140, 150, 200, "p2", "poster_cricket", 2)}
      {/* fairy lights */}
      {Array.from({ length: 22 }, (_, i) => { const x = 120 + i * 50, y = 60 + 20 * Math.sin(i * 0.9); return <g key={"fl" + i}><circle cx={x} cy={y + 14} r={7} fill={["#F2C14E", "#F28FB5", "#7FD3F0", "#9BE07A"][i % 4]} stroke={INK} strokeWidth={1.4} opacity={night ? 1 : 0.85} />{night && <circle cx={x} cy={y + 14} r={18} fill={["#F2C14E", "#F28FB5", "#7FD3F0", "#9BE07A"][i % 4]} opacity={0.3} />}</g>; })}
      {Ln(Array.from({ length: 22 }, (_, i) => `${i ? "L" : "M"}${120 + i * 50} ${60 + 20 * Math.sin(i * 0.9)}`).join(" "), 2, INK, "wire")}
      {/* bunk bed */}
      {g(600, FL + 30, <g>
        {[-260, 260].map((x, i) => R(x - 14, -560, 28, 560, "#8A5A3B", 4, "post" + i))}
        {R(-260, -480, 520, 30, "#8A5A3B", 4, "top")}{S("M-246 -500 L246 -500 L246 -480 L-246 -480 Z", "#F6F4F0")}{S("M-240 -540 C-200 -560 -120 -556 -80 -520 L-80 -500 L-240 -500 Z", "#F6C1D4")}
        {S("M-60 -498 Q60 -540 246 -506 L246 -480 L-60 -480 Z", "#B9A3E3")}{Ln("M-30 -500 q60 -14 120 -10 M40 -496 q60 -10 120 -6", 1.6, "#8F78C4")}
        {R(-260, -600, 520, 24, "#8A5A3B", 4, "rail")}{[0, 1, 2, 3, 4].map((i) => Ln(`M${180 + 0} ${-560 + i * 0} L${180} ${-480}`, 0, INK, "x" + i))}
        {[-440, -380, -320, -260, -200].map((y, i) => R(200, y, 60, 10, "#A8794E", 3, "rung" + i, 2))}
        {R(-260, -150, 520, 34, "#8A5A3B", 4, "low")}{S("M-246 -170 L246 -170 L246 -150 L-246 -150 Z", "#F6F4F0")}{S("M-240 -214 C-200 -234 -120 -230 -80 -194 L-80 -170 L-240 -170 Z", "#BFE6F7")}
        {S("M-60 -168 Q60 -210 246 -176 L246 -150 L-60 -150 Z", "#F28C38")}{[0, 1, 2, 3].map((i) => <path key={i} d={`M${-20 + i * 60} -176 l10 -8 l10 8 l-10 8 Z`} fill="#F6F4F0" stroke={INK} strokeWidth={1.4} />)}
        {/* toys on the lower bunk */}
        <g transform="translate(-150 -196)"><circle r={22} fill="#E5484D" stroke={INK} strokeWidth={2.4} /><path d="M-22 0 L22 0 M0 -22 L0 22" stroke="#FFF" strokeWidth={3} /></g>
        {g(120, -196, <g>{R(-30, -40, 60, 40, "#4FA36A", 6, "t", 2.4)}<circle cx={-14} cy={0} r={10} fill="#2A2F3E" stroke={INK} strokeWidth={2} /><circle cx={14} cy={0} r={10} fill="#2A2F3E" stroke={INK} strokeWidth={2} /></g>)}
      </g>)}
      {/* desk + laptop + lamp + books + ring light + tripod */}
      {g(1800, FL + 20, <g>
        {R(-280, -260, 560, 26, "#B98258", 4)}{R(-270, -234, 26, 234, "#9A6A42", 3, "l1")}{R(244, -234, 26, 234, "#9A6A42", 3, "l2")}{R(100, -234, 140, 160, "#A8794E", 4, "dr")}{R(150, -170, 40, 8, "#E9B949", 3, "dh", 1.4)}
        {S("M-150 -260 L-150 -270 L30 -270 L30 -260 Z", "#3A3F4E")}{R(-140, -400, 160, 130, "#2A2F3E", 8)}<rect x={-130} y={-390} width={140} height={110} rx={4} fill={night ? "#7FC8E0" : "#3E4458"} stroke={INK} strokeWidth={2} />
        {night && <path d="M-120 -380 L-20 -380 L-60 -300 Z" fill="#FFFFFF" opacity={0.25} />}<circle cx={-60} cy={-336} r={10} fill="#F6C1D4" stroke={INK} strokeWidth={1.6} />
        {[[60, "#E5484D", 70], [86, "#3E6FB0", 90], [110, "#F2C14E", 60], [134, "#4FA36A", 80]].map(([x, cc, h], i) => R(x as number, -260 - (h as number), 22, h as number, cc as string, 2, "bk" + i, 2.2))}
        {g(-230, -260, <g>{Ln("M0 0 L20 -120 L-30 -180", 6, INK, "a")}{Ln("M0 0 L20 -120 L-30 -180", 3, "#5A5F6E", "a2")}{S("M-70 -200 L10 -170 L-10 -150 Z", "#F2C14E")}</g>)}
        {g(-420, 0, <g>{Ln("M0 0 L-40 0 M0 0 L40 0 M0 0 L0 -300", 4, INK, "tp")}<circle cx={0} cy={-370} r={70} fill="none" stroke={INK} strokeWidth={16} /><circle cx={0} cy={-370} r={70} fill="none" stroke="#FFF6E0" strokeWidth={9} />{ITEMS.phone({ case: "#F28FB5" })}</g>)}
        {R(-20, -60, 120, 60, "#3E6FB0", 10, "bag")}{S("M0 -60 Q40 -100 80 -60", "none")}
      </g>)}
      {/* cricket bat + clothes chair */}
      {g(2260, FL + 20, <g transform="rotate(-12)">{R(-8, -280, 16, 80, "#3E4250", 4)}{S("M-22 -206 L22 -206 L24 -10 Q0 4 -24 -10 Z", "#E8C98A")}</g>)}
      <ellipse cx={1200} cy={FL + 140} rx={320} ry={60} fill="#7FB3AE" stroke={INK} strokeWidth={BL} /><ellipse cx={1200} cy={FL + 140} rx={260} ry={42} fill="none" stroke="#F6F4F0" strokeWidth={6} strokeDasharray="20 12" />
      {g(1150, FL + 150, <g>{S("M-40 -10 Q-10 -30 30 -12 L40 4 L-40 6 Z", "#3B4A78")}{S("M10 -14 q30 -16 60 0 l-4 14 l-56 0 Z", "#F28C38")}</g>)}
      {night && <g>{[0, 1].map((i) => <circle key={i} cx={1800 - 60} cy={FL - 330} r={60 + i * 50} fill="#7FC8E0" opacity={0.12} />)}</g>}
    </g>; },
};

/* ═════════ DADI'S ROOM (W 2200): steel almirah (the stash) · single bed with floral sheet · side table (teeth glass, radio, pills, alarm clock) · old photo · knitting basket ═════════ */
ROOMS.dadi_room = { W: 2200, floorY: FL,
  back: (c: RoomCtx) => { const o = c.opt ?? {}, open = o.almirah === "open";
    return <g>
      {shell(2200, "#EFE6C6", "#E0D2A6", "marble", "#ECE4D6", "sh")}
      {Array.from({ length: 12 }, (_, i) => <g key={"wp" + i} opacity={0.35}>{Array.from({ length: 6 }, (_, j) => <path key={j} d={`M${i * 190 + 40} ${70 + j * 100} q10 -16 20 0 q-10 16 -20 0 Z`} fill="#C9A24A" />)}</g>)}
      {windowGrill(1300, 170, 280, 260, c.time, "dw", "#9B4A5C", "trees")}
      {photo(240, 150, 150, 190, "dp", "old")}{photo(460, 190, 120, 90, "dp2", "family", 3)}
      {clock(1780, 150, 40, "dclk", o.clock_h ?? 6, o.clock_m ?? 30)}
      {g(1780, 300, <g>{R(-60, 0, 120, 150, "#FBFAF6", 3)}<text x={0} y={30} textAnchor="middle" fontFamily="Arial Black" fontSize={16} fill="#B5452F">2026</text>{Array.from({ length: 12 }, (_, i) => <rect key={i} x={-48 + (i % 4) * 26} y={44 + Math.floor(i / 4) * 30} width={20} height={20} fill="#EDEBE4" stroke={INK} strokeWidth={1} />)}</g>)}
      {/* steel almirah */}
      {g(700, FL + 10, <g>
        {R(-220, -620, 440, 616, "#B9C3CC", 10)}{R(-220, -620, 440, 40, "#A3AEB8", 10, "cap")}
        {open ? <g>
          <rect x={-200} y={-560} width={400} height={540} fill="#4A4458" stroke={INK} strokeWidth={BL} />
          {[-420, -280, -140].map((y, i) => <g key={i}>{Ln(`M-200 ${y} L200 ${y}`, 4, INK, "s" + i)}</g>)}
          {[["#E5484D", -170, -430], ["#F2C14E", -120, -430], ["#4FA36A", -70, -430]].map(([cc, x, y], i) => R(x as number, (y as number) - 50, 46, 50, cc as string, 3, "cl" + i, 2))}
          {[[-180, -150, "#B5452F"], [-120, -150, "#E9B949"]].map(([x, y, cc], i) => R(x as number, (y as number) - 120, 50, 120, cc as string, 4, "sr" + i, 2))}
          <g transform="translate(60 -280)">{ITEMS.sweet_box({ n: 6, glow: true, text: "DADI ONLY" })}</g>
          <g transform="translate(-120 -280)">{ITEMS.sweet_box({ n: 6, text: "Gupta Sweets" })}</g>
          {S("M-200 -560 L-300 -580 L-300 -10 L-200 -20 Z", "#C9D2DA")}{S("M200 -560 L300 -580 L300 -10 L200 -20 Z", "#C9D2DA")}
          {R(-290, -320, 14, 60, "#8C96A0", 4, "h1", 2)}{R(276, -320, 14, 60, "#8C96A0", 4, "h2", 2)}
        </g> : <g>
          {R(-200, -560, 196, 540, "#C9D2DA", 6, "d1")}{R(4, -560, 196, 540, "#C9D2DA", 6, "d2")}
          {Ln("M-170 -530 L-40 -530 L-110 -200 Z", 0, INK, "x")}<path d="M-180 -540 L-120 -540 L-180 -300 Z" fill="#FFFFFF" opacity={0.35} />
          {R(-26, -330, 12, 60, "#8C96A0", 4, "h1", 2)}{R(14, -330, 12, 60, "#8C96A0", 4, "h2", 2)}{C(30, -250, 8, "#E9B949", "lock", 2)}
          {R(-160, -60, 120, 30, "#F6F4F0", 4, "lb", 2)}<text x={-100} y={-38} textAnchor="middle" fontFamily="Arial" fontSize={14} fill="#6A6F7E">STEELWELL</text>
        </g>}
        {R(-206, -4, 412, 14, "#8C96A0", 3, "base")}
      </g>)}
      {/* bed */}
      {g(1350, FL + 40, <g>
        {R(-380, -330, 40, 330, "#7A4A2E", 6, "hb")}{R(-380, -210, 760, 70, "#8A5A3B", 6, "fr")}
        {S("M-340 -230 L380 -230 L380 -200 L-340 -200 Z", "#F6F4F0")}
        {S("M-340 -240 C-200 -260 200 -262 380 -236 L390 -150 L-340 -150 Z", "#F2C9D8")}
        {Array.from({ length: 10 }, (_, i) => <g key={i} transform={`translate(${-300 + i * 70} ${-196 + (i % 2) * 18})`}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-8} rx={6} ry={10} fill="#E5484D" transform={`rotate(${a})`} opacity={0.75} />)}<circle r={4} fill="#F2C14E" /></g>)}
        {S("M-330 -290 C-290 -312 -200 -306 -170 -270 L-176 -236 L-330 -236 Z", "#FBFAF6")}{Ln("M-310 -270 q40 -10 110 4", 1.6, "#C9C2B4")}
        {R(370, -270, 24, 270, "#7A4A2E", 6, "ft")}{R(-376, -140, 20, 140, "#6A4A30", 3, "l1")}{R(350, -140, 20, 140, "#6A4A30", 3, "l2")}
        {S("M120 -236 C160 -250 280 -248 300 -230 L300 -200 L120 -206 Z", "#9B4A5C")}{Array.from({ length: 5 }, (_, i) => Ln(`M${134 + i * 32} -236 l0 30`, 1.6, "#7A3346", "sh" + i))}
      </g>)}
      {/* side table: teeth glass, radio, pills, alarm clock, glasses case */}
      {g(1880, FL + 20, <g>
        {R(-110, -200, 220, 20, "#9A6A42", 4)}{R(-100, -180, 200, 180, "#A8794E", 4, "b")}{R(-80, -160, 160, 60, "#B98258", 3, "d", 2)}{C(0, -130, 6, "#E9B949", "k", 1.6)}
        <g transform="translate(-60 -200)">{ITEMS.teeth_glass({})}</g>
        {g(30, -200, <g>{R(-50, -60, 100, 60, "#7A3B2E", 10)}{C(-22, -30, 18, "#C9B79C", "spk", 2)}{Array.from({ length: 4 }, (_, i) => Ln(`M8 ${-46 + i * 10} l32 0`, 2, "#3A2A24", i))}{Ln("M30 -60 L60 -100", 3, INK, "ant")}</g>)}
        {g(80, -200, <g>{R(-6, -24, 12, 24, "#F6F4F0", 3, "p1", 1.6)}{R(8, -18, 12, 18, "#F28C38", 3, "p2", 1.6)}</g>)}
      </g>)}
      {/* knitting basket + stick + slippers */}
      {g(260, FL + 120, <g>{S("M-70 0 L-80 -70 L80 -70 L70 0 Z", "#C9A24A")}{Array.from({ length: 5 }, (_, i) => Ln(`M-76 ${-60 + i * 12} L76 ${-60 + i * 12}`, 1.4, "#9A7A2A", i))}<circle cx={-20} cy={-80} r={24} fill="#9B4A5C" stroke={INK} strokeWidth={2.4} /><circle cx={20} cy={-76} r={20} fill="#5FA89F" stroke={INK} strokeWidth={2.4} />{Ln("M-30 -110 L30 -40 M-10 -116 L44 -46", 3, "#C9CED6", "nd")}</g>)}
      {g(1050, FL + 140, <g>{[0, 1].map((i) => <g key={i} transform={`translate(${i * 60} ${i * 6})`}><ellipse cx={0} cy={0} rx={30} ry={12} fill="#6A4A3A" stroke={INK} strokeWidth={2.4} /><path d="M-18 -4 Q0 -20 18 -4" fill="none" stroke="#9B4A5C" strokeWidth={8} /></g>)}</g>)}
    </g>; },
  light: (c: RoomCtx) => c.time === "night" ? <g><circle cx={1880} cy={FL - 300} r={220} fill="#FFD98A" opacity={0.14} /></g>
    : <g style={{ mixBlendMode: "screen" }} opacity={c.time === "evening" ? 0.5 : 0.3}><path d={`M1300 170 L1580 170 L1700 ${FL + 260} L1300 ${FL + 260} Z`} fill={c.time === "evening" ? "#FFB070" : "#FFF3D0"} /></g>,
};

/* ═════════ BUILDING (outside, establishing shot): 4-floor apartment block, flat 302 window lit ═════════ */
ROOMS.building = { W: 1920, floorY: 900,
  back: (c: RoomCtx) => { const night = c.time === "night", [s0, s1] = sky(c.time);
    return <g>
      <defs><linearGradient id="bsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={s0} /><stop offset="1" stopColor={s1} /></linearGradient></defs>
      <rect x={-400} y={-400} width={2800} height={1600} fill="url(#bsky)" />
      {night && <>{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 173) % 1920} cy={(i * 59) % 420} r={i % 5 ? 2 : 3.5} fill="#FFF" opacity={0.8} />)}{C(1640, 150, 50, "#FBF6E0", "moon", 2)}<circle cx={1625} cy={140} r={9} fill="#EAE2C4" /><circle cx={1655} cy={170} r={6} fill="#EAE2C4" /></>}
      {[[0, 520, 280, "#3A3F66"], [1550, 480, 400, "#343A60"]].map(([x, y, w, cc], i) => <g key={i}><rect x={x as number} y={y as number} width={w as number} height={700} fill={night ? cc as string : "#D7C9B6"} stroke={INK} strokeWidth={2} />
        {Array.from({ length: 16 }, (_, j) => <rect key={j} x={(x as number) + 20 + (j % 4) * 64} y={(y as number) + 30 + Math.floor(j / 4) * 90} width={36} height={44} fill={night ? (j % 3 ? "#2A2E50" : "#F7D27A") : "#9FC6DB"} stroke={INK} strokeWidth={1.4} />)}</g>)}
      {g(960, 900, <g>
        {R(-520, -760, 1040, 760, night ? "#C9A982" : "#E9C79E", 6)}{R(-540, -790, 1080, 40, night ? "#9A7A5A" : "#C99E72", 6, "roof")}
        {R(-70, -80, 140, 80, "#7A5236", 4, "gate")}{Ln("M-70 -40 L70 -40", 2, INK, "g1")}<rect x={-120} y={-130} width={240} height={36} fill="#F6EEDB" stroke={INK} strokeWidth={2.4} /><text x={0} y={-104} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={22} fill="#5A3A28">SHANTI APARTMENTS</text>
        {[0, 1, 2, 3].map((fl) => [0, 1, 2, 3].map((k) => { const x = -440 + k * 230, y = -720 + fl * 160, flat = `${4 - fl}0${k + 1}`, lit = flat === "302" ? true : night ? (fl + k) % 3 === 0 : false;
          return <g key={fl + "-" + k}>{R(x, y, 170, 110, lit ? "#FFD97A" : night ? "#2E3456" : "#A9CFE0", 3, "w", 2.6)}
            {lit && flat === "302" && <circle cx={x + 85} cy={y + 55} r={110} fill="#FFE39A" opacity={0.25} />}
            {Ln(`M${x + 85} ${y} L${x + 85} ${y + 110}`, 2, INK, "m")}{Array.from({ length: 5 }, (_, j) => Ln(`M${x + 14 + j * 34} ${y} L${x + 14 + j * 34} ${y + 110}`, 1.4, "#3A3A44", "gb" + j, 0.6))}
            {R(x - 14, y + 110, 198, 14, night ? "#8A6A4A" : "#B98A5E", 2, "sill", 2)}
            {k % 2 === 0 && fl !== 3 && <g>{R(x + 10, y + 124, 150, 8, "#5A5F6E", 0, "bal", 1.6)}{Array.from({ length: 6 }, (_, j) => Ln(`M${x + 16 + j * 28} ${y + 124} l0 22`, 2, "#5A5F6E", "br" + j))}</g>}
          </g>; }))}
        {g(420, -170, <g>{[0, 1, 2].map((i) => <path key={i} d={`M${-40 + i * 30} 0 q10 -30 0 -60`} fill="none" stroke="#5A5F6E" strokeWidth={2} />)}</g>)}
      </g>)}
      <rect x={-400} y={900} width={2800} height={400} fill={night ? "#2A2B3E" : "#8C8A86"} />{Ln("M-400 900 L2400 900", BL, INK, "rd")}
      {Array.from({ length: 10 }, (_, i) => <rect key={"ln" + i} x={i * 220} y={990} width={110} height={10} fill="#F2C14E" opacity={0.7} />)}
      {[[140, 900], [1780, 900]].map(([x, y], i) => <g key={"tr" + i}><rect x={x - 9} y={y - 220} width={18} height={220} fill="#5A3A28" stroke={INK} strokeWidth={2.4} /><circle cx={x} cy={y - 260} r={90} fill={night ? "#1E3A3A" : "#5FA86A"} stroke={INK} strokeWidth={2.6} /></g>)}
      {g(380, 900, <g>{R(-6, -300, 12, 300, "#3A3F4E", 2)}{Ln("M0 -300 L40 -300", 6, "#3A3F4E", "a")}<circle cx={48} cy={-296} r={14} fill={night ? "#FFE9A0" : "#DDD"} stroke={INK} strokeWidth={2} />{night && <path d="M48 -290 L-60 0 L160 0 Z" fill="#FFE9A0" opacity={0.15} />}</g>)}
    </g>; },
};

/* ═════════ FLOOR PLAN of flat 302 (top view) — the "home bible" every episode follows ═════════ */
ROOMS.floorplan = { W: 1920, floorY: 1000,
  back: () => {
    const wall = (d: string, k: string) => <path key={k} d={d} fill="none" stroke={INK} strokeWidth={14} strokeLinecap="square" />;
    const lab = (x: number, y: number, t: string, sub: string, k: string) => <g key={k}><text x={x} y={y} textAnchor="middle" fontFamily="'Arial Black', sans-serif" fontSize={30} fill={INK}>{t}</text><text x={x} y={y + 30} textAnchor="middle" fontFamily="Arial, sans-serif" fontSize={19} fill="#6A5F66">{sub}</text></g>;
    const fur = (x: number, y: number, w: number, h: number, c: string, k: string, rx = 6) => <rect key={k} x={x} y={y} width={w} height={h} rx={rx} fill={c} stroke={INK} strokeWidth={3} />;
    return <g>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#F3EEE6" />
      {Array.from({ length: 40 }, (_, i) => <path key={"gx" + i} d={`M${i * 60} 0 L${i * 60} 1080`} stroke="#E4DCD0" strokeWidth={1} />)}{Array.from({ length: 20 }, (_, i) => <path key={"gy" + i} d={`M0 ${i * 60} L1920 ${i * 60}`} stroke="#E4DCD0" strokeWidth={1} />)}
      <text x={960} y={70} textAnchor="middle" fontFamily="'Arial Black', sans-serif" fontSize={44} fill={INK}>FLAT 302 · SHANTI APARTMENTS</text>
      <text x={960} y={108} textAnchor="middle" fontFamily="Arial, sans-serif" fontSize={22} fill="#6A5F66">The family home — same layout in every episode (doors, windows and furniture never move)</text>
      {/* room fills */}
      <rect x={220} y={160} width={760} height={460} fill="#F3DCC4" /><rect x={980} y={160} width={720} height={460} fill="#F4E9D2" />
      <rect x={220} y={620} width={520} height={360} fill="#CFE3F2" /><rect x={740} y={620} width={520} height={360} fill="#EFE6C6" /><rect x={1260} y={620} width={440} height={360} fill="#E9E1F3" />
      <rect x={1700} y={160} width={160} height={460} fill="#DDEBD8" />
      {/* furniture */}
      {fur(560, 200, 300, 70, "#6E97D8", "sofa")}{fur(620, 300, 180, 70, "#A8794E", "ct")}<ellipse cx={710} cy={335} rx={220} ry={90} fill="none" stroke="#B5452F" strokeWidth={4} />{fur(250, 470, 60, 120, "#9A6440", "door")}
      {fur(300, 200, 80, 60, "#B98258", "rack")}{fur(860, 520, 100, 70, "#5E86C9", "chair")}{fur(880, 230, 60, 200, "#8A5A3B", "tvu")}
      {fur(1040, 330, 240, 140, "#B98258", "dt", 10)}{[1060, 1150, 1240].map((x, i) => fur(x, 300, 40, 26, "#8A5A3B", "c" + i))}{[1060, 1150, 1240].map((x, i) => fur(x, 474, 40, 26, "#8A5A3B", "cc" + i))}
      <circle cx={1160} cy={400} r={30} fill="#FFF6D0" stroke={INK} strokeWidth={2} strokeDasharray="5 4" />
      {fur(1330, 180, 100, 90, "#E3ECEF", "fr")}{fur(1450, 180, 240, 70, "#4A4652", "cnt")}{fur(1620, 250, 70, 300, "#4A4652", "cnt2")}{fur(1470, 190, 80, 40, "#2A2F3E", "stove")}{fur(1630, 400, 50, 70, "#C9CED6", "sink")}
      {fur(250, 650, 170, 260, "#8A5A3B", "bunk")}{fur(540, 650, 180, 70, "#B98258", "desk")}{fur(430, 870, 60, 60, "#7FB3AE", "rug", 30)}
      {fur(780, 650, 160, 70, "#B9C3CC", "alm")}{fur(1000, 700, 220, 240, "#F2C9D8", "bed")}{fur(1220, 700, 40, 60, "#A8794E", "side")}
      {fur(1300, 660, 300, 250, "#C9B3D6", "mbed")}{fur(1610, 660, 70, 160, "#8A5A3B", "wd")}
      {/* walls */}
      {wall("M220 160 L1860 160 L1860 620 L1700 620 M1700 160 L1700 520 M220 160 L220 980 L1700 980 L1700 620 M220 620 L460 620 M560 620 L860 620 M960 620 L1350 620 M1450 620 L1700 620 M740 620 L740 980 M1260 620 L1260 980 M980 160 L980 260 M980 420 L980 620", "w")}
      {/* windows (blue) + door swing */}
      {[[600, 160, 760, 160], [1500, 160, 1640, 160], [300, 980, 460, 980], [1020, 980, 1160, 980], [1860, 260, 1860, 420]].map(([a, b, c2, d], i) => <path key={"win" + i} d={`M${a} ${b} L${c2} ${d}`} stroke="#5FB8E8" strokeWidth={10} />)}
      <path d="M220 470 A110 110 0 0 1 330 580" fill="none" stroke={INK} strokeWidth={2} strokeDasharray="6 5" />
      {lab(600, 450, "LIVING ROOM", "main door · sofa · TV · Dadi's chair", "l1")}{lab(1180, 560, "DINING + KITCHEN", "table + lamp · fridge · stove", "l2")}
      {lab(480, 790, "KIDS' ROOM", "Pinky + Chintu · bunk bed", "l3")}{lab(1000, 960, "DADI'S ROOM", "steel almirah (stash)", "l4")}{lab(1480, 940, "MOM + PAPA", "bedroom", "l5")}{lab(1780, 470, "BALCONY", "plants", "l6")}
      <g transform="translate(1790 900)"><circle r={50} fill="#FFF" stroke={INK} strokeWidth={3} /><path d="M0 -40 L14 0 L0 -8 L-14 0 Z" fill="#E5484D" stroke={INK} strokeWidth={2} /><text y={34} textAnchor="middle" fontFamily="Arial Black" fontSize={20}>N</text></g>
    </g>; },
};
