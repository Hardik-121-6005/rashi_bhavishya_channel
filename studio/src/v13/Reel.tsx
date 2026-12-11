// Reel 13: "HC-Narrator — type a topic, get a full narrated video, free" — Hindi teacher voice, Hinglish captions, 1080×1920.
// Style "Narrator Studio": deep navy, cyan→indigo→pink gradient, glass cards, a live sound-wave that follows the voice,
// and REAL output of HC-Narrator (dashboard, generated images and videos) on screen.
// Timed from props.timeline (make_reel_voice.py); consecutive lines that share a `scene` form one scene.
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

const C = { bg: "#060A18", cyan: "#22D3EE", indigo: "#818CF8", pink: "#F472B6", yellow: "#FFE14D", green: "#22C55E", red: "#FF2D55", white: "#FFFFFF" };
const GRAD = `linear-gradient(90deg, ${C.cyan}, ${C.indigo}, ${C.pink})`;
const v13 = (f: string) => staticFile(`v13/${f}`);

type Line = { id: string; start: number; end: number };
type Props = { timeline: { lines: Line[]; total: number }; script: { lines: { id: string; cap: string; scene: string }[] } };

export const calcReel13 = ({ props }: { props: Props }) => ({ durationInFrames: Math.ceil((props.timeline?.total ?? 1) * 30) });

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const rand = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const usePop = (delay = 0, damping = 12, stiffness = 170) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping, stiffness } });
};
const Outline: React.CSSProperties = { WebkitTextStroke: "10px #000", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,.55)" };
const glass: React.CSSProperties = { background: "rgba(255,255,255,.07)", border: "2px solid rgba(255,255,255,.14)", borderRadius: 34,
  boxShadow: "0 30px 80px rgba(0,0,0,.45)", backdropFilter: "blur(14px)" };
const GradText: React.FC<{ size: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ size, children, style }) => (
  <span style={{ fontFamily: ANTON, fontSize: size, background: GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
    letterSpacing: 1, filter: "drop-shadow(0 10px 30px rgba(129,140,248,.45))", ...style }}>{children}</span>
);

// ---------------------------------------------------------------- background
const Bg: React.FC = () => {
  const f = useCurrentFrame(); const a = f / 100;
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      <div style={{ position: "absolute", width: 1300, height: 1300, borderRadius: "50%", left: -500 + Math.sin(a) * 140, top: -420 + Math.cos(a * 0.8) * 100,
        background: `radial-gradient(circle, ${C.indigo}55 0%, transparent 62%)` }} />
      <div style={{ position: "absolute", width: 1200, height: 1200, borderRadius: "50%", right: -520 + Math.cos(a * 0.7) * 120, top: 520 + Math.sin(a * 0.9) * 150,
        background: `radial-gradient(circle, ${C.cyan}38 0%, transparent 62%)` }} />
      <div style={{ position: "absolute", width: 1100, height: 1100, borderRadius: "50%", left: -100 + Math.sin(a * 1.2) * 90, bottom: -650,
        background: `radial-gradient(circle, ${C.pink}33 0%, transparent 62%)` }} />
      {/* soft dotted grid drifting up */}
      <AbsoluteFill style={{ opacity: 0.12, backgroundImage: "radial-gradient(#fff 2px, transparent 2.5px)", backgroundSize: "60px 60px",
        backgroundPosition: `0 ${-(f * 0.8) % 60}px` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,.7) 100%)" }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- top bar + voice wave
const TopBar: React.FC = () => {
  const f = useCurrentFrame(); const p = usePop(0, 14, 140);
  return (
    <div style={{ position: "absolute", top: 70, left: 60, right: 60, display: "flex", justifyContent: "space-between", alignItems: "center",
      opacity: p, transform: `translateY(${(1 - p) * -40}px)` }}>
      <div style={{ ...glass, borderRadius: 999, padding: "14px 30px", display: "flex", alignItems: "center", gap: 14, fontFamily: POP, fontWeight: 800, fontSize: 34, color: "#fff" }}>
        <span style={{ fontSize: 38 }}>🎙️</span> FREE AI <span style={{ background: GRAD, WebkitBackgroundClip: "text", color: "transparent" }}>NARRATOR</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: POP, fontWeight: 800, fontSize: 30, color: "#FDA4AF" }}>
        <div style={{ width: 24, height: 24, borderRadius: 12, background: C.red, opacity: Math.floor(f / 18) % 2 ? 0.25 : 1, boxShadow: `0 0 18px ${C.red}` }} /> REC
      </div>
    </div>
  );
};

const VoiceWave: React.FC<{ lines: Line[] }> = ({ lines }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const speaking = lines.some((l) => t >= l.start && t <= l.end);
  const n = 46;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1660, height: 170, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      {Array.from({ length: n }).map((_, i) => {
        const centre = 1 - Math.abs(i - n / 2) / (n / 2);
        const wob = 0.5 + 0.5 * Math.sin(f * (0.35 + rand(i) * 0.5) + i);
        const h = speaking ? 18 + (40 + 110 * centre) * (0.35 + 0.65 * wob * rand(i + Math.floor(f / 3))) : 10 + 8 * wob;
        return <div key={i} style={{ width: 12, height: h, borderRadius: 6, background: GRAD, backgroundSize: `${n * 21}px 100%`,
          backgroundPosition: `${-i * 21}px 0`, opacity: 0.85 }} />;
      })}
    </div>
  );
};

// ---------------------------------------------------------------- captions (Hinglish, word by word)
type Word = { w: string; hl: boolean; at: number };
function words(cap: string, start: number, end: number): Word[] {
  const raw = cap.split(/\s+/).filter(Boolean);
  let hl = false;
  const toks = raw.map((r) => {
    if (r.startsWith("*") || r.startsWith("\"*")) hl = true;
    const on = hl;
    if (r.replace(/[!?.,—"]+$/, "").endsWith("*")) hl = false;
    return { w: r.replace(/\*/g, ""), hl: on };
  }).filter((t) => t.w !== "—" && t.w !== "→" && t.w !== "·");
  const weight = toks.map((t) => t.w.length + 2);
  const total = weight.reduce((a, b) => a + b, 0);
  const dur = Math.max(0.3, end - start - 0.15);
  let acc = 0;
  return toks.map((t, i) => { const at = start + (dur * acc) / total; acc += weight[i]; return { ...t, at }; });
}
function chunks(ws: Word[]) {
  const out: Word[][] = []; let cur: Word[] = [];
  for (const w of ws) {
    if (cur.length && (cur.length >= 3 || cur.reduce((a, x) => a + x.w.length, 0) + w.w.length > 16)) { out.push(cur); cur = []; }
    cur.push(w);
    if (/[!?.,]$/.test(w.w) && cur.length >= 2) { out.push(cur); cur = []; }
  }
  if (cur.length) out.push(cur);
  return out;
}
const Captions: React.FC<Props> = ({ timeline, script }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const lines = timeline.lines;
  const i = lines.findIndex((l, k) => t >= l.start - 0.05 && (k === lines.length - 1 || t < lines[k + 1].start - 0.05));
  if (i < 0) return null;
  const l = lines[i];
  const cap = script.lines.find((x) => x.id === l.id)?.cap ?? "";
  const cs = chunks(words(cap, l.start, l.end));
  let ci = 0;
  cs.forEach((c, k) => { if (t >= c[0].at - 0.02) ci = k; });
  const chunk = cs[ci];
  const enter = spring({ frame: f - Math.round(chunk[0].at * fps), fps, config: { damping: 14, stiffness: 220 } });
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1300, display: "flex", flexWrap: "wrap", justifyContent: "center",
      gap: "4px 34px", transform: `scale(${0.85 + 0.15 * enter})` }}>
      {chunk.map((w, k) => {
        const shown = t >= w.at - 0.02;
        const p = spring({ frame: f - Math.round(w.at * fps), fps, config: { damping: 10, stiffness: 260 } });
        const active = shown && (k === chunk.length - 1 || t < chunk[k + 1].at);
        return (
          <span key={k} style={{ fontFamily: ANTON, fontSize: 100, lineHeight: 1.08, textTransform: "uppercase", letterSpacing: 1,
            color: w.hl ? C.yellow : C.white, opacity: shown ? 1 : 0, ...Outline,
            transform: `translateY(${(1 - p) * 30}px) scale(${shown ? 0.7 + 0.3 * p + (active ? 0.08 : 0) : 0.7})`,
            display: "inline-block", filter: active && w.hl ? `drop-shadow(0 0 22px ${C.yellow}aa)` : "none" }}>{w.w}</span>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- frames
const Phone: React.FC<{ w: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ w, children, style }) => (
  <div style={{ width: w, height: w * 16 / 9, borderRadius: w * 0.12, padding: w * 0.03, background: "#05070D",
    boxShadow: "0 40px 90px rgba(0,0,0,.65), 0 0 0 3px rgba(255,255,255,.16)", ...style }}>
    <div style={{ width: "100%", height: "100%", borderRadius: w * 0.095, overflow: "hidden", position: "relative", background: "#000" }}>{children}</div>
  </div>
);
const Clip: React.FC<{ name: string; startFrom?: number }> = ({ name, startFrom = 0 }) => (
  <OffthreadVideo src={v13(`${name}.mp4`)} muted startFrom={startFrom} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
);
const Pill: React.FC<{ bg: string; fg?: string; children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ bg, fg = "#fff", children, size = 40, style }) => (
  <div style={{ background: bg, color: fg, fontFamily: POP, fontWeight: 800, fontSize: size, padding: `${size * 0.35}px ${size * 0.7}px`, borderRadius: 999,
    display: "inline-flex", alignItems: "center", gap: 12, boxShadow: "0 12px 30px rgba(0,0,0,.4)", whiteSpace: "nowrap", ...style }}>{children}</div>
);

// ---------------------------------------------------------------- scenes
// 1. HOOK — four "monthly subscription" cards get slashed → ₹0
const TOOLS = [{ e: "✍️", t: "Script AI" }, { e: "🖼️", t: "Image AI" }, { e: "🎙️", t: "Voiceover AI" }, { e: "🎬", t: "Video editor" }];
const Hook: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const cut = Math.round(dur * 0.5);
  const slash = interpolate(f, [cut - 5, cut + 3], [0, 1], clamp);
  const zero = usePop(cut + 2, 7, 200);
  const shake = f > cut && f < cut + 10 ? Math.sin(f * 3) * 14 : 0;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 110, right: 110, top: 270, display: "flex", flexDirection: "column", gap: 26, transform: `translateX(${shake}px)` }}>
        {TOOLS.map((tl, i) => {
          const p = usePop(2 + i * 4, 12, 190);
          return (
            <div key={i} style={{ ...glass, height: 170, display: "flex", alignItems: "center", gap: 28, padding: "0 40px",
              transform: `translateX(${(1 - p) * (i % 2 ? 700 : -700)}px) rotate(${(1 - p) * 8}deg)`, opacity: 1 - slash * 0.55 }}>
              <div style={{ fontSize: 80 }}>{tl.e}</div>
              <div style={{ flex: 1, fontFamily: POP, fontWeight: 800, fontSize: 54, color: "#fff" }}>{tl.t}</div>
              <Pill bg="rgba(255,45,85,.22)" fg="#FFB4C4" size={38}>💸 /month</Pill>
            </div>
          );
        })}
      </div>
      {/* red slash */}
      <div style={{ position: "absolute", left: 60, top: 640, width: 960 * slash, height: 34, borderRadius: 17, background: C.red,
        transform: "rotate(-24deg)", transformOrigin: "left center", boxShadow: `0 0 40px ${C.red}` }} />
      {/* ₹0 stamp */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 380, display: "grid", placeItems: "center",
        transform: `scale(${zero * 1.0 + (1 - zero) * 3}) rotate(${-8 + (1 - zero) * 20}deg)`, opacity: zero }}>
        <div style={{ padding: "10px 70px", borderRadius: 50, border: `14px solid ${C.green}`, background: "rgba(6,10,24,.82)",
          boxShadow: `0 0 80px ${C.green}88` }}>
          <span style={{ fontFamily: ANTON, fontSize: 330, color: C.green, lineHeight: 1.05 }}>₹0</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 2. PROMISE — type a topic, press execute, the real generated video pops out
const TOPIC = "How honey bees make honey";
const PromiseScene: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const typeEnd = Math.round(dur * 0.38);
  const n = Math.floor(interpolate(f, [4, typeEnd], [0, TOPIC.length], clamp));
  const press = Math.round(dur * 0.45);
  const btn = f >= press && f < press + 6 ? 0.92 : 1;
  const prog = interpolate(f, [press + 2, Math.round(dur * 0.7)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const out = usePop(Math.round(dur * 0.68), 11, 150);
  const card = usePop(0, 13, 160);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 80, right: 80, top: 250, ...glass, padding: 44, transform: `scale(${0.7 + 0.3 * card}) translateY(${out * -40}px)`, opacity: 1 - out * 0.25 }}>
        <div style={{ fontFamily: POP, fontWeight: 800, fontSize: 36, color: "#CBD5E1", marginBottom: 18 }}>✏️ Main Topic</div>
        <div style={{ height: 120, borderRadius: 22, background: "rgba(0,0,0,.35)", border: `3px solid ${C.indigo}`, display: "flex", alignItems: "center",
          padding: "0 30px", fontFamily: POP, fontWeight: 800, fontSize: 48, color: "#fff" }}>
          {TOPIC.slice(0, n)}<span style={{ width: 5, height: 60, background: C.cyan, marginLeft: 6, opacity: Math.floor(f / 8) % 2 ? 0 : 1 }} />
        </div>
        <div style={{ marginTop: 30, height: 112, borderRadius: 24, background: "linear-gradient(135deg,#3B82F6,#8B5CF6,#EC4899)", display: "grid", placeItems: "center",
          fontFamily: POP, fontWeight: 900, fontSize: 46, color: "#fff", transform: `scale(${btn})`, boxShadow: "0 14px 40px rgba(59,130,246,.45)" }}>🚀 EXECUTE PRODUCTION</div>
        <div style={{ marginTop: 28, height: 26, borderRadius: 13, background: "rgba(255,255,255,.12)", overflow: "hidden" }}>
          <div style={{ width: `${prog * 100}%`, height: "100%", background: GRAD }} />
        </div>
        <div style={{ marginTop: 12, fontFamily: POP, fontWeight: 600, fontSize: 30, color: "#94A3B8" }}>
          {prog < 0.25 ? "📝 Writing script…" : prog < 0.5 ? "🖼️ Creating visuals…" : prog < 0.8 ? "🎙️ Recording voice…" : prog < 1 ? "🎬 Editing video…" : "✅ Video ready!"}
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 520, display: "flex", justifyContent: "center",
        transform: `translateY(${(1 - out) * 900}px) rotate(${(1 - out) * 12}deg)`, opacity: out > 0.01 ? 1 : 0 }}>
        <Phone w={400}><Clip name="clip_hindi" /></Phone>
        <div style={{ position: "absolute", top: -26, left: 640 }}><Pill bg={C.green} size={36}>MP4 ✓</Pill></div>
      </div>
    </AbsoluteFill>
  );
};

// 3. PIPELINE — Script → Visuals → Voice → Edit, each node lights up on its word, with real artifacts
// first lines of the real Hindi script HC-Narrator wrote for "How honey bees make honey"
const SCRIPT_LINES = ["फूलों से अमृत तक", "मधुमक्खियाँ फूलों से मीठा,", "पानी से भरपूर मकरंद…"];
const Pipeline: React.FC<{ dur: number; marks: number[] }> = ({ dur, marks }) => {
  const f = useCurrentFrame();
  const m0 = 0, m2 = marks[1] ?? Math.round(dur / 2);
  const at = [m0 + 2, Math.round(m0 + (m2 - m0) * 0.5), m2, Math.round(m2 + (dur - m2) * 0.5)];
  const node = (i: number) => spring({ frame: f - at[i], fps: 30, config: { damping: 12, stiffness: 180 } });
  const nodes = [
    { e: "✍️", t: "SCRIPT", c: C.cyan }, { e: "🖼️", t: "VISUALS", c: C.indigo }, { e: "🎙️", t: "VOICE", c: C.pink }, { e: "🎬", t: "EDIT", c: C.yellow },
  ];
  const lineFill = interpolate(f, [at[0], at[3] + 8], [0, 1], clamp);
  return (
    <AbsoluteFill>
      {/* connector */}
      <div style={{ position: "absolute", left: 158, top: 300, width: 10, height: 860, borderRadius: 5, background: "rgba(255,255,255,.12)" }}>
        <div style={{ width: "100%", height: `${lineFill * 100}%`, borderRadius: 5, background: `linear-gradient(${C.cyan}, ${C.indigo}, ${C.pink}, ${C.yellow})` }} />
      </div>
      {nodes.map((nd, i) => {
        const p = node(i);
        const y = 250 + i * 235;
        const on = f >= at[i];
        return (
          <div key={i} style={{ position: "absolute", left: 80, right: 70, top: y, height: 200, display: "flex", alignItems: "center", gap: 30,
            opacity: 0.35 + 0.65 * Math.min(1, p), transform: `translateX(${(1 - Math.min(1, p)) * 60}px)` }}>
            <div style={{ width: 170, height: 170, flex: "none", borderRadius: 48, display: "grid", placeItems: "center", fontSize: 80,
              background: on ? `linear-gradient(135deg, ${nd.c}, #1E1B4B)` : "rgba(255,255,255,.08)", transform: `scale(${0.8 + 0.2 * Math.min(1.1, p)})`,
              boxShadow: on ? `0 0 50px ${nd.c}88` : "none", border: "2px solid rgba(255,255,255,.18)" }}>{nd.e}</div>
            <div style={{ flex: 1, ...glass, height: 180, padding: "18px 28px", overflow: "hidden", position: "relative" }}>
              <div style={{ fontFamily: ANTON, fontSize: 50, color: nd.c, letterSpacing: 2 }}>{nd.t} {on && f > at[i] + 14 ? "✓" : ""}</div>
              {i === 0 && SCRIPT_LINES.map((s, k) => (
                <div key={k} style={{ fontFamily: HIND, fontSize: 30, color: "#E2E8F0", lineHeight: 1.25,
                  opacity: interpolate(f, [at[0] + k * 6, at[0] + k * 6 + 6], [0, 1], clamp) }}>{s}</div>
              ))}
              {i === 1 && <div style={{ display: "flex", gap: 14, marginTop: 6 }}>
                {["ai_bee1.png", "photo_bee2.png", "ai_bee3.png", "ai_pyr2.png"].map((src, k) => {
                  const q = spring({ frame: f - at[1] - k * 4, fps: 30, config: { damping: 11, stiffness: 200 } });
                  return <Img key={k} src={v13(src)} style={{ width: 130, height: 96, objectFit: "cover", borderRadius: 14, transform: `scale(${q})`,
                    border: "2px solid rgba(255,255,255,.3)" }} />;
                })}
              </div>}
              {i === 2 && <div style={{ display: "flex", alignItems: "center", gap: 7, height: 96 }}>
                {Array.from({ length: 30 }).map((_, k) => <div key={k} style={{ width: 10, borderRadius: 5, background: C.pink,
                  height: on ? 14 + 70 * rand(k + Math.floor(f / 2)) : 10 }} />)}
              </div>}
              {i === 3 && <div style={{ display: "flex", gap: 8, marginTop: 6, alignItems: "center" }}>
                {["ai_bee1.png", "photo_bee2.png", "ai_bee3.png"].map((src, k) => (
                  <div key={k} style={{ width: 150, height: 92, borderTop: "8px dashed #000", borderBottom: "8px dashed #000", background: "#111", overflow: "hidden" }}>
                    <Img src={v13(src)} style={{ width: "100%", height: "100%", objectFit: "cover",
                      transform: `scale(${1 + 0.15 * interpolate(f, [at[3], at[3] + 60], [0, 1], clamp)})` }} />
                  </div>
                ))}
                <Pill bg={C.green} size={30} style={{ marginLeft: 6, transform: `scale(${spring({ frame: f - at[3] - 14, fps: 30, config: { damping: 9 } })})` }}>MP4</Pill>
              </div>}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// 4. VOICES — count up to 54, nine languages, Hindi highlighted
const LANGS = [["🇺🇸", "English"], ["🇬🇧", "British"], ["🇮🇳", "हिंदी"], ["🇪🇸", "Español"], ["🇫🇷", "Français"], ["🇮🇹", "Italiano"], ["🇧🇷", "Português"], ["🇯🇵", "日本語"], ["🇨🇳", "中文"]];
const Voices: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const n = Math.round(interpolate(f, [0, Math.round(dur * 0.45)], [0, 54], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const big = usePop(0, 10, 160);
  const hiAt = Math.round(dur * 0.5);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 200, left: 0, right: 0, textAlign: "center", transform: `scale(${big})` }}>
        <div style={{ lineHeight: 1 }}><GradText size={280} style={{ lineHeight: 1 }}>{n}</GradText></div>
        <div style={{ fontFamily: ANTON, fontSize: 80, color: "#fff", marginTop: 10, letterSpacing: 6 }}>FREE VOICES</div>
      </div>
      <div style={{ position: "absolute", top: 760, left: 60, right: 60, display: "flex", flexWrap: "wrap", gap: 20, justifyContent: "center" }}>
        {LANGS.map(([fl, name], i) => {
          const p = usePop(4 + i * 2, 12, 200);
          const hi = name === "हिंदी";
          const glow = hi && f > hiAt ? spring({ frame: f - hiAt, fps: 30, config: { damping: 8 } }) : 0;
          return (
            <div key={i} style={{ ...glass, borderRadius: 999, padding: "14px 30px", display: "flex", alignItems: "center", gap: 14,
              fontFamily: hi ? HIND : POP, fontWeight: 800, fontSize: hi ? 46 : 38, color: "#fff",
              transform: `scale(${p * (1 + 0.22 * glow)})`, background: hi && glow ? `linear-gradient(135deg, #F97316, ${C.pink})` : glass.background,
              boxShadow: hi && glow ? "0 0 50px #F9731699" : glass.boxShadow, zIndex: hi ? 2 : 1 }}>
              <span style={{ fontSize: 44 }}>{fl}</span>{name}{hi && glow > 0.5 ? " ✓" : ""}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// 5. FORMATS — Reels, Shorts, YouTube with real generated videos
const Formats: React.FC<{ dur: number }> = ({ dur }) => {
  const step = Math.round(dur / 3.2);
  const items = [
    { k: "Reels", icon: "📸", c: C.pink, clip: "clip_hindi", w: 300, x: 70, y: 330, r: -6 },
    { k: "Shorts", icon: "▶️", c: C.red, clip: "clip_pyramid", w: 300, x: 710, y: 330, r: 6 },
  ];
  const yt = usePop(step * 2, 12, 160);
  return (
    <AbsoluteFill>
      {items.map((it, i) => {
        const p = usePop(i * step, 12, 170);
        return (
          <div key={i} style={{ position: "absolute", left: it.x, top: it.y, transform: `translateY(${(1 - p) * 900}px) rotate(${it.r}deg)` }}>
            <Phone w={it.w}><Clip name={it.clip} startFrom={i * 40} /></Phone>
            <div style={{ position: "absolute", top: -40, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
              <Pill bg={it.c} size={36}>{it.icon} {it.k}</Pill>
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 200, top: 760, transform: `scale(${yt})` }}>
        <div style={{ width: 680, height: 382, borderRadius: 26, overflow: "hidden", border: "6px solid #05070D", boxShadow: "0 40px 90px rgba(0,0,0,.65), 0 0 0 3px rgba(255,255,255,.16)" }}>
          <Clip name="clip_bee169" />
        </div>
        <div style={{ position: "absolute", top: -40, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <Pill bg="#FF0033" size={36}>▶ YouTube 16:9</Pill>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 6. FREE — the real dashboard on a laptop + three checks
const Free: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const lap = usePop(0, 13, 150);
  const pan = interpolate(f, [0, dur], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const checks = ["No API key", "No subscription", "Runs on your laptop"];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 90, top: 250, transform: `scale(${0.6 + 0.4 * lap}) perspective(1600px) rotateX(${(1 - lap) * 30}deg)`, opacity: lap }}>
        <div style={{ width: 900, height: 560, borderRadius: "28px 28px 8px 8px", background: "#0B0F1C", padding: 22, border: "3px solid #2A3148" }}>
          <div style={{ width: "100%", height: "100%", borderRadius: 12, overflow: "hidden", position: "relative" }}>
            {/* zoomed into the real dashboard: header → settings with the free script writer */}
            <Img src={v13("dashboard.png")} style={{ position: "absolute", left: -110 - 40 * pan, top: -20 - 900 * pan, width: 1450 }} />
          </div>
        </div>
        <div style={{ width: 1000, height: 34, marginLeft: -50, borderRadius: "0 0 30px 30px", background: "linear-gradient(#3A4260, #1C2236)" }} />
      </div>
      <div style={{ position: "absolute", left: 120, right: 120, top: 900, display: "flex", flexDirection: "column", gap: 16 }}>
        {checks.map((c, i) => {
          const p = usePop(Math.round(dur * (0.12 + i * 0.22)), 10, 220);
          return (
            <div key={i} style={{ transform: `translateX(${(1 - p) * -900}px)`, display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ width: 70, height: 70, borderRadius: 35, background: C.green, display: "grid", placeItems: "center", fontSize: 44, color: "#fff", fontWeight: 900, fontFamily: POP }}>✓</div>
              <div style={{ fontFamily: POP, fontWeight: 900, fontSize: 54, color: "#fff", textShadow: "0 6px 0 rgba(0,0,0,.5)" }}>{c}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// 7. OPEN SOURCE — repo card with stars & confetti
const Open: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const card = usePop(0, 10, 170);
  const stamp = usePop(Math.round(dur * 0.3), 8, 220);
  return (
    <AbsoluteFill>
      {Array.from({ length: 40 }).map((_, i) => {
        const t = Math.max(0, f - 4);
        const x = 540 + (rand(i) - 0.5) * 1500 * Math.min(1, t / 20);
        const y = 640 - 500 * Math.min(1, t / 14) + t * t * 0.9 * rand(i + 9);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 18, height: 30, borderRadius: 4,
          background: [C.cyan, C.indigo, C.pink, C.yellow, C.green][i % 5], transform: `rotate(${t * 20 * (rand(i + 3) - 0.5)}deg)`, opacity: interpolate(t, [30, 50], [1, 0], clamp) }} />;
      })}
      <div style={{ position: "absolute", left: 90, right: 90, top: 320, ...glass, padding: 50, transform: `scale(${card})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontFamily: POP, fontWeight: 800, fontSize: 44, color: "#93C5FD" }}>
          <span style={{ fontSize: 56 }}>📦</span> HC-Narrator <Pill bg="rgba(255,255,255,.1)" fg="#CBD5E1" size={28}>Public</Pill>
        </div>
        <div style={{ fontFamily: POP, fontWeight: 600, fontSize: 34, color: "#CBD5E1", marginTop: 20, lineHeight: 1.4 }}>
          Topic → script, visuals, voice &amp; video. 100% free.
        </div>
        <div style={{ display: "flex", gap: 18, marginTop: 30, fontFamily: POP, fontWeight: 800, fontSize: 32, color: "#E2E8F0" }}>
          <span>🐍 Python</span><span>⚖️ MIT</span><span>⭐ Star it</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 820, textAlign: "center", transform: `scale(${stamp}) rotate(-4deg)` }}>
        <GradText size={170}>OPEN SOURCE</GradText>
      </div>
    </AbsoluteFill>
  );
};

// 8. CTA — comment "HC VIDEO" → DM with the link → follow
const KEY = "HC VIDEO";
const CTA: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t0 = Math.round(dur * 0.1), t1 = Math.round(dur * 0.3);
  const n = Math.floor(interpolate(f, [t0, t1], [0, KEY.length], clamp));
  const sent = usePop(Math.round(dur * 0.36), 11, 200);
  const dm = usePop(Math.round(dur * 0.5), 11, 180);
  const fol = usePop(Math.round(dur * 0.66), 8, 200);
  const box = usePop(0, 12, 170);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 230, left: 0, right: 0, textAlign: "center", transform: `scale(${box})` }}>
        <div style={{ fontFamily: ANTON, fontSize: 92, color: "#fff", ...Outline, WebkitTextStroke: "6px #000" }}>COMMENT 👇</div>
      </div>
      {/* comment input */}
      <div style={{ position: "absolute", left: 70, right: 70, top: 390, ...glass, borderRadius: 999, height: 130, display: "flex", alignItems: "center", gap: 22, padding: "0 30px",
        transform: `scale(${box}) translateY(${sent * -60}px)`, opacity: Math.max(0, 1 - sent * 2) }}>
        <div style={{ width: 82, height: 82, borderRadius: 41, background: GRAD }} />
        <div style={{ flex: 1, fontFamily: POP, fontWeight: 900, fontSize: 62, color: "#fff" }}>
          {KEY.slice(0, n)}<span style={{ display: "inline-block", width: 5, height: 60, background: C.cyan, marginLeft: 6, verticalAlign: "middle", opacity: Math.floor(f / 8) % 2 ? 0 : 1 }} />
        </div>
        <div style={{ fontFamily: POP, fontWeight: 900, fontSize: 40, color: C.cyan }}>Post</div>
      </div>
      {/* posted comment */}
      <div style={{ position: "absolute", left: 70, right: 70, top: 390, display: "flex", gap: 22, alignItems: "center", opacity: sent, transform: `translateY(${(1 - sent) * 40}px)` }}>
        <div style={{ width: 92, height: 92, borderRadius: 46, background: GRAD, flex: "none" }} />
        <div>
          <div style={{ fontFamily: POP, fontWeight: 800, fontSize: 32, color: "#94A3B8" }}>you · just now</div>
          <div style={{ fontFamily: ANTON, fontSize: 96, color: C.yellow, ...Outline, WebkitTextStroke: "6px #000" }}>HC VIDEO</div>
        </div>
        <div style={{ marginLeft: "auto", fontSize: 60, transform: `scale(${1 + 0.3 * Math.sin(Math.max(0, f - 40) / 4) * sent})` }}>❤️</div>
      </div>
      {/* DM notification */}
      <div style={{ position: "absolute", left: 90, right: 90, top: 680, ...glass, background: "rgba(20,24,40,.92)", padding: "28px 34px",
        display: "flex", alignItems: "center", gap: 24, transform: `translateY(${(1 - dm) * -300}px)`, opacity: dm }}>
        <div style={{ fontSize: 70 }}>📩</div>
        <div>
          <div style={{ fontFamily: POP, fontWeight: 800, fontSize: 32, color: "#94A3B8" }}>New message</div>
          <div style={{ fontFamily: POP, fontWeight: 900, fontSize: 46, color: "#fff" }}>Here's the link 🔗 HC-Narrator</div>
        </div>
      </div>
      {/* follow */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, display: "flex", justifyContent: "center", transform: `scale(${fol * (1 + 0.05 * Math.sin(f / 4))})` }}>
        <div style={{ position: "relative" }}>
          <Pill bg="linear-gradient(135deg,#3B82F6,#8B5CF6,#EC4899)" size={74}>➕ FOLLOW</Pill>
          <div style={{ position: "absolute", right: -40, bottom: -80, fontSize: 100, transform: `translateY(${Math.abs(Math.sin(f / 6)) * -24}px)` }}>👆</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- the reel
export const Reel13: React.FC<Props> = (props) => {
  const { fps, durationInFrames } = useVideoConfig();
  const f = useCurrentFrame();
  const L = props.timeline.lines;
  const sceneOf = (id: string) => props.script.lines.find((x) => x.id === id)?.scene ?? id;
  // group consecutive lines with the same scene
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
  const render = (id: string, dur: number, marks: number[]) => {
    switch (id) {
      case "hook": return <Hook dur={dur} />;
      case "promise": return <PromiseScene dur={dur} />;
      case "pipeline": return <Pipeline dur={dur} marks={marks} />;
      case "voices": return <Voices dur={dur} />;
      case "formats": return <Formats dur={dur} />;
      case "free": return <Free dur={dur} />;
      case "open": return <Open dur={dur} />;
      case "cta": return <CTA dur={dur} />;
      default: return null;
    }
  };
  const sfx: { at: number; file: string; vol?: number }[] = [];
  scenes.forEach((s, i) => {
    const at = (k: number) => s.from + Math.round(s.dur * k);
    if (i > 0) sfx.push({ at: s.from - 4, file: "whoosh", vol: 0.45 });
    if (s.id === "hook") { [0, 1, 2, 3].forEach((k) => sfx.push({ at: 2 + k * 4, file: "pop", vol: 0.35 })); sfx.push({ at: at(0.5) - 3, file: "whoosh", vol: 0.6 }, { at: at(0.5) + 2, file: "impact", vol: 0.8 }); }
    if (s.id === "promise") { for (let k = 4; k < Math.round(s.dur * 0.38); k += 3) sfx.push({ at: s.from + k, file: "tick", vol: 0.3 }); sfx.push({ at: at(0.45), file: "pop", vol: 0.6 }, { at: at(0.68), file: "ding", vol: 0.45 }); }
    if (s.id === "pipeline") s.marks.forEach((m, k) => { sfx.push({ at: s.from + m + 2, file: "pop", vol: 0.5 }); const nx = s.marks[k + 1] ?? s.dur; sfx.push({ at: s.from + Math.round(m + (nx - m) * 0.5), file: "pop", vol: 0.5 }); });
    if (s.id === "voices") sfx.push({ at: s.from + 2, file: "rise", vol: 0.35 }, { at: at(0.5), file: "ding", vol: 0.45 });
    if (s.id === "formats") [0, 1, 2].forEach((k) => sfx.push({ at: s.from + Math.round(s.dur / 3.2) * k + 2, file: "pop", vol: 0.5 }));
    if (s.id === "free") [0, 1, 2].forEach((k) => sfx.push({ at: at(0.12 + k * 0.22) + 2, file: "ding", vol: 0.35 }));
    if (s.id === "open") sfx.push({ at: s.from + 3, file: "impact", vol: 0.6 }, { at: at(0.3), file: "ding", vol: 0.4 });
    if (s.id === "cta") {
      for (let k = Math.round(s.dur * 0.1); k < Math.round(s.dur * 0.3); k += 4) sfx.push({ at: s.from + k, file: "tick", vol: 0.35 });
      sfx.push({ at: at(0.36), file: "pop", vol: 0.6 }, { at: at(0.5), file: "notify", vol: 0.6 }, { at: at(0.66), file: "impact", vol: 0.45 });
    }
  });
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Bg />
      {scenes.map((s) => {
        const local = f - s.from;
        const punch = interpolate(local, [0, 8], [1.06, 1], clamp);
        return (
          <Sequence key={s.id + s.from} from={s.from} durationInFrames={s.dur}>
            <AbsoluteFill style={{ transform: `scale(${punch})` }}>{render(s.id, s.dur, s.marks)}</AbsoluteFill>
          </Sequence>
        );
      })}
      <TopBar />
      <Captions {...props} />
      <VoiceWave lines={L} />
      {scenes.slice(1).map((s) => (
        <Sequence key={"flash" + s.from} from={s.from} durationInFrames={5}>
          <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f - s.from, [0, 4], [0.35, 0], clamp) }} />
        </Sequence>
      ))}
      <Audio src={v13("voiceover.mp3")} />
      {sfx.filter((x) => x.at >= 0).map((x, i) => (
        <Sequence key={i} from={x.at} durationInFrames={30}><Audio src={v13(`sfx/${x.file}.wav`)} volume={x.vol ?? 0.5} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
