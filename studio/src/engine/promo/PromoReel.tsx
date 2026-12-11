// PROMO REEL ENGINE (composition "promo-reel", 1080×1920): data-driven version of Reel 13 ("Narrator Studio" style).
// Everything comes from props (tools/scripts/promo_props.py ← videos/<NN>/script.json with "engine": "promo"):
//   lines[]  = { id, cap, scene }     (spoken lines; consecutive lines with the same `scene` form one scene)
//   scenes{} = { <scene id>: { kind, ...fields } }   kinds: see KINDS below and strategy/18_promo_reels.md §4
//   theme    = { palette | colors, badge, badge_icon, rec, wave }
// Assets (screenshots, clips) live in studio/public/<base>/ and are referenced by file name. Every kind also works
// WITHOUT assets (styled placeholders), so an AI can write a full reel from text alone.
import React from "react";
import {
  AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";
import { loadFont as loadHind } from "@remotion/google-fonts/Hind";

const { fontFamily: ANTON } = loadAnton();
const { fontFamily: POP } = loadPoppins("normal", { weights: ["600", "800", "900"], subsets: ["latin"] });
const { fontFamily: HIND } = loadHind("normal", { weights: ["700"], subsets: ["devanagari", "latin"] });

export const PROMO_KINDS = ["price_slash", "type_generate", "pipeline", "big_number", "devices", "laptop_checks", "stamp_card",
  "comment_cta", "statement", "versus", "checklist"] as const;

type Pal = { bg: string; c1: string; c2: string; c3: string; accent: string };
export const PALETTES: Record<string, Pal> = {
  studio: { bg: "#060A18", c1: "#22D3EE", c2: "#818CF8", c3: "#F472B6", accent: "#FFE14D" },
  fire: { bg: "#120507", c1: "#FB923C", c2: "#F43F5E", c3: "#FACC15", accent: "#FFE14D" },
  mint: { bg: "#03130F", c1: "#34D399", c2: "#22D3EE", c3: "#A3E635", accent: "#FDE047" },
  royal: { bg: "#0B0620", c1: "#A78BFA", c2: "#F472B6", c3: "#FBBF24", accent: "#FDE047" },
  gold: { bg: "#0A0805", c1: "#FCD34D", c2: "#F59E0B", c3: "#FB7185", accent: "#FFFFFF" },
  ocean: { bg: "#03101F", c1: "#38BDF8", c2: "#2563EB", c3: "#2DD4BF", accent: "#FDE047" },
};
const GREEN = "#22C55E", RED = "#FF2D55";

type Line = { id: string; start: number; end: number };
type Scene = { kind: string; [k: string]: any };
export type PromoProps = {
  base: string; audio: string;
  timeline: { lines: Line[]; total: number };
  lines: { id: string; cap: string; scene: string }[];
  scenes: Record<string, Scene>;
  theme?: { palette?: string; colors?: Partial<Pal>; badge?: string; badge_icon?: string; rec?: boolean; wave?: boolean };
  keyword?: string;
};

export const calcPromo = ({ props }: { props: PromoProps }) => ({ durationInFrames: Math.max(30, Math.ceil((props.timeline?.total ?? 1) * 30)) });

// ---------------------------------------------------------------- context + helpers
const Ctx = React.createContext<{ P: Pal; base: string; keyword: string }>({ P: PALETTES.studio, base: "", keyword: "" });
const useP = () => React.useContext(Ctx);
const grad = (P: Pal) => `linear-gradient(90deg, ${P.c1}, ${P.c2}, ${P.c3})`;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const rand = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const usePop = (delay = 0, damping = 12, stiffness = 170) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping, stiffness } });
};
const popAt = (f: number, at: number, damping = 12, stiffness = 180) => spring({ frame: f - at, fps: 30, config: { damping, stiffness } });
// any text field may be a string or {icon, text} (models write both): always render a string
const T = (x: any): string => (typeof x === "string" ? x : x == null ? "" : typeof x === "number" ? String(x) : [x.icon, x.text ?? x.title ?? x.label].filter(Boolean).join(" "));
const hasDeva = (s: string) => /[ऀ-ॿ]/.test(s ?? "");
const fontFor = (s: string) => (hasDeva(s) ? HIND : POP);
const Outline: React.CSSProperties = { WebkitTextStroke: "10px #000", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,.55)" };
const glass: React.CSSProperties = { background: "rgba(255,255,255,.07)", border: "2px solid rgba(255,255,255,.14)", borderRadius: 34,
  boxShadow: "0 30px 80px rgba(0,0,0,.45)" };
const useSrc = () => { const { base } = useP(); return (f: string) => (/^https?:/.test(f) ? f : staticFile(`${base}/${f}`)); };
// "*word*" → highlighted spans
const Rich: React.FC<{ text: string; hl: string }> = ({ text, hl }) => (
  <>{String(text ?? "").split(/(\*[^*]+\*)/).map((p, i) => p.startsWith("*") ? <span key={i} style={{ color: hl }}>{p.slice(1, -1)}</span> : <span key={i}>{p}</span>)}</>
);
const GradText: React.FC<{ size: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ size, children, style }) => {
  const { P } = useP();
  return <span style={{ fontFamily: ANTON, fontSize: size, background: grad(P), WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
    letterSpacing: 1, filter: `drop-shadow(0 10px 30px ${P.c2}77)`, lineHeight: 1.05, ...style }}>{children}</span>;
};
const Pill: React.FC<{ bg: string; fg?: string; children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ bg, fg = "#fff", children, size = 40, style }) => (
  <div style={{ background: bg, color: fg, fontFamily: POP, fontWeight: 800, fontSize: size, padding: `${size * 0.35}px ${size * 0.7}px`, borderRadius: 999,
    display: "inline-flex", alignItems: "center", gap: 12, boxShadow: "0 12px 30px rgba(0,0,0,.4)", whiteSpace: "nowrap", ...style }}>{children}</div>
);

// A picture: { clip } | { image } | placeholder { emoji, title }
type Media = { clip?: string; image?: string; emoji?: string; title?: string; start?: number };
const MediaFill: React.FC<{ m?: Media; seed?: number }> = ({ m, seed = 0 }) => {
  const src = useSrc(); const { P } = useP(); const f = useCurrentFrame();
  if (m?.clip) return <OffthreadVideo src={src(m.clip)} muted startFrom={Math.round((m.start ?? 0) * 30)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />;
  if (m?.image) return <Img src={src(m.image)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.04 + 0.06 * Math.sin(f / 60 + seed)})` }} />;
  const cols = [P.c1, P.c2, P.c3];
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16,
      background: `linear-gradient(${150 + seed * 40}deg, ${cols[seed % 3]}cc, #0B1024 75%)` }}>
      <div style={{ fontSize: 120, transform: `translateY(${Math.sin(f / 12 + seed) * 8}px)` }}>{m?.emoji ?? "🎬"}</div>
      {m?.title ? <div style={{ fontFamily: fontFor(m.title), fontWeight: 800, fontSize: 38, color: "#fff", textAlign: "center", padding: "0 20px" }}>{m.title}</div> : null}
    </div>
  );
};
const Phone: React.FC<{ w: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ w, children, style }) => (
  <div style={{ width: w, height: w * 16 / 9, borderRadius: w * 0.12, padding: w * 0.03, background: "#05070D",
    boxShadow: "0 40px 90px rgba(0,0,0,.65), 0 0 0 3px rgba(255,255,255,.16)", ...style }}>
    <div style={{ width: "100%", height: "100%", borderRadius: w * 0.095, overflow: "hidden", position: "relative", background: "#000" }}>{children}</div>
  </div>
);

// ---------------------------------------------------------------- background, top bar, voice wave
const Bg: React.FC = () => {
  const f = useCurrentFrame(); const a = f / 100; const { P } = useP();
  return (
    <AbsoluteFill style={{ background: P.bg, overflow: "hidden" }}>
      <div style={{ position: "absolute", width: 1300, height: 1300, borderRadius: "50%", left: -500 + Math.sin(a) * 140, top: -420 + Math.cos(a * 0.8) * 100,
        background: `radial-gradient(circle, ${P.c2}55 0%, transparent 62%)` }} />
      <div style={{ position: "absolute", width: 1200, height: 1200, borderRadius: "50%", right: -520 + Math.cos(a * 0.7) * 120, top: 520 + Math.sin(a * 0.9) * 150,
        background: `radial-gradient(circle, ${P.c1}38 0%, transparent 62%)` }} />
      <div style={{ position: "absolute", width: 1100, height: 1100, borderRadius: "50%", left: -100 + Math.sin(a * 1.2) * 90, bottom: -650,
        background: `radial-gradient(circle, ${P.c3}33 0%, transparent 62%)` }} />
      <AbsoluteFill style={{ opacity: 0.12, backgroundImage: "radial-gradient(#fff 2px, transparent 2.5px)", backgroundSize: "60px 60px",
        backgroundPosition: `0 ${-(f * 0.8) % 60}px` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,.7) 100%)" }} />
    </AbsoluteFill>
  );
};
const TopBar: React.FC<{ badge?: string; icon?: string; rec?: boolean }> = ({ badge, icon, rec = true }) => {
  const f = useCurrentFrame(); const p = usePop(0, 14, 140); const { P } = useP();
  const words = String(badge ?? "").trim().split(/\s+/);
  const last = words.length > 1 ? words.pop() : "";
  return (
    <div style={{ position: "absolute", top: 70, left: 60, right: 60, display: "flex", justifyContent: "space-between", alignItems: "center",
      opacity: p, transform: `translateY(${(1 - p) * -40}px)` }}>
      {badge ? <div style={{ ...glass, borderRadius: 999, padding: "14px 30px", display: "flex", alignItems: "center", gap: 14, fontFamily: POP, fontWeight: 800, fontSize: 34, color: "#fff" }}>
        {icon ? <span style={{ fontSize: 38 }}>{icon}</span> : null}{words.join(" ")}
        {last ? <span style={{ background: grad(P), WebkitBackgroundClip: "text", color: "transparent" }}>{last}</span> : null}
      </div> : <div />}
      {rec ? <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: POP, fontWeight: 800, fontSize: 30, color: "#FDA4AF" }}>
        <div style={{ width: 24, height: 24, borderRadius: 12, background: RED, opacity: Math.floor(f / 18) % 2 ? 0.25 : 1, boxShadow: `0 0 18px ${RED}` }} /> REC
      </div> : null}
    </div>
  );
};
const VoiceWave: React.FC<{ lines: Line[] }> = ({ lines }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps; const { P } = useP();
  const speaking = lines.some((l) => t >= l.start && t <= l.end);
  const n = 46;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1660, height: 170, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      {Array.from({ length: n }).map((_, i) => {
        const centre = 1 - Math.abs(i - n / 2) / (n / 2);
        const wob = 0.5 + 0.5 * Math.sin(f * (0.35 + rand(i) * 0.5) + i);
        const h = speaking ? 18 + (40 + 110 * centre) * (0.35 + 0.65 * wob * rand(i + Math.floor(f / 3))) : 10 + 8 * wob;
        return <div key={i} style={{ width: 12, height: h, borderRadius: 6, background: grad(P), backgroundSize: `${n * 21}px 100%`, backgroundPosition: `${-i * 21}px 0`, opacity: 0.85 }} />;
      })}
    </div>
  );
};

// ---------------------------------------------------------------- captions (word pop; Hinglish/English in Anton, Devanagari in Hind)
type Word = { w: string; hl: boolean; at: number };
function words(cap: string, start: number, end: number): Word[] {
  let hl = false;
  const toks = cap.split(/\s+/).filter(Boolean).map((r) => {
    if (r.startsWith("*") || r.startsWith("\"*")) hl = true;
    const on = hl;
    if (r.replace(/[!?.,—"]+$/, "").endsWith("*")) hl = false;
    return { w: r.replace(/\*/g, ""), hl: on };
  }).filter((t) => !["—", "→", "·", "-"].includes(t.w));
  const weight = toks.map((t) => t.w.length + 2);
  const total = weight.reduce((a, b) => a + b, 0) || 1;
  const dur = Math.max(0.3, end - start - 0.15);
  let acc = 0;
  return toks.map((t, i) => { const at = start + (dur * acc) / total; acc += weight[i]; return { ...t, at }; });
}
function chunks(ws: Word[]) {
  const out: Word[][] = []; let cur: Word[] = [];
  for (const w of ws) {
    if (cur.length && (cur.length >= 3 || cur.reduce((a, x) => a + x.w.length, 0) + w.w.length > 16)) { out.push(cur); cur = []; }
    cur.push(w);
    if (/[!?.,।]$/.test(w.w) && cur.length >= 2) { out.push(cur); cur = []; }
  }
  if (cur.length) out.push(cur);
  return out;
}
const Captions: React.FC<{ timeline: PromoProps["timeline"]; lines: PromoProps["lines"] }> = ({ timeline, lines }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps; const { P } = useP();
  const L = timeline.lines;
  const i = L.findIndex((l, k) => t >= l.start - 0.05 && (k === L.length - 1 || t < L[k + 1].start - 0.05));
  if (i < 0) return null;
  const l = L[i];
  const cap = lines.find((x) => x.id === l.id)?.cap ?? "";
  if (!cap.trim()) return null;
  const cs = chunks(words(cap, l.start, l.end));
  if (!cs.length) return null;
  let ci = 0;
  cs.forEach((c, k) => { if (t >= c[0].at - 0.02) ci = k; });
  const chunk = cs[ci];
  const deva = hasDeva(cap);
  const enter = spring({ frame: f - Math.round(chunk[0].at * fps), fps, config: { damping: 14, stiffness: 220 } });
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1300, display: "flex", flexWrap: "wrap", justifyContent: "center",
      gap: "4px 34px", transform: `scale(${0.85 + 0.15 * enter})` }}>
      {chunk.map((w, k) => {
        const shown = t >= w.at - 0.02;
        const p = spring({ frame: f - Math.round(w.at * fps), fps, config: { damping: 10, stiffness: 260 } });
        const active = shown && (k === chunk.length - 1 || t < chunk[k + 1].at);
        return (
          <span key={k} style={{ fontFamily: deva ? HIND : ANTON, fontWeight: deva ? 700 : 400, fontSize: deva ? 92 : 100, lineHeight: 1.12,
            textTransform: "uppercase", letterSpacing: 1, color: w.hl ? P.accent : "#fff", opacity: shown ? 1 : 0, ...Outline,
            transform: `translateY(${(1 - p) * 30}px) scale(${shown ? 0.7 + 0.3 * p + (active ? 0.08 : 0) : 0.7})`,
            display: "inline-block", filter: active && w.hl ? `drop-shadow(0 0 22px ${P.accent}aa)` : "none" }}>{w.w}</span>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- scene kinds
type SP = { s: Scene; dur: number; marks: number[] };

// price_slash: paid items get slashed → giant price stamp
const PriceSlash: React.FC<SP> = ({ s, dur }) => {
  const f = useCurrentFrame();
  const items: any[] = (s.items ?? []).slice(0, 5);
  const cut = Math.round(dur * (s.cut ?? 0.5));
  const slash = interpolate(f, [cut - 5, cut + 3], [0, 1], clamp);
  const zero = popAt(f, cut + 2, 7, 200);
  const shake = f > cut && f < cut + 10 ? Math.sin(f * 3) * 14 : 0;
  const h = items.length > 4 ? 140 : 170;
  const color = s.price_color ?? GREEN;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 110, right: 110, top: 270, display: "flex", flexDirection: "column", gap: 26, transform: `translateX(${shake}px)` }}>
        {items.map((it, i) => {
          const p = popAt(f, 2 + i * 4, 12, 190);
          return (
            <div key={i} style={{ ...glass, height: h, display: "flex", alignItems: "center", gap: 28, padding: "0 40px",
              transform: `translateX(${(1 - p) * (i % 2 ? 700 : -700)}px) rotate(${(1 - p) * 8}deg)`, opacity: 1 - slash * 0.55 }}>
              <div style={{ fontSize: 76 }}>{it.icon ?? "💸"}</div>
              <div style={{ flex: 1, fontFamily: fontFor(it.text), fontWeight: 800, fontSize: 52, color: "#fff" }}>{it.text}</div>
              {it.tag !== "" ? <Pill bg="rgba(255,45,85,.22)" fg="#FFB4C4" size={36}>{it.tag ?? "💸 /month"}</Pill> : null}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 60, top: 270 + (items.length * (h + 26)) / 2, width: 960 * slash, height: 34, borderRadius: 17, background: RED,
        transform: "rotate(-24deg)", transformOrigin: "left center", boxShadow: `0 0 40px ${RED}` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 270 + (items.length * (h + 26)) / 2 - 250, display: "grid", placeItems: "center",
        transform: `scale(${zero + (1 - zero) * 3}) rotate(${-8 + (1 - zero) * 20}deg)`, opacity: zero }}>
        <div style={{ padding: "10px 70px", borderRadius: 50, border: `14px solid ${color}`, background: "rgba(6,10,24,.85)", boxShadow: `0 0 80px ${color}88` }}>
          <span style={{ fontFamily: ANTON, fontSize: String(s.price ?? "₹0").length > 4 ? 220 : 330, color, lineHeight: 1.05 }}>{s.price ?? "₹0"}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// type_generate: type an input, press the button, progress through steps, the result pops out in a phone
const TypeGenerate: React.FC<SP> = ({ s, dur }) => {
  const f = useCurrentFrame(); const { P } = useP();
  const text = String(s.text ?? "");
  const typeEnd = Math.round(dur * 0.38);
  const n = Math.floor(interpolate(f, [4, typeEnd], [0, [...text].length], clamp));
  const press = Math.round(dur * 0.45);
  const btn = f >= press && f < press + 6 ? 0.92 : 1;
  const prog = interpolate(f, [press + 2, Math.round(dur * 0.7)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const out = popAt(f, Math.round(dur * 0.68), 11, 150);
  const card = popAt(f, 0, 13, 160);
  const steps: string[] = s.steps?.length ? s.steps.map(T) : ["Working…"];
  const stepText = prog >= 1 ? (s.done ?? "✅ Ready!") : steps[Math.min(steps.length - 1, Math.floor(prog * steps.length))];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 80, right: 80, top: 250, ...glass, padding: 44, transform: `scale(${0.7 + 0.3 * card}) translateY(${out * -40}px)`, opacity: 1 - out * 0.25 }}>
        <div style={{ fontFamily: POP, fontWeight: 800, fontSize: 36, color: "#CBD5E1", marginBottom: 18 }}>{s.label ?? "✏️ Topic"}</div>
        <div style={{ minHeight: 120, borderRadius: 22, background: "rgba(0,0,0,.35)", border: `3px solid ${P.c2}`, display: "flex", alignItems: "center",
          padding: "10px 30px", fontFamily: fontFor(text), fontWeight: 800, fontSize: text.length > 34 ? 38 : 48, color: "#fff" }}>
          {[...text].slice(0, n).join("")}<span style={{ width: 5, height: 60, background: P.c1, marginLeft: 6, opacity: Math.floor(f / 8) % 2 ? 0 : 1 }} />
        </div>
        <div style={{ marginTop: 30, height: 112, borderRadius: 24, background: `linear-gradient(135deg, ${P.c1}, ${P.c2}, ${P.c3})`, display: "grid", placeItems: "center",
          fontFamily: POP, fontWeight: 900, fontSize: 44, color: "#fff", transform: `scale(${btn})`, boxShadow: `0 14px 40px ${P.c2}66` }}>{s.button ?? "🚀 GENERATE"}</div>
        <div style={{ marginTop: 28, height: 26, borderRadius: 13, background: "rgba(255,255,255,.12)", overflow: "hidden" }}>
          <div style={{ width: `${prog * 100}%`, height: "100%", background: grad(P) }} />
        </div>
        <div style={{ marginTop: 12, fontFamily: fontFor(stepText), fontWeight: 600, fontSize: 30, color: "#94A3B8" }}>{stepText}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 520, display: "flex", justifyContent: "center",
        transform: `translateY(${(1 - out) * 900}px) rotate(${(1 - out) * 12}deg)`, opacity: out > 0.01 ? 1 : 0 }}>
        <Phone w={400}><MediaFill m={s.result} /></Phone>
        {s.result_badge !== "" ? <div style={{ position: "absolute", top: -26, left: 640 }}><Pill bg={GREEN} size={36}>{s.result_badge ?? "DONE ✓"}</Pill></div> : null}
      </div>
    </AbsoluteFill>
  );
};

// pipeline: 2–5 steps light up one by one, each with a small artifact
const Pipeline: React.FC<SP> = ({ s, dur, marks }) => {
  const f = useCurrentFrame(); const { P } = useP(); const src = useSrc();
  const steps: any[] = (s.steps ?? []).slice(0, 5);
  const n = steps.length || 1;
  // activation: one step per line when counts match; else spread evenly over the scene
  const at = steps.map((_, i) => (marks.length === n ? marks[i] + 2 : Math.round((dur * 0.85 * i) / n) + 2));
  const cols = [P.c1, P.c2, P.c3, P.accent, GREEN];
  const rowH = n >= 5 ? 190 : 235;
  const lineFill = interpolate(f, [at[0], at[n - 1] + 8], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 158, top: 300, width: 10, height: rowH * (n - 1) + 40, borderRadius: 5, background: "rgba(255,255,255,.12)" }}>
        <div style={{ width: "100%", height: `${lineFill * 100}%`, borderRadius: 5, background: `linear-gradient(${cols.slice(0, n).join(", ")})` }} />
      </div>
      {steps.map((st, i) => {
        const p = Math.min(1, popAt(f, at[i]));
        const on = f >= at[i];
        const c = st.color ?? cols[i % cols.length];
        const show = st.show ?? { type: "none" };
        return (
          <div key={i} style={{ position: "absolute", left: 80, right: 70, top: 250 + i * rowH, height: rowH - 35, display: "flex", alignItems: "center", gap: 30,
            opacity: 0.35 + 0.65 * p, transform: `translateX(${(1 - p) * 60}px)` }}>
            <div style={{ width: 170, height: 170, flex: "none", borderRadius: 48, display: "grid", placeItems: "center", fontSize: 80,
              background: on ? `linear-gradient(135deg, ${c}, #1E1B4B)` : "rgba(255,255,255,.08)", transform: `scale(${0.8 + 0.2 * p})`,
              boxShadow: on ? `0 0 50px ${c}88` : "none", border: "2px solid rgba(255,255,255,.18)" }}>{st.icon ?? "•"}</div>
            <div style={{ flex: 1, ...glass, height: rowH - 55, padding: "16px 28px", overflow: "hidden" }}>
              <div style={{ fontFamily: fontFor(st.title), fontWeight: hasDeva(st.title) ? 700 : 400, ...(hasDeva(st.title) ? {} : { fontFamily: ANTON }),
                fontSize: show.type === "text" && (show.lines ?? []).length > 2 ? 42 : 48, lineHeight: 1.15, color: c, letterSpacing: 2 }}>{st.title} {on && f > at[i] + 14 ? "✓" : ""}</div>
              {show.type === "text" && (show.lines ?? []).slice(0, 3).map(T).map((t: string, k: number) => (
                <div key={k} style={{ fontFamily: fontFor(t), fontWeight: 700, fontSize: (show.lines ?? []).length > 2 ? 25 : 30, color: "#E2E8F0", lineHeight: 1.2,
                  whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                  opacity: interpolate(f, [at[i] + k * 6, at[i] + k * 6 + 6], [0, 1], clamp) }}>{t}</div>
              ))}
              {(show.type === "images" || show.type === "film") && <div style={{ display: "flex", gap: 12, marginTop: 6 }}>
                {(show.images ?? []).slice(0, 4).map((im: string, k: number) => {
                  const q = popAt(f, at[i] + k * 4, 11, 200);
                  return <div key={k} style={{ width: 130, height: 92, borderRadius: show.type === "film" ? 4 : 14, overflow: "hidden", transform: `scale(${q})`,
                    border: show.type === "film" ? "none" : "2px solid rgba(255,255,255,.3)", borderTop: show.type === "film" ? "8px dashed #000" : undefined,
                    borderBottom: show.type === "film" ? "8px dashed #000" : undefined, background: "#111" }}>
                    <Img src={src(im)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>;
                })}
                {show.type === "film" && <Pill bg={GREEN} size={28} style={{ alignSelf: "center", transform: `scale(${popAt(f, at[i] + 14, 9)})` }}>{show.badge ?? "MP4"}</Pill>}
              </div>}
              {show.type === "wave" && <div style={{ display: "flex", alignItems: "center", gap: 7, height: 90 }}>
                {Array.from({ length: 30 }).map((_, k) => <div key={k} style={{ width: 10, borderRadius: 5, background: c, height: on ? 14 + 66 * rand(k + Math.floor(f / 2)) : 10 }} />)}
              </div>}
              {show.type === "chips" && <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 8 }}>
                {(show.items ?? []).slice(0, 4).map(T).map((t: string, k: number) => <Pill key={k} bg="rgba(255,255,255,.12)" size={26}
                  style={{ transform: `scale(${popAt(f, at[i] + k * 4, 11, 200)})`, fontFamily: fontFor(t) }}>{t}</Pill>)}
              </div>}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// big_number: count up + chips (one can be highlighted)
const BigNumber: React.FC<SP> = ({ s, dur }) => {
  const f = useCurrentFrame();
  const target = Number(s.value ?? 0);
  const v = Math.round(interpolate(f, [0, Math.round(dur * 0.45)], [0, target], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const big = popAt(f, 0, 10, 160);
  const hiAt = Math.round(dur * 0.5);
  const chips: any[] = (s.chips ?? []).slice(0, 10);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 200, left: 0, right: 0, textAlign: "center", transform: `scale(${big})` }}>
        <div style={{ lineHeight: 1 }}><GradText size={String(target).length > 3 ? 220 : 280}>{s.prefix ?? ""}{v.toLocaleString("en-IN")}{s.suffix ?? ""}</GradText></div>
        <div style={{ fontFamily: hasDeva(s.label) ? HIND : ANTON, fontSize: 80, color: "#fff", marginTop: 10, letterSpacing: 6 }}>{s.label ?? ""}</div>
      </div>
      <div style={{ position: "absolute", top: 760, left: 60, right: 60, display: "flex", flexWrap: "wrap", gap: 20, justifyContent: "center" }}>
        {chips.map((c, i) => {
          const p = popAt(f, 4 + i * 2, 12, 200);
          const glow = c.highlight && f > hiAt ? popAt(f, hiAt, 8) : 0;
          return (
            <div key={i} style={{ ...glass, borderRadius: 999, padding: "14px 30px", display: "flex", alignItems: "center", gap: 14,
              fontFamily: fontFor(c.text), fontWeight: 800, fontSize: hasDeva(c.text) ? 46 : 38, color: "#fff",
              transform: `scale(${p * (1 + 0.22 * glow)})`, background: c.highlight && glow ? "linear-gradient(135deg, #F97316, #F472B6)" : glass.background,
              boxShadow: c.highlight && glow ? "0 0 50px #F9731699" : glass.boxShadow }}>
              {c.icon ? <span style={{ fontSize: 44 }}>{c.icon}</span> : null}{T(c.text)}{c.highlight && glow > 0.5 ? " ✓" : ""}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// devices: 1–3 phones / landscape screens with clips or images, each with a label pill
const Devices: React.FC<SP> = ({ s, dur }) => {
  const f = useCurrentFrame(); const { P } = useP();
  const items: any[] = (s.items ?? []).slice(0, 3);
  const phones = items.filter((x) => x.shape !== "landscape");
  const lands = items.filter((x) => x.shape === "landscape");
  const step = Math.round(dur / (items.length + 0.2));
  const pos = phones.length === 1 ? [{ x: 345, r: 0 }] : [{ x: 70, r: -6 }, { x: 710, r: 6 }];
  let k = 0;
  return (
    <AbsoluteFill>
      {phones.slice(0, 2).map((it, i) => {
        const p = popAt(f, (k++) * step, 12, 170);
        return (
          <div key={"p" + i} style={{ position: "absolute", left: pos[i].x, top: lands.length ? 330 : 380, transform: `translateY(${(1 - p) * 900}px) rotate(${pos[i].r}deg)` }}>
            <Phone w={lands.length ? 300 : 390}><MediaFill m={it} seed={i} /></Phone>
            <div style={{ position: "absolute", top: -40, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
              <Pill bg={it.color ?? [P.c3, RED][i % 2]} size={36}>{it.icon ?? ""} {it.label ?? ""}</Pill>
            </div>
          </div>
        );
      })}
      {lands.slice(0, 1).map((it, i) => {
        const p = popAt(f, (k++) * step, 12, 160);
        return (
          <div key={"l" + i} style={{ position: "absolute", left: 200, top: phones.length ? 760 : 520, transform: `scale(${p})` }}>
            <div style={{ width: 680, height: 382, borderRadius: 26, overflow: "hidden", border: "6px solid #05070D", boxShadow: "0 40px 90px rgba(0,0,0,.65), 0 0 0 3px rgba(255,255,255,.16)" }}>
              <MediaFill m={it} seed={2} />
            </div>
            <div style={{ position: "absolute", top: -40, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
              <Pill bg={it.color ?? "#FF0033"} size={36}>{it.icon ?? "▶"} {it.label ?? ""}</Pill>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// checks list (shared by laptop_checks + checklist)
const Checks: React.FC<{ items: string[]; dur: number; top: number; good?: boolean; size?: number }> = ({ items, dur, top, good = true, size = 54 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 110, right: 90, top, display: "flex", flexDirection: "column", gap: 18 }}>
      {items.slice(0, 5).map(T).map((c, i) => {
        const p = popAt(f, Math.round(dur * (0.12 + i * (0.66 / Math.max(1, items.length)))), 10, 220);
        return (
          <div key={i} style={{ transform: `translateX(${(1 - p) * -900}px)`, display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ width: 70, height: 70, flex: "none", borderRadius: 35, background: good ? GREEN : RED, display: "grid", placeItems: "center", fontSize: 44, color: "#fff", fontWeight: 900, fontFamily: POP }}>{good ? "✓" : "✗"}</div>
            <div style={{ fontFamily: fontFor(c), fontWeight: 900, fontSize: size, color: "#fff", textShadow: "0 6px 0 rgba(0,0,0,.5)" }}>{c}</div>
          </div>
        );
      })}
    </div>
  );
};

// laptop_checks: a screenshot on a laptop (slow zoom/pan) + a checklist
const LaptopChecks: React.FC<SP> = ({ s, dur }) => {
  const f = useCurrentFrame(); const src = useSrc(); const { P } = useP();
  const lap = popAt(f, 0, 13, 150);
  const k = interpolate(f, [0, dur], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const pan = s.pan ?? { from: [0, 0], to: [0, 0], width: 900 };
  const x = pan.from[0] + (pan.to[0] - pan.from[0]) * k, y = pan.from[1] + (pan.to[1] - pan.from[1]) * k;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 90, top: 250, transform: `scale(${0.6 + 0.4 * lap}) perspective(1600px) rotateX(${(1 - lap) * 30}deg)`, opacity: lap }}>
        <div style={{ width: 900, height: 560, borderRadius: "28px 28px 8px 8px", background: "#0B0F1C", padding: 22, border: "3px solid #2A3148" }}>
          <div style={{ width: "100%", height: "100%", borderRadius: 12, overflow: "hidden", position: "relative", background: "#0E1426" }}>
            {s.image ? <Img src={src(s.image)} style={{ position: "absolute", left: -x, top: -y, width: pan.width ?? 900 }} />
              : <div style={{ padding: 30, display: "flex", flexDirection: "column", gap: 18 }}>
                  <div style={{ fontFamily: ANTON, fontSize: 56, background: grad(P), WebkitBackgroundClip: "text", color: "transparent" }}>{s.app_name ?? "Your app"}</div>
                  {[0.9, 0.7, 0.8, 0.5].map((w, i) => <div key={i} style={{ height: 54, width: `${w * 100}%`, borderRadius: 14, background: "rgba(255,255,255,.08)", border: "2px solid rgba(255,255,255,.1)" }} />)}
                  <div style={{ height: 70, width: "60%", borderRadius: 18, background: `linear-gradient(135deg, ${P.c1}, ${P.c2}, ${P.c3})` }} />
                </div>}
          </div>
        </div>
        <div style={{ width: 1000, height: 34, marginLeft: -50, borderRadius: "0 0 30px 30px", background: "linear-gradient(#3A4260, #1C2236)" }} />
      </div>
      <Checks items={s.checks ?? []} dur={dur} top={900} />
    </AbsoluteFill>
  );
};
const Checklist: React.FC<SP> = ({ s, dur }) => {
  const p = usePop(0, 12, 170);
  return (
    <AbsoluteFill>
      {s.title ? <div style={{ position: "absolute", top: 260, left: 60, right: 60, textAlign: "center", transform: `scale(${p})` }}><GradText size={110}>{s.title}</GradText></div> : null}
      <Checks items={s.items ?? []} dur={dur} top={s.title ? 470 : 330} good={s.good !== false} size={60} />
    </AbsoluteFill>
  );
};

// stamp_card: a card (repo / product / app) + a big gradient stamp + confetti
const StampCard: React.FC<SP> = ({ s, dur }) => {
  const f = useCurrentFrame(); const { P } = useP();
  const card = popAt(f, 0, 10, 170);
  const stamp = popAt(f, Math.round(dur * 0.3), 8, 220);
  const c = s.card ?? {};
  return (
    <AbsoluteFill>
      {s.confetti !== false && Array.from({ length: 40 }).map((_, i) => {
        const t = Math.max(0, f - 4);
        const x = 540 + (rand(i) - 0.5) * 1500 * Math.min(1, t / 20);
        const y = 640 - 500 * Math.min(1, t / 14) + t * t * 0.9 * rand(i + 9);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 18, height: 30, borderRadius: 4,
          background: [P.c1, P.c2, P.c3, P.accent, GREEN][i % 5], transform: `rotate(${t * 20 * (rand(i + 3) - 0.5)}deg)`, opacity: interpolate(t, [30, 50], [1, 0], clamp) }} />;
      })}
      <div style={{ position: "absolute", left: 90, right: 90, top: 320, ...glass, padding: 50, transform: `scale(${card})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontFamily: fontFor(c.title), fontWeight: 800, fontSize: 44, color: "#93C5FD" }}>
          <span style={{ fontSize: 56 }}>{c.icon ?? "📦"}</span>{c.title ?? ""}{c.badge ? <Pill bg="rgba(255,255,255,.1)" fg="#CBD5E1" size={28}>{c.badge}</Pill> : null}
        </div>
        {c.desc ? <div style={{ fontFamily: fontFor(c.desc), fontWeight: 600, fontSize: 34, color: "#CBD5E1", marginTop: 20, lineHeight: 1.4 }}>{c.desc}</div> : null}
        {c.meta?.length ? <div style={{ display: "flex", gap: 18, marginTop: 30, fontFamily: POP, fontWeight: 800, fontSize: 32, color: "#E2E8F0", flexWrap: "wrap" }}>
          {c.meta.slice(0, 4).map(T).map((m: string, i: number) => <span key={i}>{m}</span>)}</div> : null}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 820, textAlign: "center", transform: `scale(${stamp}) rotate(-4deg)` }}>
        <GradText size={String(s.stamp ?? "").length > 12 ? 130 : 170}>{s.stamp ?? ""}</GradText>
      </div>
    </AbsoluteFill>
  );
};

// comment_cta: keyword typed in a comment box → posted → DM arrives → follow button
const CommentCta: React.FC<SP> = ({ s, dur }) => {
  const f = useCurrentFrame(); const { P, keyword } = useP();
  const KEY = String(s.keyword ?? keyword ?? "LINK");
  const n = Math.floor(interpolate(f, [Math.round(dur * 0.1), Math.round(dur * 0.3)], [0, KEY.length], clamp));
  const sent = popAt(f, Math.round(dur * 0.36), 11, 200);
  const dm = popAt(f, Math.round(dur * 0.5), 11, 180);
  const fol = popAt(f, Math.round(dur * 0.66), 8, 200);
  const box = popAt(f, 0, 12, 170);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 230, left: 0, right: 0, textAlign: "center", transform: `scale(${box})` }}>
        <div style={{ fontFamily: ANTON, fontSize: 92, color: "#fff", ...Outline, WebkitTextStroke: "6px #000" }}>{s.heading ?? "COMMENT 👇"}</div>
      </div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 390, ...glass, borderRadius: 999, height: 130, display: "flex", alignItems: "center", gap: 22, padding: "0 30px",
        transform: `scale(${box}) translateY(${sent * -60}px)`, opacity: Math.max(0, 1 - sent * 2) }}>
        <div style={{ width: 82, height: 82, borderRadius: 41, background: grad(P) }} />
        <div style={{ flex: 1, fontFamily: POP, fontWeight: 900, fontSize: 62, color: "#fff" }}>
          {KEY.slice(0, n)}<span style={{ display: "inline-block", width: 5, height: 60, background: P.c1, marginLeft: 6, verticalAlign: "middle", opacity: Math.floor(f / 8) % 2 ? 0 : 1 }} />
        </div>
        <div style={{ fontFamily: POP, fontWeight: 900, fontSize: 40, color: P.c1 }}>Post</div>
      </div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 390, display: "flex", gap: 22, alignItems: "center", opacity: sent, transform: `translateY(${(1 - sent) * 40}px)` }}>
        <div style={{ width: 92, height: 92, borderRadius: 46, background: grad(P), flex: "none" }} />
        <div>
          <div style={{ fontFamily: POP, fontWeight: 800, fontSize: 32, color: "#94A3B8" }}>you · just now</div>
          <div style={{ fontFamily: ANTON, fontSize: KEY.length > 10 ? 80 : 96, color: P.accent, ...Outline, WebkitTextStroke: "6px #000" }}>{KEY}</div>
        </div>
        <div style={{ marginLeft: "auto", fontSize: 60, transform: `scale(${1 + 0.3 * Math.sin(Math.max(0, f - 40) / 4) * sent})` }}>❤️</div>
      </div>
      {s.dm !== false && <div style={{ position: "absolute", left: 90, right: 90, top: 680, ...glass, background: "rgba(20,24,40,.92)", padding: "28px 34px",
        display: "flex", alignItems: "center", gap: 24, transform: `translateY(${(1 - dm) * -300}px)`, opacity: dm }}>
        <div style={{ fontSize: 70 }}>📩</div>
        <div>
          <div style={{ fontFamily: POP, fontWeight: 800, fontSize: 32, color: "#94A3B8" }}>{s.dm_title ?? "New message"}</div>
          <div style={{ fontFamily: fontFor(s.dm_text), fontWeight: 900, fontSize: 44, color: "#fff" }}>{s.dm_text ?? "Here's the link 🔗"}</div>
        </div>
      </div>}
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, display: "flex", justifyContent: "center", transform: `scale(${fol * (1 + 0.05 * Math.sin(f / 4))})` }}>
        <div style={{ position: "relative" }}>
          <Pill bg={`linear-gradient(135deg, ${P.c1}, ${P.c2}, ${P.c3})`} size={74}>{s.follow ?? "➕ FOLLOW"}</Pill>
          <div style={{ position: "absolute", right: -40, bottom: -80, fontSize: 100, transform: `translateY(${Math.abs(Math.sin(f / 6)) * -24}px)` }}>👆</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// statement: 1–3 big lines (*word* = accent), optional emoji
const Statement: React.FC<SP> = ({ s }) => {
  const f = useCurrentFrame(); const { P } = useP();
  const lines: string[] = (s.lines ?? []).slice(0, 3).map(T);
  const size = s.size ?? 130;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 640 - 380 }}>
      <div style={{ position: "absolute", top: 300, left: 50, right: 50, textAlign: "center" }}>
        {s.emoji ? <div style={{ fontSize: 180, transform: `scale(${popAt(f, 0, 8, 200)}) rotate(${Math.sin(f / 10) * 6}deg)` }}>{s.emoji}</div> : null}
        {lines.map((l, i) => {
          const p = popAt(f, 3 + i * 5, 10, 200);
          return <div key={i} style={{ fontFamily: hasDeva(l) ? HIND : ANTON, fontWeight: hasDeva(l) ? 700 : 400, fontSize: size, lineHeight: 1.1, color: "#fff",
            textTransform: "uppercase", ...Outline, transform: `translateY(${(1 - p) * 80}px) scale(${0.6 + 0.4 * p})`, opacity: Math.min(1, p * 1.5) }}>
            <Rich text={l} hl={P.accent} /></div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

// versus: before (grey ✗) vs after (glowing ✓)
const Versus: React.FC<SP> = ({ s, dur }) => {
  const f = useCurrentFrame(); const { P } = useP();
  const a = s.a ?? {}, b = s.b ?? {};
  const pa = popAt(f, 0, 12, 170), pb = popAt(f, Math.round(dur * 0.35), 10, 180), vs = popAt(f, Math.round(dur * 0.22), 8, 220);
  const card = (x: any, good: boolean, p: number, top: number) => (
    <div style={{ position: "absolute", left: 80, right: 80, top, height: 330, ...glass, padding: "30px 40px", display: "flex", alignItems: "center", gap: 30,
      transform: `translateX(${(1 - p) * (good ? 900 : -900)}px)`, background: good ? `linear-gradient(135deg, ${P.c2}cc, ${P.c3}99)` : "rgba(255,255,255,.06)",
      boxShadow: good ? `0 0 70px ${P.c2}77` : glass.boxShadow, filter: good ? "none" : "grayscale(.7)" }}>
      <div style={{ fontSize: 120 }}>{x.icon ?? (good ? "🚀" : "😩")}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: hasDeva(x.title) ? HIND : ANTON, fontSize: 70, color: "#fff", lineHeight: 1.05 }}>{x.title ?? ""}</div>
        <div style={{ fontFamily: fontFor(x.sub), fontWeight: 700, fontSize: 34, color: good ? "#fff" : "#94A3B8", marginTop: 8 }}>{x.sub ?? ""}</div>
      </div>
      <div style={{ position: "absolute", right: 24, top: 20, width: 70, height: 70, borderRadius: 35, background: good ? GREEN : RED, display: "grid", placeItems: "center", color: "#fff", fontSize: 42, fontWeight: 900, fontFamily: POP }}>{good ? "✓" : "✗"}</div>
    </div>
  );
  return (
    <AbsoluteFill>
      {card(a, false, pa, 260)}
      {card(b, true, pb, 720)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 590, display: "flex", justifyContent: "center", transform: `scale(${vs})` }}>
        <div style={{ width: 150, height: 150, borderRadius: 75, background: P.accent, display: "grid", placeItems: "center", fontFamily: ANTON, fontSize: 70, color: "#000",
          border: "8px solid #000" }}>{s.mid ?? "VS"}</div>
      </div>
    </AbsoluteFill>
  );
};

const RENDER: Record<string, React.FC<SP>> = {
  price_slash: PriceSlash, type_generate: TypeGenerate, pipeline: Pipeline, big_number: BigNumber, devices: Devices,
  laptop_checks: LaptopChecks, stamp_card: StampCard, comment_cta: CommentCta, statement: Statement, versus: Versus, checklist: Checklist,
};

// sound effects per kind (frames relative to the scene start; d = scene length)
function sfxFor(kind: string, s: Scene, d: number, marks: number[]): { at: number; file: string; vol: number }[] {
  const at = (k: number) => Math.round(d * k);
  switch (kind) {
    case "price_slash": { const c = at(s.cut ?? 0.5); return [...(s.items ?? []).slice(0, 5).map((_: any, k: number) => ({ at: 2 + k * 4, file: "pop", vol: 0.35 })),
      { at: c - 3, file: "whoosh", vol: 0.6 }, { at: c + 2, file: "impact", vol: 0.8 }]; }
    case "type_generate": { const out = []; for (let k = 4; k < at(0.38); k += 3) out.push({ at: k, file: "tick", vol: 0.3 });
      return [...out, { at: at(0.45), file: "pop", vol: 0.6 }, { at: at(0.68), file: "ding", vol: 0.45 }]; }
    case "pipeline": { const n = (s.steps ?? []).length || 1;
      return Array.from({ length: n }).map((_, i) => ({ at: (marks.length === n ? marks[i] : Math.round((d * 0.85 * i) / n)) + 2, file: "pop", vol: 0.5 })); }
    case "big_number": return [{ at: 2, file: "rise", vol: 0.35 }, { at: at(0.5), file: "ding", vol: 0.45 }];
    case "devices": return (s.items ?? []).slice(0, 3).map((_: any, k: number) => ({ at: Math.round(d / ((s.items?.length ?? 1) + 0.2)) * k + 2, file: "pop", vol: 0.5 }));
    case "laptop_checks": case "checklist": { const items = (kind === "checklist" ? s.items : s.checks) ?? [];
      return items.slice(0, 5).map((_: any, i: number) => ({ at: at(0.12 + i * (0.66 / Math.max(1, items.length))) + 2, file: "ding", vol: 0.35 })); }
    case "stamp_card": return [{ at: 3, file: "impact", vol: 0.6 }, { at: at(0.3), file: "ding", vol: 0.4 }];
    case "comment_cta": { const out = []; for (let k = at(0.1); k < at(0.3); k += 4) out.push({ at: k, file: "tick", vol: 0.35 });
      return [...out, { at: at(0.36), file: "pop", vol: 0.6 }, { at: at(0.5), file: "notify", vol: 0.6 }, { at: at(0.66), file: "impact", vol: 0.45 }]; }
    case "statement": return [{ at: 2, file: "impact", vol: 0.55 }];
    case "versus": return [{ at: 2, file: "whoosh", vol: 0.4 }, { at: at(0.22), file: "impact", vol: 0.6 }, { at: at(0.35), file: "ding", vol: 0.4 }];
    default: return [];
  }
}

// ---------------------------------------------------------------- the reel
export const PromoReel: React.FC<PromoProps> = (props) => {
  const { fps, durationInFrames } = useVideoConfig();
  const f = useCurrentFrame();
  const th = props.theme ?? {};
  const P: Pal = { ...(PALETTES[th.palette ?? "studio"] ?? PALETTES.studio), ...(th.colors ?? {}) } as Pal;
  const L = props.timeline?.lines ?? [];
  const sceneOf = (id: string) => props.lines.find((x) => x.id === id)?.scene ?? id;
  const groups: { scene: string; lines: Line[] }[] = [];
  L.forEach((l) => {
    const s = sceneOf(l.id);
    if (groups.length && groups[groups.length - 1].scene === s) groups[groups.length - 1].lines.push(l);
    else groups.push({ scene: s, lines: [l] });
  });
  const scenes = groups.map((g, i) => {
    const from = i === 0 ? 0 : Math.round((g.lines[0].start - 0.1) * fps);
    const to = i < groups.length - 1 ? Math.round((groups[i + 1].lines[0].start - 0.1) * fps) : durationInFrames;
    return { id: g.scene, from, dur: Math.max(1, to - from), marks: g.lines.map((l) => Math.round(l.start * fps) - from) };
  });
  const sfx = scenes.flatMap((s, i) => {
    const sc = props.scenes[s.id] ?? { kind: "" };
    const ev = sfxFor(sc.kind, sc, s.dur, s.marks).map((e) => ({ ...e, at: e.at + s.from }));
    return i > 0 ? [{ at: s.from - 4, file: "whoosh", vol: 0.45 }, ...ev] : ev;
  });
  return (
    <Ctx.Provider value={{ P, base: props.base, keyword: props.keyword ?? "" }}>
      <AbsoluteFill style={{ background: P.bg }}>
        <Bg />
        {scenes.map((s) => {
          const sc = props.scenes[s.id];
          const C = sc ? RENDER[sc.kind] : undefined;
          const punch = interpolate(f - s.from, [0, 8], [1.06, 1], clamp);
          return (
            <Sequence key={s.id + s.from} from={s.from} durationInFrames={s.dur}>
              <AbsoluteFill style={{ transform: `scale(${punch})` }}>{C ? <C s={sc} dur={s.dur} marks={s.marks} /> : null}</AbsoluteFill>
            </Sequence>
          );
        })}
        <TopBar badge={th.badge} icon={th.badge_icon} rec={th.rec !== false} />
        <Captions timeline={props.timeline} lines={props.lines} />
        {th.wave !== false && <VoiceWave lines={L} />}
        {scenes.slice(1).map((s) => (
          <Sequence key={"flash" + s.from} from={s.from} durationInFrames={5}>
            <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f - s.from, [0, 4], [0.35, 0], clamp) }} />
          </Sequence>
        ))}
        {props.audio ? <Audio src={staticFile(props.audio)} /> : null}
        {sfx.filter((x) => x.at >= 0).map((x, i) => (
          <Sequence key={"sfx" + i} from={x.at} durationInFrames={30}><Audio src={staticFile(`promo/sfx/${x.file}.wav`)} volume={x.vol} /></Sequence>
        ))}
      </AbsoluteFill>
    </Ctx.Provider>
  );
};
