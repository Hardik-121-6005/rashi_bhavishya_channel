/* MAHABHARAT SETS + PROPS for the toon engine (same ink style as the comedy home).
   Room `kurukshetra_t`: the battlefield, wide and TALL so portrait (1080×1920) shots can frame it (floor line y = 700).
   time: dawn | day | evening | night ; opt: { sun: [x, y], armies: bool, haze: number }.
   Items: bow, arrow, mace, chariot, arrow_bed (back layer), arrow_bed_front, arrow_pillow, silk_pillow, water_jet, diya, katha_card. */
import React from "react";
import { INK, shade } from "./rig";
import { ROOMS, ITEMS, S, Ln, RoomCtx } from "./sets";

const FL = 700, BL = 3.6, W = 2400;
const GOLD = "#E7B43C", WOOD = "#8A5A36";
const r1 = (n: number) => Math.round(n * 10) / 10;
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const SKY: Record<string, [string, string, string]> = {
  dawn: ["#6E7FC0", "#F4B18A", "#FCE3B0"], day: ["#8EC7EA", "#CFE8F4", "#F3EBD2"],
  evening: ["#5B3F78", "#E8795A", "#F7C27A"], night: ["#0E1438", "#1F2A62", "#3A3F7A"],
};
const GROUND: Record<string, [string, string]> = { dawn: ["#C9A27A", "#9E7650"], day: ["#D6B48A", "#B08A60"], evening: ["#B48464", "#7E5A48"], night: ["#4A4660", "#2E2C44"] };

ROOMS.kurukshetra_t = {
  W, floorY: FL,
  back: ({ t, time, opt }: RoomCtx) => {
    const tm = SKY[time] ? time : "day", [s0, s1, s2] = SKY[tm], [g0, g1] = GROUND[tm], night = tm === "night";
    const sun: [number, number] = opt?.sun ?? [W * 0.62, tm === "dawn" || tm === "evening" ? FL - 170 : 120];
    const id = "kt" + tm;
    return <g>
      <defs>
        <linearGradient id={id + "s"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={s0} /><stop offset="0.72" stopColor={s1} /><stop offset="1" stopColor={s2} /></linearGradient>
        <linearGradient id={id + "g"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={g0} /><stop offset="1" stopColor={g1} /></linearGradient>
        <radialGradient id={id + "sun"}><stop offset="0" stopColor={night ? "#FFF6D8" : "#FFF3C4"} stopOpacity={0.9} /><stop offset="1" stopColor={night ? "#FFF6D8" : "#FFD27A"} stopOpacity={0} /></radialGradient>
      </defs>
      <rect x={-1600} y={-2200} width={W + 3200} height={FL + 2200} fill={`url(#${id}s)`} />
      {night && Array.from({ length: 70 }, (_, i) => <circle key={"st" + i} cx={-1200 + rnd(i) * (W + 2400)} cy={-1900 + rnd(i + 99) * (FL + 1500)} r={1.4 + rnd(i + 7) * 2.2} fill="#FFF6D8" opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 1.3 + i))} />)}
      <circle cx={sun[0]} cy={sun[1]} r={night ? 260 : 420} fill={`url(#${id}sun)`} />
      {night ? <g><circle cx={sun[0]} cy={sun[1]} r={58} fill="#FBF3D6" stroke={INK} strokeWidth={BL} /><circle cx={sun[0] + 22} cy={sun[1] - 10} r={50} fill={s1} opacity={0.9} /></g>
        : <circle cx={sun[0]} cy={sun[1]} r={tm === "day" ? 70 : 96} fill={tm === "day" ? "#FFF0B8" : "#FFD27A"} stroke={INK} strokeWidth={BL} />}
      {!night && [[0.15, -300, 220], [0.5, -520, 300], [0.82, -180, 180], [0.32, 80, 160]].map(([x, y, w], i) =>
        <g key={"cl" + i} transform={`translate(${r1(x * W + 20 * Math.sin(t * 0.2 + i))} ${y})`} opacity={0.75}><ellipse cx={0} cy={0} rx={w} ry={w * 0.16} fill="#FFFFFF" /><ellipse cx={w * 0.3} cy={-w * 0.1} rx={w * 0.5} ry={w * 0.14} fill="#FFFFFF" /></g>)}
      {/* far hills */}
      <path d={`M-1600 ${FL - 80} C-900 ${FL - 240} -300 ${FL - 120} 300 ${FL - 200} C900 ${FL - 280} 1400 ${FL - 120} 2000 ${FL - 220} C2600 ${FL - 300} 3400 ${FL - 160} 4000 ${FL - 120} L4000 ${FL} L-1600 ${FL} Z`} fill={night ? "#262A55" : tm === "evening" ? "#8C5A78" : "#A7A3C8"} opacity={0.85} />
      <path d={`M-1600 ${FL - 30} C-800 ${FL - 120} 0 ${FL - 50} 700 ${FL - 110} C1300 ${FL - 160} 1900 ${FL - 40} 2600 ${FL - 100} C3200 ${FL - 140} 3600 ${FL - 60} 4000 ${FL - 60} L4000 ${FL} L-1600 ${FL} Z`} fill={night ? "#323562" : tm === "evening" ? "#A26A6A" : "#C2B49A"} />
      {/* distant armies: rows of flags and spears */}
      {opt?.armies !== false && Array.from({ length: 64 }, (_, i) => { const x = -1400 + i * 95 + rnd(i) * 40, h = 46 + rnd(i + 3) * 40, y = FL - 18 - rnd(i + 5) * 22, wave = 4 * Math.sin(t * 3 + i);
        return <g key={"ar" + i} opacity={0.75}>{Ln(`M${r1(x)} ${r1(y)} L${r1(x)} ${r1(y - h)}`, 2.4, night ? "#1C1E3A" : "#5A4636")}
          {i % 3 === 0 ? <path d={`M${r1(x)} ${r1(y - h)} l${r1(26 + wave)} 7 l${r1(-26 - wave)} 8 Z`} fill={["#D9572F", "#E7B43C", "#B83A3A", "#F2E6CC"][i % 4]} stroke={INK} strokeWidth={1.2} />
            : <path d={`M${r1(x - 4)} ${r1(y - h)} l4 -12 l4 12 Z`} fill={night ? "#1C1E3A" : "#6A5A4A"} />}</g>; })}
      {/* ground */}
      <rect x={-1600} y={FL} width={W + 3200} height={2600} fill={`url(#${id}g)`} />
      {Ln(`M-1600 ${FL} L${W + 1600} ${FL}`, BL, INK, "hz", 0.6)}
      {Array.from({ length: 26 }, (_, i) => { const y = FL + 30 + Math.pow(i / 25, 1.6) * 1500, x = -1300 + rnd(i * 3) * (W + 2600);
        return Ln(`M${r1(x)} ${r1(y)} l${r1(80 + rnd(i) * 160)} 0`, 2, night ? "#24223A" : "#7E5A3E", "gl" + i, 0.35); })}
      {Array.from({ length: 30 }, (_, i) => { const y = FL + 40 + Math.pow(rnd(i + 40), 1.4) * 1400, x = -1300 + rnd(i * 7) * (W + 2600), s = 0.5 + (y - FL) / 900;
        return <ellipse key={"sn" + i} cx={r1(x)} cy={r1(y)} rx={r1(10 * s)} ry={r1(5 * s)} fill={night ? "#3A3852" : "#A88660"} stroke={INK} strokeWidth={1.4} />; })}
      {/* fallen arrows in the field (story of the war) */}
      {Array.from({ length: 14 }, (_, i) => { const x = -1100 + rnd(i * 11) * (W + 2200), y = FL + 60 + rnd(i * 5) * 700, a = -60 + rnd(i * 2) * 120, s = 0.5 + (y - FL) / 1000;
        return <g key={"fa" + i} transform={`translate(${r1(x)} ${r1(y)}) rotate(${r1(a)}) scale(${r1(s)})`} opacity={0.8}>{Ln("M0 0 L0 -90", 4, INK)}{Ln("M0 0 L0 -90", 2, "#B9935C")}<path d="M-6 -86 L0 -104 L6 -86 Z" fill="#8E949E" stroke={INK} strokeWidth={1.4} /></g>; })}
      {(opt?.haze ?? 0.35) > 0 && <rect x={-1600} y={FL - 160} width={W + 3200} height={260} fill={night ? "#3A3F7A" : "#F7DDB0"} opacity={opt?.haze ?? 0.35} />}
    </g>;
  },
};

/* ═════════ props (origin = bottom centre unless noted) ═════════ */
const arrowEl = (len: number, k: string | number, o: { head?: string; feather?: string } = {}) => <g key={k}>
  {Ln(`M0 0 L0 ${-len}`, 6, INK)}{Ln(`M0 0 L0 ${-len}`, 3.2, "#C9A06A")}
  <path d={`M-7 ${-len + 4} L0 ${-len - 18} L7 ${-len + 4} Z`} fill={o.head ?? "#9AA3AE"} stroke={INK} strokeWidth={1.8} />
  <path d={`M0 -4 l-9 -6 l0 -20 l9 6 Z M0 -4 l9 -6 l0 -20 l-9 6 Z`} fill={o.feather ?? "#F6F2E8"} stroke={INK} strokeWidth={1.4} />
</g>;

Object.assign(ITEMS, {
  /** bow, origin = grip. o.pull: how far the string is drawn back (0..1); o.arrow: nocked arrow */
  bow: (o: any) => { const pull = (o.pull ?? 0) * 110, H = 190;
    return <g>
      <path d={`M2 ${-H} C46 ${-H * 0.7} 36 ${-H * 0.2} 8 0 C36 ${H * 0.2} 46 ${H * 0.7} 2 ${H}`} fill="none" stroke={INK} strokeWidth={15} strokeLinecap="round" />
      <path d={`M2 ${-H} C46 ${-H * 0.7} 36 ${-H * 0.2} 8 0 C36 ${H * 0.2} 46 ${H * 0.7} 2 ${H}`} fill="none" stroke={WOOD} strokeWidth={8} strokeLinecap="round" />
      {[[-H, 1], [H, -1]].map(([y, s], i) => <circle key={i} cx={2} cy={y} r={7} fill={GOLD} stroke={INK} strokeWidth={1.8} />)}
      <rect x={-2} y={-18} width={20} height={36} rx={5} fill={GOLD} stroke={INK} strokeWidth={2} />
      <path d={`M2 ${-H} L${r1(2 - pull)} 0 L2 ${H}`} fill="none" stroke="#F6F2E8" strokeWidth={2.4} />
      {o.arrow && <g transform={`translate(${r1(2 - pull)} 0) rotate(90)`}>{arrowEl(200 + pull * 0.2, "na")}</g>}
    </g>; },
  /** flying arrow (points right), origin = centre */
  arrow: (o: any) => <g transform={`rotate(90) translate(0 ${(o.len ?? 220) / 2})`}>{arrowEl(o.len ?? 220, "a", o)}{o.trail && Ln(`M0 0 L0 ${o.trail}`, 3, "#FFF6C8", "tr", 0.6)}</g>,
  /** gada, origin = grip */
  mace: () => <g>{Ln("M0 60 L0 -150", 14, INK)}{Ln("M0 60 L0 -150", 8, "#7A4A2E")}
    <circle cx={0} cy={-200} r={56} fill={GOLD} stroke={INK} strokeWidth={BL} />{[0, 60, 120].map((a) => <ellipse key={a} cx={0} cy={-200} rx={56} ry={18} transform={`rotate(${a} 0 -200)`} fill="none" stroke="#B9852A" strokeWidth={3} />)}
    <circle cx={0} cy={-262} r={10} fill={GOLD} stroke={INK} strokeWidth={2} /><rect x={-14} y={-150} width={28} height={16} rx={4} fill={GOLD} stroke={INK} strokeWidth={2} /></g>,
  /** war chariot (side view, facing right) */
  chariot: (o: any) => { const sp = (o.spin ?? 0) * 360;
    return <g>
      {S("M-230 -150 L170 -150 L210 -250 L-190 -250 Z", "#B5452F")}{Ln("M-200 -235 L190 -235", 3, GOLD)}
      {S("M-250 -150 L230 -150 L230 -120 L-250 -120 Z", GOLD)}
      {Ln("M-210 -250 L-210 -560", 8, INK)}{Ln("M-210 -250 L-210 -560", 4, WOOD)}
      <path d={`M-210 -560 l${r1(110 + 8 * Math.sin((o.t ?? 0) * 4))} 26 l${r1(-110 - 8 * Math.sin((o.t ?? 0) * 4))} 34 Z`} fill="#E8892F" stroke={INK} strokeWidth={2.4} />
      {S("M170 -170 C300 -190 380 -210 470 -120", "none", 9)}
      <g transform={`translate(-30 -110) rotate(${sp})`}><circle r={110} fill="none" stroke={INK} strokeWidth={15} /><circle r={110} fill="none" stroke={WOOD} strokeWidth={9} />
        {Array.from({ length: 8 }, (_, i) => <line key={i} x1={0} y1={0} x2={Math.cos(i * Math.PI / 4) * 104} y2={Math.sin(i * Math.PI / 4) * 104} stroke={WOOD} strokeWidth={6} />)}
        <circle r={22} fill={GOLD} stroke={INK} strokeWidth={BL} /></g>
    </g>; },
  /** bed of arrows behind/under the body: arrows stand in the ground, heads up. o.w width, o.h height */
  arrow_bed: (o: any) => { const w = o.w ?? 640, h = o.h ?? 170, n = o.n ?? 26;
    return <g>{Array.from({ length: n }, (_, i) => { const x = -w / 2 + (i + 0.5) * (w / n) + (rnd(i) - 0.5) * 16, a = (rnd(i + 9) - 0.5) * 34, l = h * (0.85 + rnd(i + 4) * 0.3);
      return <g key={i} transform={`translate(${r1(x)} 0) rotate(${r1(a)})`}>{arrowEl(l, "b" + i, { feather: i % 4 ? "#F6F2E8" : "#C8263C" })}</g>; })}
      <ellipse cx={0} cy={2} rx={w * 0.56} ry={16} fill="#000" opacity={0.15} /></g>; },
  /** arrows in FRONT of the body: short ones at the ground + shafts that pierce through above the body line */
  arrow_bed_front: (o: any) => { const w = o.w ?? 640, h = o.h ?? 170, n = o.n ?? 10;
    return <g>{Array.from({ length: n }, (_, i) => { const x = -w / 2 + (i + 0.5) * (w / n) + (rnd(i + 50) - 0.5) * 30, a = (rnd(i + 60) - 0.5) * 30;
      return <g key={"f" + i} transform={`translate(${r1(x)} 0) rotate(${r1(a)})`}>{arrowEl(h * (0.45 + rnd(i + 70) * 0.25), "fb" + i)}</g>; })}
      {Array.from({ length: o.pierce ?? 9 }, (_, i) => { const p0 = o.p0 ?? -w * 0.42, p1 = o.p1 ?? w * 0.42, x = p0 + i * ((p1 - p0) / Math.max(1, (o.pierce ?? 9) - 1)) + (rnd(i + 80) - 0.5) * 24, a = (rnd(i + 90) - 0.5) * 40, y = -h - 40 - rnd(i + 95) * 30;
        return <g key={"p" + i} transform={`translate(${r1(x)} ${r1(y)}) rotate(${r1(a)})`}>{Ln("M0 0 L0 -70", 6, INK)}{Ln("M0 0 L0 -70", 3.2, "#C9A06A")}<path d="M-9 -64 l9 -6 l0 -22 l-9 6 Z M9 -64 l-9 -6 l0 -22 l9 6 Z" fill={i % 3 ? "#F6F2E8" : "#C8263C"} stroke={INK} strokeWidth={1.4} /></g>; })}
    </g>; },
  /** three crossed arrows as a pillow (origin = where the head rests) */
  arrow_pillow: () => <g>{[-28, 0, 28].map((a, i) => <g key={i} transform={`translate(${(i - 1) * 16} 70) rotate(${a})`}>{arrowEl(130, "ap" + i, { feather: "#E7B43C" })}</g>)}</g>,
  silk_pillow: (o: any) => <g><path d="M-80 -10 C-90 -60 -40 -70 0 -66 C40 -70 90 -60 80 -10 C88 0 40 6 0 4 C-40 6 -88 0 -80 -10 Z" fill={o.c ?? "#C8263C"} stroke={INK} strokeWidth={BL} />
    {Ln("M-60 -30 Q0 -44 60 -30", 3, GOLD)}{[-84, 84].map((x) => <g key={x}><circle cx={x} cy={-10} r={7} fill={GOLD} stroke={INK} strokeWidth={1.6} />{Ln(`M${x} -4 l0 18`, 3, GOLD)}</g>)}</g>,
  /** Arjuna's arrow into the earth: a stream of water rises (o.h height, animated) */
  water_jet: (o: any) => { const h = o.h ?? 320, t = o.t ?? 0;
    return <g>
      <path d={`M-16 0 C-24 ${-h * 0.4} -8 ${-h * 0.8} ${r1(-4 + 6 * Math.sin(t * 9))} ${-h} C${r1(14 + 6 * Math.sin(t * 9))} ${-h * 0.8} 22 ${-h * 0.4} 16 0 Z`} fill="#BFE6F7" stroke={INK} strokeWidth={BL} />
      {Ln(`M-4 -20 C-10 ${-h * 0.4} 0 ${-h * 0.7} -2 ${-h * 0.92}`, 4, "#FFFFFF", "hl", 0.8)}
      {Array.from({ length: 12 }, (_, i) => { const ph = ((t * 1.4 + i / 12) % 1), dir = i % 2 ? 1 : -1, x = dir * (20 + ph * 110 * (0.6 + rnd(i) * 0.6)), y = -h - 10 + ph * ph * h * 1.1 - Math.sin(ph * Math.PI) * 60;
        return <ellipse key={i} cx={r1(x)} cy={r1(y)} rx={7} ry={10} fill="#BFE6F7" stroke={INK} strokeWidth={1.6} opacity={1 - ph * 0.6} />; })}
      <ellipse cx={0} cy={0} rx={90} ry={16} fill="#9AD4F0" stroke={INK} strokeWidth={2.4} />
      <g transform="translate(-30 4) rotate(-18)">{arrowEl(80, "wa")}</g>
    </g>; },
  diya: (o: any) => { const t = o.t ?? 0, f = 1 + 0.12 * Math.sin(t * 11 + (o.ph ?? 0));
    return <g>{o.glow !== false && <circle cx={0} cy={-46} r={70} fill="#FFD27A" opacity={0.28} />}
      <path d="M-34 -18 Q0 6 34 -18 Q30 0 0 2 Q-30 0 -34 -18 Z" fill="#B5652F" stroke={INK} strokeWidth={BL} />
      <path d={`M0 -20 C-10 -32 -6 ${-44 * f} 0 ${-58 * f} C6 ${-44 * f} 10 -32 0 -20 Z`} fill="#FFB43A" stroke={INK} strokeWidth={2.4} /><path d={`M0 -24 C-4 -30 -2 ${-38 * f} 0 ${-44 * f} C2 ${-38 * f} 4 -30 0 -24 Z`} fill="#FFF3B0" /></g>; },
});

/* parchment word card for the mirror line (patra look), origin = centre. o.text, o.size */
ITEMS.katha_card = (o: any) => { const w = o.w ?? 760, s = o.size ?? 74;
  return <g>
    <rect x={-w / 2} y={-s * 0.95} width={w} height={s * 1.7} rx={14} fill="#F3E3C0" stroke="#5C3410" strokeWidth={5} />
    <rect x={-w / 2 + 12} y={-s * 0.95 + 12} width={w - 24} height={s * 1.7 - 24} rx={8} fill="none" stroke="#C9963E" strokeWidth={2.5} />
    {[-1, 1].map((sd) => <g key={sd}><rect x={sd * (w / 2) - 14} y={-s * 1.1} width={28} height={s * 2} rx={14} fill="#8A5A2E" stroke="#3A1A08" strokeWidth={4} /></g>)}
    <text x={0} y={s * 0.32} textAnchor="middle" fontFamily={o.font ?? "'Yatra One', serif"} fontSize={s} fill="#5A1A10">{o.text}</text>
  </g>; };

/* ═════════ Idea_006 · Barbarik: peepal tree, pierced leaves, the arrow circling a foot, three glowing arrows,
   the flower-decked hill shrine (head rests here, Khatu Shyam style — never a neck, never blood), garland, petals, rays ═════════ */
const LEAF_G = ["#5FA84A", "#4E9640", "#6DB855", "#3F8A3C"];
/** heart-shaped peepal leaf with its long drip tip, pointing down (origin = stalk). o.hole: 0..1 glowing pierce mark */
const leafEl = (k: string | number, s: number, rotD: number, fill: string, hole = 0, glow = 0) => <g key={k} transform={`rotate(${r1(rotD)}) scale(${r1(s * 100) / 100})`}>
  {glow > 0 && <circle cx={0} cy={34} r={46} fill="#FFE39A" opacity={0.5 * glow} />}
  <path d="M0 0 C-6 4 -30 8 -30 28 C-30 46 -12 56 0 74 C12 56 30 46 30 28 C30 8 6 4 0 0 Z" fill={fill} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
  {Ln("M0 74 L0 90", 2.6, INK)}{Ln("M0 2 L0 72", 1.6, "#2F6A2C")}
  {Ln("M0 24 L-16 16 M0 24 L16 16 M0 40 L-20 32 M0 40 L20 32 M0 56 L-12 50 M0 56 L12 50", 1.1, "#2F6A2C")}
  {hole > 0 && <g><circle cx={0} cy={34} r={11 * hole} fill="#FFF3C0" opacity={0.9} /><circle cx={0} cy={34} r={5.5 * hole} fill="#3A2A18" stroke="#FFC23A" strokeWidth={2.4} /></g>}
</g>;
const PEEPAL_LEAVES = Array.from({ length: 58 }, (_, i) => {
  // leaves spread over the canopy blob (an ellipse centred above the trunk)
  const a = rnd(i + 200) * Math.PI * 2, rr = Math.sqrt(rnd(i + 300));
  return { x: Math.cos(a) * 360 * rr, y: -640 + Math.sin(a) * 250 * rr, r: -40 + rnd(i + 400) * 80, s: 0.85 + rnd(i + 500) * 0.4, c: LEAF_G[i % 4] };
}).sort((p, q) => p.x - q.x);
Object.assign(ITEMS, {
  /** big peepal tree, origin = trunk base. o.p 0..1: pierce sweep (left → right, each leaf gets a glowing hole); o.hide: hide leaf #k (the one under the foot) */
  peepal: (o: any) => { const p = o.p ?? 0, t = o.t ?? 0;
    return <g>
      <ellipse cx={0} cy={4} rx={300} ry={28} fill="#000" opacity={0.14} />
      {/* trunk + roots + branches */}
      {S("M-70 0 C-60 -120 -50 -260 -40 -420 L40 -420 C50 -260 60 -120 80 0 C40 -14 10 12 -20 -6 C-40 6 -60 4 -70 0 Z", "#7A5232")}
      {S("M-70 0 C-110 2 -140 10 -170 24 C-120 30 -90 18 -60 8 Z M80 0 C120 4 150 14 176 30 C130 32 100 20 70 8 Z", "#7A5232")}
      {Ln("M-20 -60 C-28 -160 -24 -260 -14 -380 M20 -40 C30 -150 26 -270 18 -400", 2.6, "#5A3A22")}
      {S("M-30 -400 C-90 -470 -180 -520 -260 -560 L-250 -540 C-170 -500 -100 -450 -40 -380 Z", "#7A5232")}
      {S("M30 -400 C90 -470 190 -520 270 -560 L262 -538 C180 -500 100 -450 40 -380 Z", "#7A5232")}
      {S("M-10 -410 C-14 -520 0 -620 8 -760 L26 -756 C18 -620 16 -520 14 -410 Z", "#7A5232")}
      {/* canopy masses behind the leaves */}
      {[[-200, -620, 230, 170], [180, -640, 240, 170], [0, -760, 260, 160], [-40, -540, 300, 140]].map(([x, y, rx, ry], i) =>
        <ellipse key={"cm" + i} cx={x} cy={y} rx={rx} ry={ry} fill={["#3F7F3A", "#4A8C3F", "#3A7636", "#447F3C"][i]} stroke={INK} strokeWidth={BL} />)}
      {PEEPAL_LEAVES.map((L, i) => { if (o.hide === i) return null; const k = (L.x + 380) / 760, h = Math.max(0, Math.min(1, (p - k * 0.92) * 14));
        const sway = 3 * Math.sin(t * 1.6 + i);
        return <g key={i} transform={`translate(${r1(L.x)} ${r1(L.y)})`}>{leafEl("l" + i, L.s, L.r + sway, L.c, h, h * (1 - Math.min(1, (p - k * 0.92) * 3)))}</g>; })}
    </g>; },
  /** one peepal leaf lying on the ground (origin = centre), o.hole, o.glow */
  peepal_leaf: (o: any) => <g transform="rotate(-70) translate(0 -36)">{leafEl("pl", o.s ?? 1, 0, "#5FA84A", o.hole ?? 0, o.glow ?? 0)}</g>,
  /** the arrow circling round a foot (origin = centre of the orbit). o.rx, o.ry, o.speed */
  arrow_orbit: (o: any) => { const t = o.t ?? 0, rx = o.rx ?? 120, ry = o.ry ?? 34, a = t * (o.speed ?? 5);
    const x = Math.cos(a) * rx, y = Math.sin(a) * ry, dx = -Math.sin(a) * rx, dy = Math.cos(a) * ry, d = (Math.atan2(dy, dx) * 180) / Math.PI;
    return <g>
      <ellipse cx={0} cy={0} rx={rx} ry={ry} fill="none" stroke="#FFE39A" strokeWidth={5} opacity={0.55} strokeDasharray="18 14" />
      {Array.from({ length: 6 }, (_, k) => { const b = a - (k + 1) * 0.16; return <circle key={k} cx={r1(Math.cos(b) * rx)} cy={r1(Math.sin(b) * ry)} r={10 - k * 1.4} fill="#FFF3C0" opacity={0.7 - k * 0.1} />; })}
      <g transform={`translate(${r1(x)} ${r1(y)}) rotate(${r1(d + 90)}) translate(0 70)`}>
        <circle cx={0} cy={-152} r={26} fill="#FFD27A" opacity={0.5} />
        {Ln("M0 0 L0 -140", 6, INK)}{Ln("M0 0 L0 -140", 3.2, "#D9B06A")}
        <path d="M-8 -134 L0 -158 L8 -134 Z" fill="#FFC23A" stroke={INK} strokeWidth={1.8} />
        <path d="M0 -4 l-9 -6 l0 -20 l9 6 Z M0 -4 l9 -6 l0 -20 l-9 6 Z" fill="#C8263C" stroke={INK} strokeWidth={1.4} />
      </g>
    </g>; },
  /** Barbarik's three arrows standing in a fan with a golden glow (origin = bottom centre) */
  three_arrows: (o: any) => { const t = o.t ?? 0, L = o.len ?? 300;
    return <g>
      <circle cx={0} cy={-L * 0.7} r={L * 0.62} fill="#FFE39A" opacity={0.28 + 0.06 * Math.sin(t * 2.4)} />
      {[-16, 0, 16].map((a, i) => <g key={i} transform={`rotate(${a}) scale(${L / 220})`}>
        <circle cx={0} cy={-226} r={30} fill="#FFD27A" opacity={0.4 + 0.2 * Math.sin(t * 3 + i * 2)} />
        {Ln("M0 0 L0 -220", 7, INK)}{Ln("M0 0 L0 -220", 3.6, "#D9B06A")}
        <path d="M-10 -212 L0 -244 L10 -212 Z" fill="#FFC23A" stroke={INK} strokeWidth={2} />
        <path d="M0 -4 l-11 -8 l0 -26 l11 8 Z M0 -4 l11 -8 l0 -26 l-11 8 Z" fill="#C8263C" stroke={INK} strokeWidth={1.6} /></g>)}
    </g>; },
  /** hill with a flower-decked stone altar on top (origin = bottom centre). The head is placed at y = −(h + 150). o.h, o.w, o.diyas */
  khatu_hill: (o: any) => { const h = o.h ?? 420, w = o.w ?? 1300, t = o.t ?? 0, top = -h;
    return <g>
      {S(`M${-w / 2} 0 C${-w * 0.36} ${-h * 0.62} ${-w * 0.2} ${top - 4} 0 ${top - 6} C${w * 0.2} ${top - 4} ${w * 0.36} ${-h * 0.62} ${w / 2} 0 Z`, "#8FA35A")}
      <path d={`M${-w * 0.3} ${-h * 0.2} C${-w * 0.2} ${-h * 0.66} ${-w * 0.1} ${top + 18} 0 ${top + 16} C${w * 0.1} ${top + 18} ${w * 0.2} ${-h * 0.66} ${w * 0.3} ${-h * 0.2} Z`} fill="#A3B866" opacity={0.8} />
      {Array.from({ length: 9 }, (_, i) => Ln(`M${r1((rnd(i + 650) - 0.5) * w * 0.7)} ${r1(-h * (0.1 + rnd(i + 660) * 0.6))} q14 -10 28 0`, 2.2, "#6E8446", "hg" + i))}
      {Array.from({ length: 22 }, (_, i) => { const u = rnd(i + 600), v = rnd(i + 700), x = (u - 0.5) * w * 0.8 * (0.4 + v * 0.6), y = -h * (1 - v) * 0.85 - 10;
        return <g key={"hf" + i} transform={`translate(${r1(x)} ${r1(y)})`}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-7} rx={4.5} ry={7} transform={`rotate(${a})`} fill={["#F2A23A", "#E5484D", "#F6F2E8", "#F2C14E"][i % 4]} stroke={INK} strokeWidth={1} />)}<circle r={3.5} fill="#C9721E" /></g>; })}
      {/* stepped altar with a red cloth and gold trim */}
      {S(`M-190 ${top} L190 ${top} L170 ${top - 46} L-170 ${top - 46} Z`, "#C9B89A")}
      {S(`M-150 ${top - 46} L150 ${top - 46} L134 ${top - 96} L-134 ${top - 96} Z`, "#D9CCB2")}
      {S(`M-150 ${top - 92} L150 ${top - 92} L140 ${top - 60} Q0 ${top - 30} -140 ${top - 60} Z`, "#C8263C")}
      {Ln(`M-140 ${top - 62} Q0 ${top - 34} 140 ${top - 62}`, 5, GOLD)}
      {/* marigold strings hanging on the altar front */}
      {[-1, 1].map((sd) => <g key={"gs" + sd}>{Array.from({ length: 7 }, (_, k) => <circle key={k} cx={sd * (120 + (k % 2) * 4)} cy={top - 88 + k * 13} r={8} fill={k % 2 ? "#E5732F" : "#F2A23A"} stroke={INK} strokeWidth={1.4} />)}</g>)}
      {(o.diyas ?? true) && [-260, -130, 130, 260].map((x, i) => <g key={"hd" + i} transform={`translate(${x} ${top + 30 + (i % 2) * 22}) scale(0.9)`}>{ITEMS.diya({ t, ph: i })}</g>)}
    </g>; },
  /** big marigold garland (U shape) draped below the shrine head's chin, origin = centre of the top edge. o.w, o.drop */
  mala: (o: any) => { const w = o.w ?? 230, dr = o.drop ?? 120, n = o.n ?? 17;
    return <g>{[0, 1].map((row) => Array.from({ length: n }, (_, k) => { const u = k / (n - 1), x = (u - 0.5) * w * (1 - row * 0.12), y = Math.sin(u * Math.PI) * (dr - row * 26) + row * 8;
      return <circle key={row + "m" + k} cx={r1(x)} cy={r1(y)} r={13 - row * 2} fill={row ? (k % 3 ? "#F2C14E" : "#F6F2E8") : (k % 2 ? "#E5732F" : "#F2A23A")} stroke={INK} strokeWidth={1.8} />; }))}
      <path d={`M0 ${dr + 8} l-14 30 l14 -8 l14 8 Z`} fill="#E5484D" stroke={INK} strokeWidth={1.6} /></g>; },
  /** falling flower petals over a region (origin = top centre). o.w, o.h, o.n */
  petals: (o: any) => { const t = o.t ?? 0, w = o.w ?? 1100, h = o.h ?? 1400, n = o.n ?? 40;
    return <g>{Array.from({ length: n }, (_, i) => { const sp = 0.12 + rnd(i + 900) * 0.1, ph = (t * sp + rnd(i + 800)) % 1, x = (rnd(i + 850) - 0.5) * w + 40 * Math.sin(t * 1.4 + i), y = ph * h, a = t * 120 + i * 40;
      return <ellipse key={i} cx={r1(x)} cy={r1(y)} rx={9} ry={15} transform={`rotate(${r1(a % 360)} ${r1(x)} ${r1(y)})`} fill={["#F2A23A", "#E5484D", "#F6C1D4", "#F2C14E"][i % 4]} stroke={INK} strokeWidth={1.4} opacity={Math.min(1, (1 - ph) * 4)} />; })}</g>; },
  /** soft rotating light rays (origin = centre). o.r, o.c, o.n */
  rays: (o: any) => { const t = o.t ?? 0, R = o.r ?? 900, n = o.n ?? 18, c = o.c ?? "#FFF3C0";
    return <g opacity={o.o ?? 0.55} style={{ mixBlendMode: "screen" }}>{Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + t * 0.12, da = Math.PI / n * 0.5;
      return <path key={i} d={`M0 0 L${r1(Math.cos(a - da) * R)} ${r1(Math.sin(a - da) * R)} L${r1(Math.cos(a + da) * R)} ${r1(Math.sin(a + da) * R)} Z`} fill={c} opacity={0.35 + 0.25 * (i % 2)} />; })}
      <circle r={R * 0.28} fill={c} opacity={0.5} /></g>; },
});

/* ═════════ Idea_007 · Ashwatthama: the sleeping Pandava camp (tents, five diyas that go out), fire, smoke, embers, his sword,
   the Brahmashira (a blade of grass that becomes the astra), the blast, Arjuna's golden astra, Krishna's protecting orb around the
   unborn child, the mani leaving the forehead, mist layers, a bare tree and a long shadow for the wanderer.
   Respect rule: the killing is never shown — only diyas going out and smoke. ═════════ */
const FIRE = ["#FFE08A", "#FFB43A", "#F2772F", "#D9452F"];
/** flame tongue (origin = base centre), h height, w width, ph phase */
const tongue = (k: string | number, x: number, h: number, w: number, t: number, ph: number, col: string, sw = 2.2) => {
  const f = 1 + 0.18 * Math.sin(t * 9 + ph) + 0.08 * Math.sin(t * 23 + ph * 2), sway = 10 * Math.sin(t * 5 + ph);
  return <path key={k} d={`M${r1(x - w / 2)} 0 C${r1(x - w * 0.6)} ${r1(-h * 0.4 * f)} ${r1(x - w * 0.1 + sway * 0.5)} ${r1(-h * 0.6 * f)} ${r1(x + sway)} ${r1(-h * f)}
    C${r1(x + w * 0.2 + sway * 0.4)} ${r1(-h * 0.6 * f)} ${r1(x + w * 0.62)} ${r1(-h * 0.36 * f)} ${r1(x + w / 2)} 0 Z`} fill={col} stroke={sw ? INK : "none"} strokeWidth={sw} strokeLinejoin="round" />; };
Object.assign(ITEMS, {
  /** a row of fire (origin = bottom centre). o.w width, o.h height, o.n tongues, o.o opacity */
  flames: (o: any) => { const t = o.t ?? 0, w = o.w ?? 300, h = o.h ?? 220, n = o.n ?? 7;
    return <g opacity={o.o ?? 1}>
      <ellipse cx={0} cy={-h * 0.3} rx={w * 0.75} ry={h * 0.75} fill="#FF8A3A" opacity={0.22 + 0.05 * Math.sin(t * 7)} />
      {Array.from({ length: n }, (_, i) => { const x = -w / 2 + (i + 0.5) * (w / n) + (rnd(i + 1100) - 0.5) * 20, hh = h * (0.55 + rnd(i + 1110) * 0.55);
        return <g key={i}>{tongue("a" + i, x, hh, w / n * 1.7, t, i * 1.7, FIRE[2 + (i % 2)])}{tongue("b" + i, x, hh * 0.66, w / n, t, i * 1.7 + 1, FIRE[1], 0)}{tongue("c" + i, x, hh * 0.34, w / n * 0.5, t, i * 1.7 + 2, FIRE[0], 0)}</g>; })}
    </g>; },
  /** rising smoke puffs (origin = bottom centre). o.w, o.h, o.n, o.c */
  smoke: (o: any) => { const t = o.t ?? 0, w = o.w ?? 300, h = o.h ?? 700, n = o.n ?? 12;
    return <g opacity={o.o ?? 0.8}>{Array.from({ length: n }, (_, i) => { const ph = (t * (0.09 + rnd(i + 1200) * 0.06) + rnd(i + 1210)) % 1, x = (rnd(i + 1220) - 0.5) * w + ph * 120 * (rnd(i + 1230) - 0.3) + 20 * Math.sin(t + i), y = -ph * h, r = 30 + ph * 110 * (0.6 + rnd(i) * 0.6);
      return <circle key={i} cx={r1(x)} cy={r1(y)} r={r1(r)} fill={o.c ?? "#4A4556"} opacity={Math.min(1, ph * 5) * (1 - ph) * 0.8} />; })}</g>; },
  /** sparks / embers drifting up over a region (origin = bottom centre). o.w, o.h, o.n */
  embers: (o: any) => { const t = o.t ?? 0, w = o.w ?? 1000, h = o.h ?? 1200, n = o.n ?? 40;
    return <g style={{ mixBlendMode: "screen" }}>{Array.from({ length: n }, (_, i) => { const ph = (t * (0.12 + rnd(i + 1300) * 0.14) + rnd(i + 1310)) % 1, x = (rnd(i + 1320) - 0.5) * w + 40 * Math.sin(t * 1.7 + i * 1.3), y = -ph * h, r = 2.5 + rnd(i + 1330) * 4.5;
      return <g key={i} opacity={Math.min(1, ph * 6) * (1 - ph)}><circle cx={r1(x)} cy={r1(y)} r={r1(r * 3)} fill="#FF9A3A" opacity={0.3} /><circle cx={r1(x)} cy={r1(y)} r={r1(r)} fill={i % 3 ? "#FFC85A" : "#FFF0B0"} /></g>; })}</g>; },
  /** shivir tent (origin = bottom centre). o.w, o.h, o.c cloth, o.lit 0..1 lamp glow inside, o.burn 0..1 fire on it, o.flag */
  tent: (o: any) => { const t = o.t ?? 0, w = o.w ?? 420, h = o.h ?? 330, c = o.c ?? "#D9C49A", dk = "#9C8462", lit = o.lit ?? 0, burn = o.burn ?? 0;
    return <g>
      <ellipse cx={0} cy={4} rx={w * 0.62} ry={20} fill="#000" opacity={0.2} />
      {S(`M${-w / 2} 0 L${-w * 0.36} ${-h * 0.62} L0 ${-h} L${w * 0.36} ${-h * 0.62} L${w / 2} 0 Z`, c)}
      {Ln(`M0 ${-h} L${-w * 0.2} 0 M0 ${-h} L${w * 0.2} 0 M${-w * 0.36} ${-h * 0.62} L${w * 0.36} ${-h * 0.62}`, 2.4, dk)}
      {[-0.42, -0.14, 0.14, 0.42].map((k, i) => Ln(`M${r1(k * w)} 0 l0 -12`, 2, dk, "pg" + i))}
      {/* door flap: dark, or warm when a lamp burns inside */}
      <path d={`M${-w * 0.13} 0 L0 ${-h * 0.5} L${w * 0.13} 0 Z`} fill={lit > 0 ? "#FFC96A" : "#3A2E2A"} stroke={INK} strokeWidth={BL} strokeLinejoin="round" />
      {lit > 0 && <circle cx={0} cy={-h * 0.18} r={w * 0.34} fill="#FFD27A" opacity={0.22 * lit * (0.9 + 0.1 * Math.sin(t * 8))} />}
      <path d={`M${-w * 0.13} 0 L0 ${-h * 0.5} L${-w * 0.06} 0 Z`} fill={shade(c, 0.85)} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      {Ln(`M0 ${-h} L0 ${-h - 90}`, 5, INK)}{Ln(`M0 ${-h} L0 ${-h - 90}`, 2.4, WOOD)}
      {(o.flag ?? true) && <path d={`M0 ${-h - 90} l${r1(56 + 6 * Math.sin(t * 4))} 12 l${r1(-56 - 6 * Math.sin(t * 4))} 16 Z`} fill={o.fc ?? "#E8892F"} stroke={INK} strokeWidth={2} />}
      {burn > 0 && <g>
        <path d={`M${-w * 0.3} ${-h * 0.1} L${-w * 0.2} ${-h * 0.5} L${-w * 0.05} ${-h * 0.32} Z`} fill="#2A1E1A" opacity={0.7 * burn} />
        <g transform={`translate(${-w * 0.08} ${-h * 0.45}) scale(${r1(0.3 + 0.7 * burn)})`}>{ITEMS.flames({ t, w: w * 0.55, h: h * 0.55, n: 5 })}</g>
      </g>}
    </g>; },
  /** five little diyas in a row (origin = centre). o.out: how many have gone out (0..5, fractional = the next one fading) */
  five_diyas: (o: any) => { const t = o.t ?? 0, out = o.out ?? 0, gap = o.gap ?? 150;
    return <g>{[0, 1, 2, 3, 4].map((k) => { const f = Math.max(0, Math.min(1, 1 - (out - k))), x = (k - 2) * gap, sm = 1 - f;
      return <g key={k} transform={`translate(${x} 0)`}>
        {f > 0 && <g><circle cx={0} cy={-50} r={50} fill="#F2772F" opacity={0.16 * f} /><circle cx={0} cy={-50} r={28} fill="#FFD27A" opacity={0.3 * f} /></g>}
        <path d="M-34 -18 Q0 6 34 -18 Q30 0 0 2 Q-30 0 -34 -18 Z" fill="#B5652F" stroke={INK} strokeWidth={BL} />
        {f > 0.02 && <g transform={`translate(0 -20) scale(${r1(f)}) translate(0 20)`}>
          <path d={`M0 -20 C-10 -32 -6 -44 0 ${r1(-58 - 4 * Math.sin(t * 11 + k))} C6 -44 10 -32 0 -20 Z`} fill="#FFB43A" stroke={INK} strokeWidth={2.4} /><path d="M0 -24 C-4 -30 -2 -38 0 -44 C2 -38 4 -30 0 -24 Z" fill="#FFF3B0" /></g>}
        {sm > 0.05 && [0, 1, 2].map((j) => { const ph = (t * 0.6 + j / 3) % 1; return <path key={j} d={`M0 ${r1(-26 - ph * 150)} q${r1(14 * Math.sin(t * 3 + j))} -20 0 -40`} fill="none" stroke="#B8B4C4" strokeWidth={5 - ph * 3} strokeLinecap="round" opacity={sm * (1 - ph) * 0.8} />; })}
      </g>; })}</g>; },
  /** Ashwatthama's sword (origin = grip, blade up) */
  khadga: () => <g>
    <path d="M-9 -30 L-11 -250 Q0 -290 11 -250 L9 -30 Z" fill="#C9CED8" stroke={INK} strokeWidth={BL} strokeLinejoin="round" />{Ln("M0 -36 L0 -262", 2, "#8E949E")}
    <rect x={-38} y={-34} width={76} height={14} rx={6} fill="#C9962E" stroke={INK} strokeWidth={2.4} />
    <rect x={-8} y={-22} width={16} height={58} rx={6} fill="#4A2E22" stroke={INK} strokeWidth={2.4} /><circle cx={0} cy={42} r={10} fill="#C9962E" stroke={INK} strokeWidth={2.2} /></g>,
  /** the Brahmashira: a blade of grass charged into the astra (origin = base). o.fire 0..1 */
  ishika: (o: any) => { const t = o.t ?? 0, f = o.fire ?? 0;
    return <g>
      {f > 0 && <circle cx={0} cy={-140} r={120 + 40 * f} fill="#FF8A3A" opacity={0.3 * f * (0.85 + 0.15 * Math.sin(t * 10))} />}
      <path d="M-4 0 C-8 -90 -2 -180 8 -250 C10 -180 6 -90 4 0 Z" fill={f > 0.5 ? "#FFE08A" : "#7FB24A"} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      {f > 0 && <g opacity={f}>{[0, 1, 2, 3, 4, 5].map((k) => { const a = t * 6 + k; return <path key={k} d={`M${r1(4 * Math.sin(a))} ${-40 - k * 36} q${r1(18 * Math.sin(a * 1.3))} -14 ${r1(4 * Math.cos(a))} -30`} fill="none" stroke="#FFF3B0" strokeWidth={4} strokeLinecap="round" />; })}</g>}
    </g>; },
  /** fireball blast of the astra (origin = centre). o.p 0..1 grow, o.r radius */
  astra_blast: (o: any) => { const t = o.t ?? 0, p = o.p ?? 1, R = (o.r ?? 420) * p;
    return <g>
      <circle r={R * 1.25} fill="#E8462A" opacity={0.22} />
      {Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2 + t * 0.5, l = R * (1.1 + 0.35 * Math.sin(t * 7 + i * 2)), da = 0.09;
        return <path key={i} d={`M0 0 L${r1(Math.cos(a - da) * R * 0.4)} ${r1(Math.sin(a - da) * R * 0.4)} L${r1(Math.cos(a) * l)} ${r1(Math.sin(a) * l)} L${r1(Math.cos(a + da) * R * 0.4)} ${r1(Math.sin(a + da) * R * 0.4)} Z`} fill={i % 2 ? "#F2772F" : "#FFB43A"} stroke={INK} strokeWidth={2} opacity={0.9} />; })}
      <circle r={R * 0.62} fill="#F2772F" stroke={INK} strokeWidth={3} /><circle r={R * 0.46} fill="#FFB43A" /><circle r={R * 0.3} fill="#FFF0B0" />
      {[0.7, 1.0].map((k, i) => <circle key={i} r={R * k * (1 + 0.1 * ((t * 2 + i * 0.5) % 1))} fill="none" stroke="#FFF0B0" strokeWidth={6} opacity={0.5} />)}
    </g>; },
  /** a flying fire bolt pointing right (origin = head). o.len trail, o.c */
  astra_bolt: (o: any) => { const t = o.t ?? 0, L = o.len ?? 520, c = o.c ?? "#FF8A3A";
    return <g style={{ mixBlendMode: "screen" }}>
      <path d={`M0 0 C${-L * 0.3} -34 ${-L * 0.7} -18 ${-L} 0 C${-L * 0.7} 18 ${-L * 0.3} 34 0 0 Z`} fill={c} opacity={0.55} />
      <path d={`M0 0 C${-L * 0.2} -16 ${-L * 0.5} -8 ${-L * 0.7} 0 C${-L * 0.5} 8 ${-L * 0.2} 16 0 0 Z`} fill="#FFE08A" opacity={0.85} />
      {Array.from({ length: 10 }, (_, i) => { const ph = ((t * 3 + i / 10) % 1); return <circle key={i} cx={r1(-ph * L)} cy={r1(26 * Math.sin(i * 2.1 + t * 9) * ph)} r={r1(7 * (1 - ph))} fill="#FFF0B0" opacity={1 - ph} />; })}
      <circle r={44} fill="#FFF6D8" /><circle r={70} fill="#FFD27A" opacity={0.4} />
    </g>; },
  /** Arjuna's golden astra (a glowing arrow, pointing up, origin = nock). o.len, o.k 0..1 visible length (draw back = shrink) */
  golden_astra: (o: any) => { const t = o.t ?? 0, L = (o.len ?? 300) * (o.k ?? 1);
    return <g>{L > 4 && <g><circle cx={0} cy={-L} r={50} fill="#FFE39A" opacity={0.5 + 0.15 * Math.sin(t * 6)} />
      {Ln(`M0 0 L0 ${-L}`, 12, "#FFE39A", "ga", 0.45)}{Ln(`M0 0 L0 ${-L}`, 6, INK)}{Ln(`M0 0 L0 ${-L}`, 3, "#F4D27A")}
      <path d={`M-11 ${-L + 6} L0 ${-L - 30} L11 ${-L + 6} Z`} fill="#FFE08A" stroke={INK} strokeWidth={2} /></g>}</g>; },
  /** Krishna's protecting orb around the unborn child (origin = centre). o.r, o.p 0..1 */
  raksha_orb: (o: any) => { const t = o.t ?? 0, p = o.p ?? 1, R = (o.r ?? 230) * (0.2 + 0.8 * p);
    return <g opacity={Math.min(1, p * 2)}>
      <circle r={R * 1.5} fill="#FFE39A" opacity={0.18} />
      <circle r={R} fill="#FFF3C0" opacity={0.42} stroke="#FFD27A" strokeWidth={8} />
      <circle r={R * 0.82} fill="none" stroke="#FFF6D8" strokeWidth={3} opacity={0.7} strokeDasharray="22 16" transform={`rotate(${r1(t * 40)})`} />
      {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2 - t * 0.9; return <circle key={i} cx={r1(Math.cos(a) * R)} cy={r1(Math.sin(a) * R)} r={7} fill="#FFF6D8" />; })}
      {/* the child: a small curled sleeping shape of light */}
      <g transform={`scale(${r1(R / 230)})`} opacity={0.95}>
        {[0, 1].map((pass) => <g key={pass} fill="#FFFBEA" stroke={pass ? "none" : "#E7B43C"} strokeWidth={pass ? 0 : 8}>
          <circle cx={-22} cy={-30} r={40} />
          <path d="M-40 0 C-20 -24 40 -30 62 6 C80 36 60 70 26 74 C6 76 -6 66 -4 52 C10 56 30 52 34 36 C36 18 14 8 -6 16 C-22 22 -34 18 -40 0 Z" />
          <ellipse cx={8} cy={46} rx={20} ry={14} />
        </g>)}
        <path d="M-40 -32 q7 6 14 0" fill="none" stroke="#C9963E" strokeWidth={3.5} strokeLinecap="round" />
        <path d="M-36 -12 q6 4 12 0" fill="none" stroke="#E7A8A0" strokeWidth={3} strokeLinecap="round" />
      </g>
    </g>; },
  /** the mani on its own (origin = centre). o.s */
  mani: (o: any) => { const t = o.t ?? 0, g = 0.8 + 0.2 * Math.sin(t * 4);
    return <g>
      <circle r={90} fill="#BFE8FF" opacity={0.3 * g} /><circle r={46} fill="#E6F7FF" opacity={0.55 * g} />
      {Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2 + t; return Ln(`M${r1(Math.cos(a) * 40)} ${r1(Math.sin(a) * 40)} L${r1(Math.cos(a) * 75)} ${r1(Math.sin(a) * 75)}`, 3, "#E6F7FF", "mr" + i, 0.7); })}
      <path d="M0 -30 L21 0 L0 30 L-21 0 Z" fill="#7FD3F7" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <path d="M0 -30 L7 0 L0 30 Z" fill="#E8FAFF" /></g>; },
  /** drifting mist band (origin = centre). o.w, o.h, o.o, o.c, o.speed — use top:true for a foreground parallax layer */
  mist: (o: any) => { const t = o.t ?? 0, w = o.w ?? 2600, h = o.h ?? 260, sp = o.speed ?? 18;
    return <g opacity={o.o ?? 0.55}>{Array.from({ length: 9 }, (_, i) => { const x = ((i * 420 + t * sp * (0.7 + rnd(i + 1400) * 0.6)) % (w + 800)) - w / 2 - 400, y = (rnd(i + 1410) - 0.5) * h;
      return <ellipse key={i} cx={r1(x)} cy={r1(y)} rx={r1(320 + rnd(i + 1420) * 260)} ry={r1(h * (0.28 + rnd(i + 1430) * 0.2))} fill={o.c ?? "#C9CFE6"} opacity={0.5} />; })}</g>; },
  /** bare dead tree silhouette (origin = base). o.c */
  dead_tree: (o: any) => { const c = o.c ?? "#2A2436";
    return <g>
      {S("M-26 0 C-20 -120 -24 -260 -10 -380 L12 -380 C22 -260 20 -120 30 0 Z", c)}
      {S("M-12 -260 C-60 -300 -110 -330 -170 -420 L-158 -428 C-100 -350 -50 -320 -6 -290 Z", c)}
      {S("M8 -330 C50 -380 100 -400 150 -470 L162 -460 C114 -390 64 -360 14 -306 Z", c)}
      {S("M-4 -370 C-20 -440 -10 -500 -30 -560 L-18 -564 C4 -500 -2 -440 10 -380 Z", c)}
      {S("M-110 -360 C-130 -400 -160 -410 -200 -400 L-196 -390 C-160 -396 -136 -388 -118 -352 Z", c)}
    </g>; },
  /** long shadow on the ground (origin = feet). o.len, o.dir ±1 */
  long_shadow: (o: any) => { const L = o.len ?? 700, d = o.dir ?? 1;
    return <path d={`M-30 0 C${d * L * 0.3} -10 ${d * L * 0.7} -26 ${d * L} -20 C${d * L * 1.04} 0 ${d * L * 0.7} 24 ${d * L * 0.3} 26 C30 20 -10 14 -30 0 Z`} fill="#0E0A18" opacity={o.o ?? 0.45} />; },
  /** footprints trailing behind (origin = latest print). o.n, o.gap, o.dir */
  footprints: (o: any) => { const n = o.n ?? 6, g = o.gap ?? 90, d = o.dir ?? -1;
    return <g>{Array.from({ length: n }, (_, i) => <ellipse key={i} cx={d * i * g} cy={(i % 2) * 22 - 11} rx={22} ry={9} fill="#1E1A2A" opacity={0.35 * (1 - i / n)} />)}</g>; },
});

export const MB_ITEMS = ["bow", "arrow", "mace", "chariot", "arrow_bed", "arrow_bed_front", "arrow_pillow", "silk_pillow", "water_jet", "diya", "katha_card",
  "peepal", "peepal_leaf", "arrow_orbit", "three_arrows", "khatu_hill", "mala", "petals", "rays",
  "flames", "smoke", "embers", "tent", "five_diyas", "khadga", "ishika", "astra_blast", "astra_bolt", "golden_astra", "raksha_orb", "mani", "mist", "dead_tree", "long_shadow", "footprints"];
