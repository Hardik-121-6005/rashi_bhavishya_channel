/* MAHABHARAT CAST for the toon rig (same ink style, proportions and acting system as the comedy family).
   Bhishma · Arjuna · Krishna · Yudhishthira · Duryodhana. Added to CAST/EXPR at import time.
   Rules (strategy/devotional/02 §5): deities calm and dignified, never comic faces or comic fx; designs never restyled per episode. */
import React from "react";
import { CAST, EXPR, CharDef, HC, BC, INK, LW, line, shade, roundHead, ear, torsoPath, El } from "./rig";

const GOLD = "#E7B43C", GOLD_D = "#B9852A", RUBY = "#C8263C", EMER = "#2F9E6A", PEARL = "#FBF6E6";
const r1 = (n: number) => Math.round(n * 10) / 10;

/* ═════════ expressions for katha (calm, dignified) ═════════ */
Object.assign(EXPR, {
  serene: { eye: "closed", brow: [-0.05, -0.04], mouth: "smile_s" },
  gentle: { eye: "open", lid: 0.2, low: 0.08, brow: [-0.07, -0.05], mouth: "smile", pupil: 1.45 },
  calm: { eye: "open", lid: 0.22, low: 0.06, brow: [-0.03, -0.03], mouth: "smile_s", pupil: 1.38 },
  pain: { eye: "closed", brow: [-0.16, 0.07], mouth: "flat" },
  resolve: { eye: "open", lid: 0.24, low: 0.06, brow: [0.07, -0.02], mouth: "flat_s", pupil: 1.3 },
  awe: { eye: "wide", brow: [-0.12, -0.14], mouth: "o_s", pupil: 1.25 },
  grief: { eye: "open", lid: 0.32, brow: [-0.18, 0.08], mouth: "frown", look: [0, 0.3], pupil: 1.3 },
  proud: { eye: "open", lid: 0.3, low: 0.08, brow: [0.12, -0.08], mouth: "smirk" },
  focus: { eye: "open", lid: 0.28, low: 0.06, brow: [0.12, -0.04], mouth: "flat_s", look: [0.5, 0], pupil: 1.25 },
});

/* ═════════ head pieces ═════════ */
/** mukut: band on the hairline + tall crown, jewels; `feather` adds Krishna's peacock feather */
function crown(c: HC, o: { col?: string; jewel?: string; h?: number; feather?: boolean } = {}): El {
  const { hw, hh } = c, col = o.col ?? GOLD, dk = shade(col, 0.72), H = o.h ?? 1, cx = c.fx * 0.25;
  const by = -hh * 0.5, top = -hh * (0.62 + 0.72 * H);
  return <g>
    {o.feather && <g transform={`translate(${r1(cx - hw * 0.2)} ${r1(top + hh * 0.12)}) rotate(-24)`}>
      <path d={`M0 0 C-6 -${hh * 0.3} -2 -${hh * 0.6} 0 -${hh * 0.82}`} fill="none" stroke={INK} strokeWidth={LW * 0.8} />
      <path d={`M0 -${hh * 0.2} C-${hw * 0.34} -${hh * 0.4} -${hw * 0.3} -${hh * 0.86} 0 -${hh * 0.98} C${hw * 0.3} -${hh * 0.86} ${hw * 0.34} -${hh * 0.4} 0 -${hh * 0.2} Z`} fill="#2E8F6A" stroke={INK} strokeWidth={LW * 0.8} />
      {Array.from({ length: 7 }, (_, i) => line(`M0 -${hh * (0.26 + i * 0.09)} l${(i % 2 ? 1 : -1) * hw * 0.22} -${hh * 0.06}`, 1.4, "#1F6B4E", "fb" + i))}
      <ellipse cx={0} cy={-hh * 0.72} rx={hw * 0.16} ry={hh * 0.13} fill="#E3B23C" stroke={INK} strokeWidth={LW * 0.6} />
      <ellipse cx={0} cy={-hh * 0.72} rx={hw * 0.1} ry={hh * 0.085} fill="#2D6FBF" />
      <ellipse cx={0} cy={-hh * 0.73} rx={hw * 0.045} ry={hh * 0.04} fill="#1B2350" /></g>}
    <path d={`M${r1(cx - hw * 0.72)} ${r1(by - hh * 0.08)} C${r1(cx - hw * 0.74)} ${r1(top + hh * 0.42)} ${r1(cx - hw * 0.34)} ${r1(top + hh * 0.12)} ${r1(cx)} ${r1(top)}
      C${r1(cx + hw * 0.34)} ${r1(top + hh * 0.12)} ${r1(cx + hw * 0.74)} ${r1(top + hh * 0.42)} ${r1(cx + hw * 0.72)} ${r1(by - hh * 0.08)} Z`} fill={col} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
    {[0.3, 0.55].map((k, i) => line(`M${r1(cx - hw * 0.7 * (1 - k * 0.55))} ${r1(by - hh * 0.08 + (top - by) * k)} Q${r1(cx)} ${r1(by - hh * 0.02 + (top - by) * k)} ${r1(cx + hw * 0.7 * (1 - k * 0.55))} ${r1(by - hh * 0.08 + (top - by) * k)}`, 2.2, dk, "cl" + i))}
    {[-0.36, 0, 0.36].map((k, i) => <circle key={"cj" + i} cx={cx + hw * k * 0.9} cy={by - hh * 0.08 + (top - by) * (i === 1 ? 0.42 : 0.24)} r={i === 1 ? hw * 0.1 : hw * 0.06} fill={i === 1 ? (o.jewel ?? RUBY) : EMER} stroke={INK} strokeWidth={LW * 0.5} />)}
    <circle cx={cx} cy={top - hh * 0.05} r={hw * 0.07} fill={col} stroke={INK} strokeWidth={LW * 0.6} />
    <path d={`M${r1(cx - hw * 0.98)} ${r1(by + hh * 0.06)} Q${r1(cx)} ${r1(by - hh * 0.14)} ${r1(cx + hw * 0.98)} ${r1(by + hh * 0.04)} L${r1(cx + hw * 0.94)} ${r1(by - hh * 0.1)} Q${r1(cx)} ${r1(by - hh * 0.28)} ${r1(cx - hw * 0.94)} ${r1(by - hh * 0.08)} Z`}
      fill={col} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
    {Array.from({ length: 9 }, (_, i) => { const u = i / 8, x = cx - hw * 0.9 + u * hw * 1.8, y = by + hh * 0.04 - Math.sin(u * Math.PI) * hh * 0.17;
      return <circle key={"pb" + i} cx={r1(x)} cy={r1(y)} r={2.6} fill={PEARL} stroke={INK} strokeWidth={1} />; })}
    <path d={`M${r1(cx - hw * 0.12)} ${r1(by - hh * 0.12)} l${hw * 0.12} ${-hh * 0.1} l${hw * 0.12} ${hh * 0.1} l${-hw * 0.12} ${hh * 0.08} Z`} fill={o.jewel ?? RUBY} stroke={INK} strokeWidth={LW * 0.5} />
  </g>;
}
/** long hair behind the head down to the shoulders (len = how far below the jaw) */
function hairBack(c: HC, col: string, len = 0.4, curl = false): El {
  const { hw, hh } = c;
  const tip = hh * (0.45 + len);
  return <g>
    <path d={`M${-hw * 0.3} ${-hh * 0.62} C${-hw * 1.02} ${-hh * 0.66} ${-hw * 1.18} ${-hh * 0.1} ${-hw * 1.14} ${hh * 0.3} C${-hw * 1.1} ${tip * 0.85} ${-hw * 1.0} ${tip} ${-hw * 0.78} ${tip}
      ${curl ? `Q${-hw * 0.7} ${tip - hh * 0.14} ${-hw * 0.58} ${tip - hh * 0.02} Q${-hw * 0.5} ${tip - hh * 0.16} ${-hw * 0.4} ${tip - hh * 0.08}` : `L${-hw * 0.46} ${tip - hh * 0.08}`}
      C${-hw * 0.4} ${hh * 0.3} ${-hw * 0.2} ${-hh * 0.2} ${-hw * 0.3} ${-hh * 0.62} Z`} fill={col} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
    {[0, 1].map((i) => line(`M${-hw * (0.96 - i * 0.16)} ${-hh * 0.1} C${-hw * (1.06 - i * 0.16)} ${hh * 0.3} ${-hw * (0.98 - i * 0.16)} ${tip * 0.7} ${-hw * (0.86 - i * 0.16)} ${tip * 0.9}`, LW * 0.45, shade(col, col === "#ECEAF0" ? 0.78 : 1.7), "hs" + i))}
  </g>;
}
/** hair under the crown band: centre parting, swept back over the ear */
function hairFront(c: HC, col: string): El {
  const { hw, hh } = c;
  return <path d={`M${-hw * 1.04} ${hh * 0.06} C${-hw * 1.1} ${-hh * 0.4} ${-hw * 0.7} ${-hh * 0.6} ${-hw * 0.2} ${-hh * 0.6} L${hw * 0.9} ${-hh * 0.52} C${hw * 1.02} ${-hh * 0.4} ${hw * 1.04} ${-hh * 0.26} ${hw * 1.0} ${-hh * 0.16}
    C${hw * 0.8} ${-hh * 0.4} ${hw * 0.4} ${-hh * 0.42} ${c.fx * 0.3} ${-hh * 0.36} C${-hw * 0.3} ${-hh * 0.42} ${-hw * 0.62} ${-hh * 0.32} ${-hw * 0.74} ${-hh * 0.12} C${-hw * 0.8} ${-hh * 0.02} ${-hw * 0.9} ${hh * 0.08} ${-hw * 1.04} ${hh * 0.06} Z`}
    fill={col} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />;
}
/** beard: len 0 = short trimmed, 1 = long (Bhishma) */
function beard(c: HC, col: string, len: number): El {
  const { hw, hh, fx } = c, b = hh * (0.5 + 0.75 * len);
  return <g>
    <path d={`M${-hw * 0.86} ${-hh * 0.02} C${-hw * 0.9} ${hh * 0.34} ${-hw * 0.6} ${b * 0.9} ${fx * 0.6 - hw * 0.1} ${b}
      ${len > 0.5 ? `Q${fx * 0.6 + hw * 0.05} ${b + hh * 0.12} ${fx * 0.6 + hw * 0.18} ${b - hh * 0.02}` : ""} C${fx + hw * 0.6} ${b * 0.8} ${hw * 0.98} ${hh * 0.3} ${hw * 0.96} ${-hh * 0.02}
      C${hw * 0.86} ${hh * 0.16} ${fx + hw * 0.5} ${hh * 0.2} ${fx + hw * 0.38} ${hh * 0.3} C${fx + hw * 0.2} ${hh * 0.44} ${fx - hw * 0.2} ${hh * 0.44} ${fx - hw * 0.34} ${hh * 0.3} C${fx - hw * 0.5} ${hh * 0.2} ${-hw * 0.7} ${hh * 0.12} ${-hw * 0.86} ${-hh * 0.02} Z`}
      fill={col} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
    {Array.from({ length: len > 0.5 ? 5 : 3 }, (_, i) => line(`M${fx - hw * 0.4 + i * hw * 0.2} ${hh * 0.52} q${hw * 0.04} ${b * 0.3} ${-hw * 0.02} ${b * 0.55 - hh * 0.3}`, LW * 0.42, shade(col, col === "#ECEAF0" ? 0.78 : 1.7), "bs" + i))}
  </g>;
}
function moustache(c: HC, col: string, curl = 0): El {
  const { hw, hh, fx } = c, y = hh * 0.25;
  return <path d={`M${fx + hw * 0.04} ${y - hh * 0.04} C${fx - hw * 0.18} ${y - hh * 0.08} ${fx - hw * 0.42} ${y - hh * 0.04} ${fx - hw * (0.5 + curl * 0.1)} ${y + hh * (0.06 - curl * 0.1)}
    C${fx - hw * 0.34} ${y + hh * 0.06} ${fx - hw * 0.14} ${y + hh * 0.02} ${fx + hw * 0.04} ${y + hh * 0.04} C${fx + hw * 0.22} ${y + hh * 0.02} ${fx + hw * 0.44} ${y + hh * 0.06} ${fx + hw * (0.6 + curl * 0.1)} ${y + hh * (0.04 - curl * 0.12)}
    C${fx + hw * 0.5} ${y - hh * 0.04} ${fx + hw * 0.24} ${y - hh * 0.08} ${fx + hw * 0.04} ${y - hh * 0.04} Z`} fill={col} stroke={INK} strokeWidth={LW * 0.7} strokeLinejoin="round" />;
}
const tilakLine = (c: HC) => line(`M${c.fx + c.hw * 0.04} ${-c.hh * 0.42} L${c.fx + c.hw * 0.04} ${-c.hh * 0.26}`, 6, "#C8263C");
const tilakU = (c: HC) => <g><path d={`M${c.fx - c.hw * 0.08} ${-c.hh * 0.46} L${c.fx - c.hw * 0.04} ${-c.hh * 0.24} Q${c.fx + c.hw * 0.04} ${-c.hh * 0.18} ${c.fx + c.hw * 0.12} ${-c.hh * 0.24} L${c.fx + c.hw * 0.16} ${-c.hh * 0.46}`} fill="none" stroke="#FFF8E8" strokeWidth={5} strokeLinecap="round" />
  {line(`M${c.fx + c.hw * 0.04} ${-c.hh * 0.44} L${c.fx + c.hw * 0.04} ${-c.hh * 0.26}`, 4, "#C8263C")}</g>;
const kundal = (x: number, y: number, k = 1) => <g><circle cx={x} cy={y + 22 * k} r={11 * k} fill="none" stroke={INK} strokeWidth={7 * k} /><circle cx={x} cy={y + 22 * k} r={11 * k} fill="none" stroke={GOLD} strokeWidth={4 * k} /><circle cx={x} cy={y + 36 * k} r={4 * k} fill={RUBY} stroke={INK} strokeWidth={1.2} /></g>;
const elderLines = (c: HC) => <g>{line(`M${c.fx - c.hw * 0.34} ${-c.hh * 0.3} q${c.hw * 0.34} ${-c.hh * 0.05} ${c.hw * 0.68} 0 M${c.fx - c.hw * 0.26} ${-c.hh * 0.37} q${c.hw * 0.26} ${-c.hh * 0.04} ${c.hw * 0.52} 0`, LW * 0.42, "#9A6A50")}
  {line(`M${c.fx + c.hw * 0.62} ${-c.hh * 0.05} l${c.hw * 0.09} ${-c.hh * 0.03} M${c.fx + c.hw * 0.62} ${c.hh * 0.02} l${c.hw * 0.09} ${c.hh * 0.0}`, LW * 0.42, "#9A6A50")}</g>;
const blush = (c: HC, op = 0.3) => <g><ellipse cx={c.fx - c.hw * 0.5} cy={c.hh * 0.17} rx={c.hw * 0.13} ry={c.hh * 0.045} fill="#E58A7A" opacity={op} /><ellipse cx={c.fx + c.hw * 0.62} cy={c.hh * 0.15} rx={c.hw * 0.09} ry={c.hh * 0.045} fill="#E58A7A" opacity={op} /></g>;
const nose = (c: HC) => line(`M${c.fx + c.hw * 0.08} ${c.hh * 0.06} C${c.fx + c.hw * 0.24} ${c.hh * 0.12} ${c.fx + c.hw * 0.2} ${c.hh * 0.2} ${c.fx + c.hw * 0.04} ${c.hh * 0.2}`, LW * 0.85);

/* ═════════ torso: bare chest or armour, uttariya (shoulder cloth), jewels, waist sash ═════════ */
type TorsoOpt = { armour?: string; trim?: string; cloth?: string; border?: string; thread?: boolean; garland?: boolean; necklace?: boolean; sash?: string };
function royalTorso(c: BC, o: TorsoOpt): El {
  const { sh, hip } = c, a = c.shW / 2, b = c.hipW / 2, cx = sh[0] + 6;
  const d = torsoPath(c, 0, 10, 2);
  const clip = "rt" + Math.round(sh[0]) + Math.round(sh[1]) + Math.round(c.shW);
  const trim = o.trim ?? GOLD;
  return <g>
    <defs><clipPath id={clip}><path d={d} /></clipPath></defs>
    <path d={d} fill={o.armour ?? c.skin} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
    <g clipPath={`url(#${clip})`}>
      {o.armour ? <g>
        {/* chest plate: two pectoral plates, centre ridge, scale rows on the belly, trim at the neck and the hem */}
        <path d={`M${cx - a * 0.86} ${sh[1] + 30} Q${cx - a * 0.4} ${sh[1] + 96} ${cx} ${sh[1] + 70} Q${cx + a * 0.44} ${sh[1] + 100} ${cx + a * 0.9} ${sh[1] + 30}`} fill="none" stroke={shade(o.armour, 0.7)} strokeWidth={3} />
        {line(`M${cx} ${sh[1] + 8} L${(cx + hip[0]) / 2 + 4} ${hip[1] - 30}`, 2.4, shade(o.armour, 0.68))}
        {Array.from({ length: 3 }, (_, r) => Array.from({ length: 6 }, (_, k) => <path key={r + "s" + k} d={`M${cx - a * 0.9 + k * a * 0.36 + (r % 2) * a * 0.18} ${sh[1] + 110 + r * 22} q${a * 0.09} 14 ${a * 0.18} 0`} fill="none" stroke={shade(o.armour, 0.7)} strokeWidth={2} />))}
        <path d={`M${cx - 30} ${sh[1] - 6} Q${cx} ${sh[1] + 30} ${cx + 32} ${sh[1] - 6}`} fill="none" stroke={trim} strokeWidth={12} />
        <path d={`M${cx - 30} ${sh[1] - 6} Q${cx} ${sh[1] + 30} ${cx + 32} ${sh[1] - 6}`} fill="none" stroke={INK} strokeWidth={1.6} />
        <ellipse cx={cx + 2} cy={sh[1] + 52} rx={13} ry={15} fill={trim} stroke={INK} strokeWidth={LW * 0.6} /><circle cx={cx + 2} cy={sh[1] + 52} r={6} fill={RUBY} />
        <ellipse cx={sh[0] - a + 6} cy={sh[1] + 18} rx={30} ry={22} fill={shade(o.armour, 0.88)} stroke={INK} strokeWidth={LW * 0.7} />
        <ellipse cx={sh[0] + a - 4} cy={sh[1] + 18} rx={30} ry={22} fill={shade(o.armour, 0.88)} stroke={INK} strokeWidth={LW * 0.7} />
      </g> : <g>
        {line(`M${cx - a * 0.5} ${sh[1] + 70} Q${cx - a * 0.2} ${sh[1] + 84} ${cx - 4} ${sh[1] + 72} M${cx + 8} ${sh[1] + 72} Q${cx + a * 0.3} ${sh[1] + 86} ${cx + a * 0.62} ${sh[1] + 68}`, LW * 0.45, shade(c.skin, 0.72))}
        {line(`M${(cx + hip[0]) / 2} ${hip[1] - 70} l0 10`, LW * 0.45, shade(c.skin, 0.72))}
      </g>}
      {o.thread && line(`M${sh[0] - a + 18} ${sh[1] + 2} Q${cx + a * 0.2} ${sh[1] + 90} ${hip[0] + b - 4} ${hip[1] - 10}`, 3.4, "#F6EBC8")}
      {/* uttariya: from the back shoulder across the chest to the front hip */}
      {o.cloth && <g>
        <path d={`M${sh[0] - a - 10} ${sh[1] - 2} C${sh[0] - a + 10} ${sh[1] - 18} ${sh[0] - a * 0.2} ${sh[1] - 10} ${sh[0] - a * 0.1} ${sh[1] + 6} C${cx + a * 0.4} ${sh[1] + 70} ${hip[0] + b} ${hip[1] - 70} ${hip[0] + b + 16} ${hip[1] - 18}
          L${hip[0] + b - 30} ${hip[1] + 6} C${hip[0] + b * 0.2} ${hip[1] - 50} ${sh[0] - a * 0.2} ${sh[1] + 70} ${sh[0] - a - 10} ${sh[1] + 40} Z`} fill={o.cloth} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
        <path d={`M${sh[0] - a * 0.1} ${sh[1] + 6} C${cx + a * 0.4} ${sh[1] + 70} ${hip[0] + b} ${hip[1] - 70} ${hip[0] + b + 16} ${hip[1] - 18}`} fill="none" stroke={o.border ?? GOLD} strokeWidth={9} />
        {line(`M${sh[0] - a * 0.1} ${sh[1] + 6} C${cx + a * 0.4} ${sh[1] + 70} ${hip[0] + b} ${hip[1] - 70} ${hip[0] + b + 16} ${hip[1] - 18}`, 1.4)}
        {[0, 1].map((i) => line(`M${sh[0] - a * 0.5 + i * 14} ${sh[1] + 30 + i * 6} C${cx + i * 6} ${sh[1] + 90} ${hip[0] + b * 0.5} ${hip[1] - 50} ${hip[0] + b * 0.4 + i * 10} ${hip[1] - 8}`, 1.6, shade(o.cloth, 0.72), "uf" + i))}
      </g>}
      {/* kamarbandh (waist sash) */}
      <path d={`M${hip[0] - b - 20} ${hip[1] - 20} Q${hip[0]} ${hip[1] - 8} ${hip[0] + b + 20} ${hip[1] - 22} L${hip[0] + b + 20} ${hip[1] + 4} Q${hip[0]} ${hip[1] + 18} ${hip[0] - b - 20} ${hip[1] + 6} Z`} fill={o.sash ?? GOLD} stroke={INK} strokeWidth={LW * 0.8} />
      {Array.from({ length: 7 }, (_, i) => <circle key={"ks" + i} cx={hip[0] - b + i * (c.hipW / 6)} cy={hip[1] - 6 + Math.sin(i) * 1.5} r={2.8} fill={i === 3 ? RUBY : PEARL} stroke={INK} strokeWidth={0.9} />)}
    </g>
    {o.necklace !== false && <g>
      <path d={`M${cx - 26} ${sh[1] - 2} Q${cx + 2} ${sh[1] + 44} ${cx + 30} ${sh[1] - 2}`} fill="none" stroke={INK} strokeWidth={8} />
      <path d={`M${cx - 26} ${sh[1] - 2} Q${cx + 2} ${sh[1] + 44} ${cx + 30} ${sh[1] - 2}`} fill="none" stroke={GOLD} strokeWidth={5} />
      <path d={`M${cx + 2} ${sh[1] + 20} l-8 12 l8 12 l8 -12 Z`} fill={EMER} stroke={INK} strokeWidth={1.6} />
    </g>}
    {o.garland && <g>
      <path d={`M${sh[0] - a + 12} ${sh[1] + 4} Q${hip[0] + 8} ${hip[1] + 40} ${sh[0] + a + 2} ${sh[1] + 4}`} fill="none" stroke="#2F7A3A" strokeWidth={5} />
      {Array.from({ length: 15 }, (_, i) => { const u = i / 14, x = sh[0] - a + 12 + u * (c.shW - 10), y = sh[1] + 4 + Math.sin(u * Math.PI) * (hip[1] - sh[1] + 10);
        return <circle key={"vg" + i} cx={r1(x + (hip[0] - sh[0]) * Math.sin(u * Math.PI) * 0.6)} cy={r1(y)} r={8.5} fill={["#F2C14E", "#E5484D", "#F6F2E8", "#E58AC0"][i % 4]} stroke={INK} strokeWidth={1.8} />; })}
    </g>}
  </g>;
}
const kada = (col = GOLD) => (c: { at: [number, number]; ang: number; front: boolean }) => <g transform={`translate(${c.at[0]} ${c.at[1]}) rotate(${c.ang})`}>
  <rect x={-12} y={-14} width={9} height={28} rx={4} fill={col} stroke={INK} strokeWidth={1.6} /><rect x={-3} y={-13} width={4} height={26} rx={2} fill={shade(col, 0.75)} stroke={INK} strokeWidth={1} /></g>;
const armband = (skin: string) => ({ len: 0.3, color: skin, cuff: GOLD, w: 0.66 });

/* ═════════ the cast ═════════ */
const SKIN = { bhishma: "#D8A27A", arjuna: "#C8895C", krishna: "#4E86D8", yudhi: "#CB9166", duryo: "#B97850" };
const def = (o: Partial<CharDef> & { name: string; skin: string }): CharDef => ({
  H: 640, head: [88, 110], neck: 16, eyeScale: 0.84, torso: 196, shW: 128, hipW: 108, arm: 170, leg: 248, limb: 22, hand: 46,
  headShape: roundHead(1, 4), hairColor: "#221A1E", drawHeadBack: () => null, drawHeadFront: () => null,
  noseDraw: nose, torsoDraw: (c) => royalTorso(c, {}), sleeve: armband(o.skin), lower: "dhoti", lowerColor: "#F2E8D2", lowerDetail: GOLD,
  shoe: { color: GOLD, kind: "bare" }, wrist: kada(), ...o,
} as CharDef);

Object.assign(CAST, {
  /* BHISHMA (elder grandsire): long white hair + long white beard, gold crown, silver armour, white uttariya, cream dhoti */
  bhishma: def({
    name: "Bhishma", H: 660, head: [90, 112], torso: 200, shW: 134, hipW: 112, arm: 172, leg: 248, limb: 24, skin: SKIN.bhishma, hairColor: "#ECEAF0", browThick: 1.3,
    drawHeadBack: (c) => <g>{hairBack(c, "#ECEAF0", 0.5)}{ear(-c.hw * 0.86, 4, 1.0, c.skin, "ear", kundal(-c.hw * 0.9, 18, 0.8))}</g>,
    drawFace: (c) => <g>{elderLines(c)}{beard(c, "#ECEAF0", 1)}{moustache(c, "#ECEAF0", 0.6)}{tilakLine(c)}</g>,
    drawHeadFront: (c) => <g>{hairFront(c, "#ECEAF0")}{crown(c, { col: GOLD, h: 0.9 })}</g>,
    mouthY: 0.4,
    torsoDraw: (c) => royalTorso(c, { armour: "#C9CED8", trim: GOLD, cloth: "#FBF8F0", border: GOLD, sash: GOLD }),
    lowerColor: "#F4EEE0", lowerDetail: GOLD,
  }),
  /* ARJUNA: black shoulder-length hair, thin moustache, gold crown, gold armour, crimson uttariya, cream dhoti with crimson border */
  arjuna: def({
    name: "Arjuna", H: 650, head: [86, 108], torso: 196, shW: 136, hipW: 104, arm: 174, leg: 254, limb: 26, skin: SKIN.arjuna,
    drawHeadBack: (c) => <g>{hairBack(c, "#221A1E", 0.4, true)}{ear(-c.hw * 0.86, 4, 1.0, c.skin, "ear", kundal(-c.hw * 0.9, 18, 0.8))}</g>,
    drawFace: (c) => <g>{moustache(c, "#221A1E", 0.3)}{tilakLine(c)}{blush(c, 0.18)}</g>,
    drawHeadFront: (c) => <g>{hairFront(c, "#221A1E")}{crown(c, { col: GOLD, h: 1.0 })}</g>,
    torsoDraw: (c) => royalTorso(c, { armour: "#E0B144", trim: "#F4D27A", cloth: "#B83A3A", border: GOLD, sash: "#B83A3A" }),
    lowerColor: "#F2E6CC", lowerDetail: "#B83A3A",
  }),
  /* KRISHNA: divine blue, curly black hair, crown with peacock feather, U tilak, makara kundal, vaijayanti garland, yellow pitambar */
  krishna: def({
    name: "Krishna", H: 630, head: [88, 110], torso: 186, shW: 122, hipW: 100, arm: 164, leg: 240, limb: 21, hand: 44, skin: SKIN.krishna,
    drawHeadBack: (c) => <g>{hairBack(c, "#1C1620", 0.45, true)}{ear(-c.hw * 0.86, 4, 1.0, c.skin, "ear", kundal(-c.hw * 0.9, 18, 0.9))}</g>,
    drawFace: (c) => <g>{tilakU(c)}<ellipse cx={c.fx - c.hw * 0.5} cy={c.hh * 0.17} rx={c.hw * 0.13} ry={c.hh * 0.045} fill="#E58AC0" opacity={0.35} /></g>,
    drawHeadFront: (c) => <g>{hairFront(c, "#1C1620")}{crown(c, { col: GOLD, h: 0.75, feather: true, jewel: EMER })}</g>,
    torsoDraw: (c) => royalTorso(c, { cloth: "#F5C431", border: "#D9572F", garland: true, sash: "#D9572F" }),
    lowerColor: "#F5C431", lowerDetail: "#D9572F",
  }),
  /* YUDHISHTHIRA: neat black beard, gold crown, bare chest with sacred thread, saffron uttariya, white dhoti */
  yudhishthira: def({
    name: "Yudhishthira", H: 640, head: [90, 112], torso: 194, shW: 126, hipW: 110, arm: 168, leg: 244, skin: SKIN.yudhi,
    drawHeadBack: (c) => <g>{hairBack(c, "#221A1E", 0.36)}{ear(-c.hw * 0.86, 4, 1.0, c.skin, "ear", kundal(-c.hw * 0.9, 18, 0.75))}</g>,
    drawFace: (c) => <g>{beard(c, "#221A1E", 0.15)}{moustache(c, "#221A1E", 0.2)}{tilakLine(c)}</g>,
    drawHeadFront: (c) => <g>{hairFront(c, "#221A1E")}{crown(c, { col: GOLD, h: 0.85 })}</g>,
    mouthY: 0.38,
    torsoDraw: (c) => royalTorso(c, { cloth: "#E8892F", border: GOLD, thread: true, sash: GOLD }),
    lowerColor: "#F7F2E6", lowerDetail: "#E8892F",
  }),
  /* DURYODHANA: broad, thick curled moustache, heavy brows, dark-gold crown, maroon armour, purple uttariya + dhoti */
  duryodhana: def({
    name: "Duryodhana", H: 670, head: [94, 114], torso: 204, shW: 146, hipW: 118, arm: 178, leg: 250, limb: 28, hand: 48, skin: SKIN.duryo, browThick: 1.45,
    drawHeadBack: (c) => <g>{hairBack(c, "#1E1618", 0.3)}{ear(-c.hw * 0.86, 4, 1.05, c.skin, "ear", kundal(-c.hw * 0.9, 18, 0.85))}</g>,
    drawFace: (c) => <g>{moustache(c, "#1E1618", 1)}{line(`M${c.fx - c.hw * 0.1} ${-c.hh * 0.42} L${c.fx + c.hw * 0.18} ${-c.hh * 0.42}`, 5, "#C8263C")}</g>,
    drawHeadFront: (c) => <g>{hairFront(c, "#1E1618")}{crown(c, { col: "#C9962E", h: 1.05, jewel: RUBY })}</g>,
    torsoDraw: (c) => royalTorso(c, { armour: "#6B2238", trim: GOLD, cloth: "#4A2A6A", border: GOLD, sash: GOLD }),
    lowerColor: "#3E2A55", lowerDetail: GOLD,
  }),
});

/* ═════════ BARBARIK (Idea_006) — young warrior, son of Ghatotkacha: warrior topknot + red band, no crown, deep-brown skin,
   teal armour, saffron uttariya, a quiver of exactly THREE glowing arrows over the back shoulder ═════════ */
const SKIN_BARB = "#8A5838", HAIR_BARB = "#1E1618";
/** warrior topknot (bun on the crown) + a red cloth band on the hairline */
function topknot(c: HC): El {
  const { hw, hh } = c, bx = c.fx * 0.1 - hw * 0.08, by = -hh * 0.78;
  return <g>
    <ellipse cx={bx} cy={by} rx={hw * 0.36} ry={hh * 0.22} fill={HAIR_BARB} stroke={INK} strokeWidth={LW} />
    {line(`M${bx - hw * 0.2} ${by - hh * 0.06} Q${bx} ${by - hh * 0.16} ${bx + hw * 0.22} ${by - hh * 0.04}`, LW * 0.45, "#4A3A40")}
    <rect x={bx - hw * 0.3} y={by + hh * 0.1} width={hw * 0.6} height={hh * 0.1} rx={5} fill={GOLD} stroke={INK} strokeWidth={LW * 0.6} />
    <path d={`M${-hw * 1.0} ${-hh * 0.28} Q${c.fx * 0.3} ${-hh * 0.48} ${hw * 1.0} ${-hh * 0.3} L${hw * 0.98} ${-hh * 0.42} Q${c.fx * 0.3} ${-hh * 0.6} ${-hw * 0.98} ${-hh * 0.4} Z`}
      fill="#C8263C" stroke={INK} strokeWidth={LW * 0.8} strokeLinejoin="round" />
    <circle cx={c.fx * 0.3 + hw * 0.06} cy={-hh * 0.47} r={hw * 0.07} fill={GOLD} stroke={INK} strokeWidth={LW * 0.5} />
    {/* band tails flutter behind the head */}
    <path d={`M${-hw * 0.98} ${-hh * 0.36} q${-hw * 0.3} ${hh * 0.08 + 4 * Math.sin(c.t * 3)} ${-hw * 0.46} ${hh * 0.3} l${hw * 0.12} ${hh * 0.04} q${hw * 0.14} ${-hh * 0.16} ${hw * 0.36} ${-hh * 0.26} Z`}
      fill="#C8263C" stroke={INK} strokeWidth={LW * 0.7} strokeLinejoin="round" />
  </g>;
}
/** one glowing arrow pointing up (origin = nock end) */
export function glowArrow(len: number, t: number, k: string | number, ph = 0): El {
  const g = 0.75 + 0.25 * Math.sin(t * 3.2 + ph);
  return <g key={k}>
    <circle cx={0} cy={-len - 6} r={30} fill="#FFD27A" opacity={0.45 * g} />
    <circle cx={0} cy={-len - 6} r={17} fill="#FFF3C0" opacity={0.6 * g} />
    {line(`M0 0 L0 ${-len}`, 7, INK)}{line(`M0 0 L0 ${-len}`, 3.6, "#D9B06A")}
    <path d={`M-9 ${-len + 6} L0 ${-len - 24} L9 ${-len + 6} Z`} fill="#FFC23A" stroke={INK} strokeWidth={2} />
    <path d={`M0 -4 l-10 -7 l0 -24 l10 7 Z M0 -4 l10 -7 l0 -24 l-10 7 Z`} fill="#C8263C" stroke={INK} strokeWidth={1.6} />
  </g>;
}
/** quiver behind the back shoulder: tilted back, three glowing arrows standing out of it */
function quiver(c: BC): El {
  const { sh } = c, a = c.shW / 2, x = sh[0] - a * 0.55, y = sh[1] + 120;
  return <g transform={`translate(${r1(x)} ${r1(y)}) rotate(-24)`}>
    {[-14, 0, 14].map((dx, i) => <g key={i} transform={`translate(${dx} -150) rotate(${(i - 1) * 7})`}>{glowArrow(120, c.t, "q" + i, i * 2)}</g>)}
    <path d="M-30 0 L-34 -170 Q0 -182 34 -170 L30 0 Q0 10 -30 0 Z" fill="#7A3E22" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
    {line("M-33 -150 Q0 -160 33 -150", 6, GOLD)}{line("M-31 -30 Q0 -22 31 -30", 6, GOLD)}
    <path d="M-12 -110 l12 -16 l12 16 l-12 16 Z" fill={GOLD} stroke={INK} strokeWidth={1.6} />
  </g>;
}
/** quiver strap across the chest: back shoulder → front hip */
const strap = (c: BC) => { const { sh, hip } = c, a = c.shW / 2, b = c.hipW / 2;
  return <g>{line(`M${sh[0] - a + 6} ${sh[1] + 2} Q${sh[0] + a * 0.3} ${sh[1] + 80} ${hip[0] + b - 8} ${hip[1] - 26}`, 13, INK)}
    {line(`M${sh[0] - a + 6} ${sh[1] + 2} Q${sh[0] + a * 0.3} ${sh[1] + 80} ${hip[0] + b - 8} ${hip[1] - 26}`, 8, "#6A3A20")}
    <circle cx={sh[0] + 8} cy={sh[1] + 52} r={9} fill={GOLD} stroke={INK} strokeWidth={1.6} /></g>; };

/* ═════════ KRISHNA as an old BRAHMIN (the test of Barbarik): Krishna's blue skin (so viewers know him), white hair at the
   back + a shikha, long white beard, U tilak, sacred thread, saffron shawl, white dhoti, a staff; slight stoop ═════════ */
function shikha(c: HC): El {
  const { hw, hh } = c;
  return <g>
    <path d={`M${-hw * 0.1} ${-hh * 0.66} C${-hw * 0.2} ${-hh * 0.86} ${-hw * 0.36} ${-hh * 0.9} ${-hw * 0.5} ${-hh * 0.84} C${-hw * 0.34} ${-hh * 0.8} ${-hw * 0.24} ${-hh * 0.74} ${-hw * 0.26} ${-hh * 0.64} Z`}
      fill="#ECEAF0" stroke={INK} strokeWidth={LW * 0.8} strokeLinejoin="round" />
    {/* sandal-paste lines on the bald crown */}
    {line(`M${c.fx - hw * 0.5} ${-hh * 0.52} Q${c.fx} ${-hh * 0.6} ${c.fx + hw * 0.5} ${-hh * 0.5}`, 3, "#F1D9A0")}
  </g>;
}

Object.assign(CAST, {
  barbarik: def({
    name: "Barbarik", H: 660, head: [88, 108], torso: 204, shW: 146, hipW: 110, arm: 178, leg: 256, limb: 28, hand: 48, skin: SKIN_BARB, hairColor: HAIR_BARB, browThick: 1.25,
    drawHeadBack: (c) => <g>{hairBack(c, HAIR_BARB, 0.22)}{ear(-c.hw * 0.86, 4, 1.0, c.skin, "ear", kundal(-c.hw * 0.9, 18, 0.85))}</g>,
    drawFace: (c) => <g>{tilakLine(c)}{blush(c, 0.14)}</g>,
    drawHeadFront: (c) => <g>{hairFront(c, HAIR_BARB)}{topknot(c)}</g>,
    torsoDraw: (c) => <g>{quiver(c)}{royalTorso(c, { armour: "#3F6B5E", trim: GOLD, cloth: "#E5732F", border: GOLD, sash: "#C8263C" })}</g>,
    extrasFront: strap,
    lowerColor: "#F2E6CC", lowerDetail: "#C8263C",
  }),
  /* the same Barbarik as worshipped (Khatu Shyam style), drawn head-only on the hill shrine: gold crown, U tilak, serene */
  barbarik_shyam: def({
    name: "Barbarik (Shyam)", H: 660, head: [88, 108], torso: 204, shW: 146, hipW: 110, skin: SKIN_BARB, hairColor: HAIR_BARB,
    drawHeadBack: (c) => <g>{hairBack(c, HAIR_BARB, 0.3, true)}{ear(-c.hw * 0.86, 4, 1.0, c.skin, "ear", kundal(-c.hw * 0.9, 18, 0.95))}</g>,
    drawFace: (c) => <g>{tilakU(c)}{blush(c, 0.16)}</g>,
    drawHeadFront: (c) => <g>{hairFront(c, HAIR_BARB)}{crown(c, { col: GOLD, h: 1.05, jewel: RUBY })}</g>,
  }),
  krishna_brahmin: def({
    name: "Krishna (brahmin)", H: 610, head: [88, 108], torso: 186, shW: 120, hipW: 104, arm: 164, leg: 232, limb: 20, hand: 44, skin: SKIN.krishna,
    hairColor: "#ECEAF0", browThick: 1.2, stoop: 5,
    drawHeadBack: (c) => <g>{hairBack(c, "#ECEAF0", 0.18)}{ear(-c.hw * 0.86, 4, 1.0, c.skin, "ear")}</g>,
    drawFace: (c) => <g>{elderLines(c)}{beard(c, "#ECEAF0", 0.75)}{moustache(c, "#ECEAF0", 0.4)}{tilakU(c)}</g>,
    drawHeadFront: (c) => shikha(c),
    mouthY: 0.4,
    torsoDraw: (c) => royalTorso(c, { cloth: "#E8892F", border: "#B5452F", thread: true, necklace: false, sash: "#E8892F" }),
    sleeve: { len: 0.3, color: SKIN.krishna, w: 0.66 }, wrist: kada("#8A5A36"),
    lowerColor: "#F7F2E6", lowerDetail: "#E8892F",
  }),
});

/* ═════════ ASHWATTHAMA (Idea_007) — son of Guru Drona, a brahmin-warrior: long black hair tied high in a warrior bun with a bronze ring,
   loose locks, short beard, heavy sharp brows, the divine MANI set in the forehead (blue-white glow), sacred thread, dark iron armour with
   bronze trim, deep indigo uttariya. ASHWATTHAMA_CURSED: the same man after the curse — grey matted hair, longer greying beard, ash-dull skin,
   a torn grey shawl, no armour, no jewels, a stoop, and a dark healed WOUND where the mani was (never blood, never gore). ═════════ */
const SKIN_ASH = "#B98058", SKIN_ASH_C = "#A3826A", HAIR_ASH = "#17121A", HAIR_ASH_C = "#77727C";
Object.assign(EXPR, {
  wrath: { eye: "open", lid: 0.4, low: 0.12, brow: [0.22, -0.1], mouth: "frown", pupil: 0.95 },
  stern: { eye: "open", lid: 0.28, low: 0.06, brow: [0.1, -0.05], mouth: "flat_s", pupil: 1.2 },
  lost: { eye: "open", lid: 0.24, low: 0.04, brow: [-0.22, 0.12], mouth: "frown", look: [0, 0.22], pupil: 1.2 },
  anguish: { eye: "closed", brow: [-0.2, 0.1], mouth: "frown" },
  dread: { eye: "wide", brow: [-0.16, 0.04], mouth: "o_s", pupil: 0.8 },
});
/** the mani on the forehead (origin = head centre space). on: 0..1 */
export function maniGem(x: number, y: number, s: number, t: number, on = 1): El {
  const g = 0.75 + 0.25 * Math.sin(t * 2.6);
  return <g opacity={on}>
    <circle cx={x} cy={y} r={40 * s} fill="#7FD3F7" opacity={0.3 * g} />
    <circle cx={x} cy={y} r={24 * s} fill="#CFF0FF" opacity={0.6 * g} />
    <path d={`M${r1(x)} ${r1(y - 16 * s)} L${r1(x + 11 * s)} ${r1(y)} L${r1(x)} ${r1(y + 16 * s)} L${r1(x - 11 * s)} ${r1(y)} Z`} fill="#2FA8E0" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
    <path d={`M${r1(x)} ${r1(y - 16 * s)} L${r1(x + 4 * s)} ${r1(y)} L${r1(x)} ${r1(y + 16 * s)} Z`} fill="#BFEFFF" opacity={0.95} />
    <circle cx={r1(x - 3 * s)} cy={r1(y - 5 * s)} r={2.6 * s} fill="#FFFFFF" />
  </g>;
}
/** high warrior bun with a bronze ring + two loose locks at the temple */
function ashBun(c: HC, col: string, ring: string | null, messy = 0): El {
  const { hw, hh } = c, bx = c.fx * 0.12 - hw * 0.1, by = -hh * 0.8;
  return <g>
    <path d={`M${r1(bx - hw * 0.4)} ${r1(by + hh * 0.06)} C${r1(bx - hw * 0.42)} ${r1(by - hh * 0.3)} ${r1(bx + hw * 0.36)} ${r1(by - hh * 0.32)} ${r1(bx + hw * 0.4)} ${r1(by + hh * 0.04)} C${r1(bx + hw * 0.2)} ${r1(by + hh * 0.16)} ${r1(bx - hw * 0.2)} ${r1(by + hh * 0.16)} ${r1(bx - hw * 0.4)} ${r1(by + hh * 0.06)} Z`}
      fill={col} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
    {line(`M${r1(bx - hw * 0.22)} ${r1(by - hh * 0.1)} Q${r1(bx)} ${r1(by - hh * 0.22)} ${r1(bx + hw * 0.24)} ${r1(by - hh * 0.08)}`, LW * 0.45, shade(col, 1.8))}
    {messy > 0 && [0, 1].map((k) => <path key={"mh" + k} d={`M${r1(bx - hw * (0.3 + k * 0.08))} ${r1(by + hh * 0.02)} C${r1(bx - hw * (0.6 + k * 0.1))} ${r1(by + hh * 0.2)} ${r1(bx - hw * (0.7 + k * 0.1))} ${r1(by + hh * 0.45)} ${r1(bx - hw * (0.62 + k * 0.12))} ${r1(by + hh * (0.62 + k * 0.1))} L${r1(bx - hw * (0.52 + k * 0.12))} ${r1(by + hh * (0.5 + k * 0.1))} C${r1(bx - hw * (0.56 + k * 0.1))} ${r1(by + hh * 0.3)} ${r1(bx - hw * (0.44 + k * 0.1))} ${r1(by + hh * 0.16)} ${r1(bx - hw * (0.2 + k * 0.08))} ${r1(by + hh * 0.08)} Z`}
      fill={col} stroke={INK} strokeWidth={LW * 0.7} strokeLinejoin="round" />)}
    {ring && <rect x={bx - hw * 0.3} y={by + hh * 0.06} width={hw * 0.6} height={hh * 0.1} rx={5} fill={ring} stroke={INK} strokeWidth={LW * 0.6} />}
    {/* loose lock falling at the temple */}
    <path d={`M${r1(c.fx + hw * 0.5)} ${r1(-hh * 0.5)} C${r1(c.fx + hw * 0.66)} ${r1(-hh * 0.3)} ${r1(c.fx + hw * 0.52)} ${r1(-hh * 0.1)} ${r1(c.fx + hw * 0.62)} ${r1(hh * 0.04 + 3 * Math.sin(c.t * 2))} L${r1(c.fx + hw * 0.54)} ${r1(-hh * 0.08)} C${r1(c.fx + hw * 0.44)} ${r1(-hh * 0.26)} ${r1(c.fx + hw * 0.5)} ${r1(-hh * 0.4)} ${r1(c.fx + hw * 0.4)} ${r1(-hh * 0.5)} Z`}
      fill={col} stroke={INK} strokeWidth={LW * 0.7} strokeLinejoin="round" />
  </g>;
}
/** the healed wound where the mani was: dark sunken mark with a reddish rim, a faint ember-red pulse (no blood) */
function wound(c: HC): El {
  const x = c.fx + c.hw * 0.04, y = -c.hh * 0.34, p = 0.5 + 0.5 * Math.sin(c.t * 2.2);
  return <g>
    <ellipse cx={x} cy={y} rx={c.hw * 0.2} ry={c.hh * 0.11} fill="#C2453A" opacity={0.18 + 0.12 * p} />
    <ellipse cx={x} cy={y} rx={c.hw * 0.12} ry={c.hh * 0.07} fill="#9C4A3C" stroke={INK} strokeWidth={LW * 0.6} />
    <ellipse cx={x} cy={y + 1} rx={c.hw * 0.065} ry={c.hh * 0.04} fill="#4A1C18" />
    {line(`M${r1(x - c.hw * 0.2)} ${r1(y - c.hh * 0.02)} l${r1(c.hw * 0.05)} ${r1(c.hh * 0.02)} M${r1(x + c.hw * 0.15)} ${r1(y + c.hh * 0.04)} l${r1(c.hw * 0.05)} ${r1(-c.hh * 0.02)}`, 1.6, "#7A3A30")}
  </g>;
}
/** torn edge on the shawl hem (zig-zag rags hanging from the front hip) */
const rags = (c: BC) => { const { hip } = c, b = c.hipW / 2;
  return <g>{[0, 1, 2, 3].map((k) => <path key={k} d={`M${r1(hip[0] + b - 34 + k * 14)} ${r1(hip[1] - 4)} l${r1(-4 + 3 * Math.sin(c.t * 2 + k))} ${22 + (k % 2) * 14} l10 ${-16 - (k % 2) * 10} Z`} fill="#6A6458" stroke={INK} strokeWidth={2} strokeLinejoin="round" />)}</g>; };

Object.assign(CAST, {
  ashwatthama: def({
    name: "Ashwatthama", H: 660, head: [88, 110], torso: 202, shW: 142, hipW: 108, arm: 176, leg: 254, limb: 27, hand: 47, skin: SKIN_ASH, hairColor: HAIR_ASH, browThick: 1.5,
    drawHeadBack: (c) => <g>{hairBack(c, HAIR_ASH, 0.52, true)}{ear(-c.hw * 0.86, 4, 1.0, c.skin, "ear", kundal(-c.hw * 0.9, 18, 0.8))}</g>,
    drawFace: (c) => <g>{beard(c, HAIR_ASH, 0.12)}{moustache(c, HAIR_ASH, 0.5)}{maniGem(c.fx + c.hw * 0.04, -c.hh * 0.34, 1.25, c.t)}</g>,
    drawHeadFront: (c) => <g>{hairFront(c, HAIR_ASH)}{ashBun(c, HAIR_ASH, "#C9962E")}</g>,
    mouthY: 0.38,
    torsoDraw: (c) => royalTorso(c, { armour: "#3B4152", trim: "#C9962E", cloth: "#2E3A6E", border: "#C9962E", thread: true, sash: "#2E3A6E" }),
    lowerColor: "#E9DFC8", lowerDetail: "#2E3A6E",
  }),
  ashwatthama_cursed: def({
    name: "Ashwatthama (cursed)", H: 650, head: [88, 110], torso: 200, shW: 136, hipW: 106, arm: 176, leg: 250, limb: 24, hand: 46, skin: SKIN_ASH_C, hairColor: HAIR_ASH_C, browThick: 1.45, stoop: 8,
    drawHeadBack: (c) => <g>{hairBack(c, HAIR_ASH_C, 0.75, true)}{ear(-c.hw * 0.86, 4, 1.0, c.skin, "ear")}</g>,
    drawFace: (c) => <g>{elderLines(c)}{beard(c, HAIR_ASH_C, 0.55)}{moustache(c, HAIR_ASH_C, 0.3)}{wound(c)}</g>,
    drawHeadFront: (c) => <g>{hairFront(c, HAIR_ASH_C)}<g transform={`translate(0 ${r1(c.hh * 0.12)}) scale(1 0.8)`}>{ashBun(c, HAIR_ASH_C, null, 1)}</g></g>,
    mouthY: 0.4,
    torsoDraw: (c) => royalTorso(c, { cloth: "#6A6458", border: "#4E483E", thread: true, necklace: false, sash: "#5A5048" }),
    extrasFront: rags,
    sleeve: { len: 0.3, color: SKIN_ASH_C, w: 0.66 }, wrist: () => null as any,
    lowerColor: "#8C8476", lowerDetail: "#5A5048",
  }),
});

export const MB_CAST = ["bhishma", "arjuna", "krishna", "yudhishthira", "duryodhana", "barbarik", "barbarik_shyam", "krishna_brahmin", "ashwatthama", "ashwatthama_cursed"];
