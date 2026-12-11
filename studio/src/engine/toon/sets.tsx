/* TOON SETS — the family's home (fixed layout, every room drawn in detail) + props, in the same ink style as the characters.
   Rooms are wide worlds (x 0..W, floor line ≈ y 700); the shot camera frames any part of them. */
import React from "react";
import { INK, El, shade } from "./rig";

export type RoomCtx = { t: number; time: string; opt?: any };
export type Room = { W: number; floorY: number; back: (c: RoomCtx) => El; front?: (c: RoomCtx) => El; light?: (c: RoomCtx) => El };
const BL = 3.6; // set ink width (thinner than characters → characters pop)
const r1 = (n: number) => Math.round(n * 10) / 10;
export const S = (d: string, fill: string, w = BL, k?: string | number, op?: number) => <path key={k} d={d} fill={fill} stroke={INK} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" opacity={op} />;
export const Ln = (d: string, w = BL * 0.7, c = INK, k?: string | number, op?: number) => <path key={k} d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={op} />;
const R = (x: number, y: number, w: number, h: number, fill: string, rx = 0, k?: string | number, sw = BL) => <rect key={k} x={r1(x)} y={r1(y)} width={r1(w)} height={r1(h)} rx={rx} fill={fill} stroke={INK} strokeWidth={sw} />;

/* ═════════ ITEMS (props), origin = bottom centre unless noted ═════════ */
export const ITEMS: Record<string, (o: any) => El> = {
  laddoo: (o) => <g><circle cx={0} cy={-22} r={22} fill="#F2A23A" stroke={INK} strokeWidth={BL} />{[[-8, -30], [6, -16], [10, -32], [-10, -14], [0, -24]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.2} fill="#C9721E" />)}
    <path d="M-12 -34 q6 -6 14 -4" fill="none" stroke="#FFD08A" strokeWidth={4} strokeLinecap="round" />{o.glow && <circle cx={0} cy={-22} r={60} fill="#FFE39A" opacity={0.35} />}</g>,
  sweet_box: (o) => { const n = o.n ?? 1; const pos = [[-52, -30], [0, -30], [52, -30], [-52, -6], [0, -6], [52, -6]];
    return <g>
      {o.glow && <ellipse cx={0} cy={-40} rx={170} ry={90} fill="#FFE39A" opacity={0.45} />}
      {S("M-92 -64 L-104 -150 L104 -150 L92 -64 Z", "#F6E2B8")}{Ln("M-96 -140 L96 -140", 2, "#E0C28E")}
      <text x={0} y={-98} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={24} fill="#B5452F">{o.text ?? "Gupta Sweets"}</text>
      <path d="M-30 -86 q30 -14 60 0" fill="none" stroke="#B5452F" strokeWidth={2.5} />
      {S("M-96 -64 L96 -64 L90 0 L-90 0 Z", "#D9572F")}{S("M-84 -56 L84 -56 L80 -8 L-80 -8 Z", "#F9EBCB", 2.4)}
      {Array.from({ length: 8 }, (_, i) => Ln(`M${-80 + i * 23} -56 l0 48`, 1.2, "#E8D2A6", "g" + i))}
      {pos.slice(0, n).map(([x, y], i) => <g key={i} transform={`translate(${x} ${y + 22})`}><circle cx={0} cy={-22} r={20} fill="#F2A23A" stroke={INK} strokeWidth={BL} /><circle cx={-6} cy={-28} r={2} fill="#C9721E" /><circle cx={7} cy={-18} r={2} fill="#C9721E" /><path d="M-10 -32 q6 -6 13 -4" fill="none" stroke="#FFD08A" strokeWidth={3.5} strokeLinecap="round" /></g>)}
      {n === 0 && <g>{[[-40, -20], [-30, -14], [20, -30], [44, -16], [6, -12]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} fill="#E2B060" stroke={INK} strokeWidth={1} />)}</g>}
    </g>; },
  phone: (o) => <g transform="rotate(-8)"><rect x={-17} y={-62} width={34} height={64} rx={7} fill={o.case ?? "#F28FB5"} stroke={INK} strokeWidth={BL} /><rect x={-12} y={-56} width={24} height={50} rx={4} fill={o.on === false ? "#2A2F3E" : "#9AD4F0"} stroke={INK} strokeWidth={1.6} />
    {o.on !== false && <><rect x={-8} y={-50} width={16} height={6} rx={2} fill="#FFFFFF" /><rect x={-8} y={-40} width={12} height={4} rx={2} fill="#FFFFFF" opacity={0.7} /><circle cx={0} cy={-22} r={6} fill="#F6C1D4" /></>}<circle cx={10} cy={-8} r={3} fill="#FFE08A" stroke={INK} strokeWidth={1} /></g>,
  newspaper: () => <g transform="rotate(-12)"><path d="M-70 -50 L70 -56 L74 40 L-66 46 Z" fill="#F2EEE4" stroke={INK} strokeWidth={BL} strokeLinejoin="round" /><path d="M-56 -40 L56 -45 L57 -30 L-55 -25 Z" fill="#3A3F4E" />
    {[0, 1, 2, 3, 4].map((i) => Ln(`M-56 ${-14 + i * 12} L${i % 2 ? 0 : 56} ${-18 + i * 12}`, 3, "#B9B4AA", i))}<rect x={10} y={-6} width={44} height={38} fill="#CFC7B8" stroke={INK} strokeWidth={1.4} /></g>,
  stick: () => <g><path d="M0 0 L0 -330 Q0 -370 -34 -366" fill="none" stroke={INK} strokeWidth={16} strokeLinecap="round" /><path d="M0 0 L0 -330 Q0 -370 -34 -366" fill="none" stroke="#9A6A3E" strokeWidth={9} strokeLinecap="round" /></g>,
  grocery_bag: () => <g><path d="M-26 -96 Q-46 -136 -6 -136 M26 -96 Q46 -136 6 -136" fill="none" stroke={INK} strokeWidth={9} /><path d="M-26 -96 Q-46 -136 -6 -136 M26 -96 Q46 -136 6 -136" fill="none" stroke="#3E8E5A" strokeWidth={5} />
    <ellipse cx={-20} cy={-104} rx={12} ry={30} fill="#4FB36A" stroke={INK} strokeWidth={BL} transform="rotate(-14 -20 -104)" /><circle cx={18} cy={-100} r={18} fill="#E5484D" stroke={INK} strokeWidth={BL} /><path d="M2 -116 q14 -20 26 -6" fill="#3E8E5A" stroke={INK} strokeWidth={2} />
    {S("M-56 -96 L56 -96 L48 0 L-48 0 Z", "#D9B98A")}{Ln("M-52 -80 L52 -80", 2, "#B9976A")}<text x={0} y={-36} textAnchor="middle" fontFamily="Arial Black" fontSize={14} fill="#8A6A40">FRESH</text></g>,
  teeth_glass: () => <g><path d="M-30 -84 L30 -84 L25 0 L-25 0 Z" fill="#DDF1F7" fillOpacity={0.8} stroke={INK} strokeWidth={BL} strokeLinejoin="round" /><path d="M-28 -60 L28 -60 L25 -2 L-25 -2 Z" fill="#AEDCEB" opacity={0.8} />
    <path d="M-18 -26 Q0 -48 18 -26 Q0 -36 -18 -26 Z" fill="#F4A3AE" stroke={INK} strokeWidth={2} /><path d="M-14 -28 L-10 -20 L-5 -29 L0 -20 L5 -29 L10 -20 L14 -28" fill="#FFFFFF" stroke={INK} strokeWidth={1.4} />
    <circle cx={10} cy={-46} r={3} fill="#FFFFFF" /><circle cx={-8} cy={-52} r={2} fill="#FFFFFF" /></g>,
  /* Ep002 props */
  remote: (o) => <g transform={`rotate(${o.rot ?? 0})`}><rect x={-14} y={-78} width={28} height={78} rx={9} fill="#2A2F3E" stroke={INK} strokeWidth={BL} /><circle cx={0} cy={-64} r={5} fill="#E5484D" stroke={INK} strokeWidth={1.2} />
    {[-48, -36, -24].map((y, i) => <g key={i}><circle cx={-6} cy={y} r={2.8} fill="#C9CED6" /><circle cx={6} cy={y} r={2.8} fill="#C9CED6" /></g>)}<rect x={-8} y={-16} width={16} height={6} rx={3} fill="#5FB8E8" />
    {o.glow && <circle cx={0} cy={-40} r={70} fill="#FFE39A" opacity={0.35} />}</g>,
  rules_paper: (o) => <g transform={`rotate(${o.rot ?? -4})`}><path d="M-80 -200 L80 -206 L86 0 L-76 6 Z" fill="#FFFDF4" stroke={INK} strokeWidth={BL} strokeLinejoin="round" />
    <text x={4} y={-166} textAnchor="middle" fontFamily="'Comic Sans MS', 'Chalkboard SE', sans-serif" fontWeight={700} fontSize={22} fill="#E5484D">{o.title ?? "HOUSE RULES"}</text>
    {[0, 1, 2, 3].map((i) => <g key={i}><text x={-64} y={-126 + i * 30} fontFamily="'Comic Sans MS', sans-serif" fontWeight={700} fontSize={18} fill={["#3E6FB0", "#4FA36A", "#F28C38", "#9B59B6"][i]}>{i + 1}.</text>{Ln(`M-40 ${-132 + i * 30} q30 -6 60 0 t50 0`, 3.2, ["#3E6FB0", "#4FA36A", "#F28C38", "#9B59B6"][i], "r" + i)}</g>)}
    <path d="M10 -18 q14 -22 26 -4 q8 10 18 -8 q6 -10 16 2" fill="none" stroke="#2A2024" strokeWidth={3} strokeLinecap="round" /></g>,
  tea_cup: () => <g><path d="M-22 -40 L22 -40 L17 0 L-17 0 Z" fill="#F6F4F0" stroke={INK} strokeWidth={BL} strokeLinejoin="round" /><path d="M22 -32 q16 4 0 20" fill="none" stroke={INK} strokeWidth={3} /><ellipse cx={0} cy={-40} rx={21} ry={5} fill="#C98E5E" stroke={INK} strokeWidth={1.6} /></g>,
  candle: (o) => { const t = o.t ?? 0, fl = 1 + 0.12 * Math.sin(t * 17) + 0.06 * Math.sin(t * 29);
    return <g><rect x={-12} y={-70} width={24} height={70} rx={4} fill="#FBF4DE" stroke={INK} strokeWidth={BL} /><path d="M-12 -62 q6 8 12 0" fill="none" stroke="#E8D9B0" strokeWidth={2} /><path d="M0 -70 l0 -8" stroke={INK} strokeWidth={2} />
    <g transform={`translate(0 -78) scale(${fl} ${fl})`}><path d="M0 -34 Q14 -12 8 0 Q0 6 -8 0 Q-14 -12 0 -34 Z" fill="#FFB43A" stroke={INK} strokeWidth={2} /><path d="M0 -18 Q6 -6 3 0 Q0 2 -3 0 Q-6 -6 0 -18 Z" fill="#FFF3C0" /></g></g>; },
  chocolate: () => <g transform="rotate(20)"><rect x={-10} y={-34} width={20} height={34} rx={3} fill="#7A3E2A" stroke={INK} strokeWidth={2.4} /><rect x={-10} y={-34} width={20} height={14} fill="#E5484D" stroke={INK} strokeWidth={2} /></g>,
};

/* ═════════ ROOMS (filled in sets_rooms.tsx) ═════════ */
export const ROOMS: Record<string, Room> = {};
export { shade };
