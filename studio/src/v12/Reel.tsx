// Reel 12: "this free tool turns long videos into viral shorts" — Hindi voice, Hinglish captions, 1080×1920.
// Everything is timed from props.timeline (written by tools/scripts/make_reel_voice.py), so a new voice take
// re-times the whole reel without code changes.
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

const C = { bg: "#070A14", brand: "#4C6FFA", cyan: "#22D3EE", yellow: "#FFE14D", pink: "#FF3D7F", green: "#22C55E", red: "#FF2D55", white: "#FFFFFF" };
const FEATURES = ["f1", "f2", "f3", "f4", "f5", "f6", "f7"];
const v12 = (f: string) => staticFile(`v12/${f}`);

type Line = { id: string; start: number; end: number };
type Props = { timeline: { lines: Line[]; total: number }; script: { lines: { id: string; cap: string }[] }; boxes: Record<string, any> };

export const calcReel = ({ props }: { props: Props }) => ({ durationInFrames: Math.ceil((props.timeline?.total ?? 1) * 30) });

// ---------------------------------------------------------------- small helpers
const usePop = (delay = 0, damping = 12, stiffness = 170) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping, stiffness } });
};
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const rand = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const Outline: React.CSSProperties = { WebkitTextStroke: "10px #000", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,.55)" };

// ---------------------------------------------------------------- background
const Bg: React.FC = () => {
  const f = useCurrentFrame();
  const a = f / 90;
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      <div style={{ position: "absolute", width: 1300, height: 1300, borderRadius: "50%", left: -400 + Math.sin(a) * 120, top: -350 + Math.cos(a * 0.8) * 90,
        background: `radial-gradient(circle, ${C.brand}66 0%, transparent 65%)`, filter: "blur(20px)" }} />
      <div style={{ position: "absolute", width: 1200, height: 1200, borderRadius: "50%", right: -450 + Math.cos(a * 0.7) * 110, top: 700 + Math.sin(a * 0.9) * 140,
        background: `radial-gradient(circle, ${C.cyan}44 0%, transparent 65%)`, filter: "blur(20px)" }} />
      <div style={{ position: "absolute", width: 1000, height: 1000, borderRadius: "50%", left: 100 + Math.sin(a * 1.3) * 80, bottom: -600,
        background: `radial-gradient(circle, ${C.pink}33 0%, transparent 65%)` }} />
      <AbsoluteFill style={{ opacity: 0.07, backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
        backgroundSize: "90px 90px", backgroundPosition: `0 ${(f * 1.5) % 90}px` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,.65) 100%)" }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- captions (Hinglish, word by word)
type Word = { w: string; hl: boolean; at: number };
function words(cap: string, start: number, end: number): Word[] {
  const raw = cap.split(/\s+/).filter(Boolean);
  let hl = false;
  const toks = raw.map((r) => {
    const open = r.startsWith("*") || r.startsWith("\"*");
    if (open) hl = true;
    const on = hl;
    if (r.replace(/[!?.,—"]+$/, "").endsWith("*")) hl = false;
    return { w: r.replace(/\*/g, ""), hl: on };
  }).filter((t) => t.w !== "—");
  const weight = toks.map((t) => t.w.length + 2);
  const total = weight.reduce((a, b) => a + b, 0);
  const dur = Math.max(0.3, end - start - 0.15);
  let acc = 0;
  return toks.map((t, i) => { const at = start + (dur * acc) / total; acc += weight[i]; return { ...t, at }; });
}
function chunks(ws: Word[]) {
  const out: Word[][] = []; let cur: Word[] = [];
  for (const w of ws) {
    if (cur.length && (cur.length >= 3 || cur.reduce((a, x) => a + x.w.length, 0) + w.w.length > 17)) { out.push(cur); cur = []; }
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
    <div style={{ position: "absolute", left: 70, right: 70, top: 1235, display: "flex", flexWrap: "wrap", justifyContent: "center",
      gap: "6px 26px", transform: `scale(${0.85 + 0.15 * enter})` }}>
      {chunk.map((w, k) => {
        const shown = t >= w.at - 0.02;
        const p = spring({ frame: f - Math.round(w.at * fps), fps, config: { damping: 10, stiffness: 260 } });
        const active = shown && (k === chunk.length - 1 || t < chunk[k + 1].at);
        return (
          <span key={k} style={{ fontFamily: ANTON, fontSize: 104, lineHeight: 1.08, textTransform: "uppercase", letterSpacing: 1,
            color: w.hl ? C.yellow : C.white, opacity: shown ? 1 : 0.0, ...Outline,
            transform: `translateY(${(1 - p) * 30}px) scale(${shown ? 0.7 + 0.3 * p + (active ? 0.08 : 0) : 0.7})`,
            display: "inline-block", filter: active && w.hl ? `drop-shadow(0 0 22px ${C.yellow}aa)` : "none" }}>{w.w}</span>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- progress + feature header
const Progress: React.FC<{ n: number }> = ({ n }) => (
  <div style={{ position: "absolute", top: 120, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14 }}>
    {FEATURES.map((_, i) => (
      <div key={i} style={{ width: 96, height: 14, borderRadius: 7, background: i < n ? `linear-gradient(90deg, ${C.brand}, ${C.cyan})` : "rgba(255,255,255,.18)",
        boxShadow: i === n - 1 ? `0 0 18px ${C.cyan}` : "none" }} />
    ))}
  </div>
);

const Head: React.FC<{ n: number; title: string; color?: string }> = ({ n, title, color = C.cyan }) => {
  const p = usePop(0, 11, 200);
  return (
    <div style={{ position: "absolute", top: 178, left: 0, right: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 24,
      transform: `translateY(${(1 - p) * -60}px)`, opacity: p }}>
      <div style={{ width: 128, height: 128, borderRadius: 34, background: `linear-gradient(135deg, ${C.brand}, ${color})`, display: "grid", placeItems: "center",
        fontFamily: ANTON, fontSize: 84, color: "#fff", transform: `rotate(${(1 - p) * -40}deg) scale(${0.5 + 0.5 * p})`, boxShadow: `0 12px 40px ${color}66` }}>{n}</div>
      <div style={{ fontFamily: ANTON, fontSize: 82, color: "#fff", textTransform: "uppercase", letterSpacing: 1, ...Outline, WebkitTextStroke: "6px #000" }}>{title}</div>
    </div>
  );
};

// Shows part of a large screenshot inside a frame; `from`/`to` are camera windows in image pixels.
const Cam: React.FC<{ src: string; iw: number; fw: number; fh: number; from: { x: number; y: number; w: number }; to?: { x: number; y: number; w: number };
  start?: number; end?: number; children?: (s: number, ox: number, oy: number) => React.ReactNode }> = ({ src, iw, fw, fh, from, to, start = 0, end = 30, children }) => {
  const f = useCurrentFrame();
  const k = to ? interpolate(f, [start, end], [0, 1], { ...clamp, easing: Easing.bezier(0.45, 0, 0.2, 1) }) : 0;
  const cam = to ? { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k, w: from.w + (to.w - from.w) * k } : from;
  const s = fw / cam.w;
  return (
    <div style={{ position: "relative", width: fw, height: fh, overflow: "hidden" }}>
      <Img src={src} style={{ position: "absolute", left: -cam.x * s, top: -cam.y * s, width: iw * s }} />
      {children?.(s, -cam.x * s, -cam.y * s)}
    </div>
  );
};

const Browser: React.FC<{ url: string; w: number; children: React.ReactNode }> = ({ url, w, children }) => (
  <div style={{ width: w, borderRadius: 28, overflow: "hidden", background: "#11151F", boxShadow: "0 40px 90px rgba(0,0,0,.6), 0 0 0 2px rgba(255,255,255,.1)" }}>
    <div style={{ height: 64, display: "flex", alignItems: "center", gap: 12, padding: "0 22px", background: "#1A1F2C" }}>
      {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />)}
      <div style={{ marginLeft: 18, flex: 1, height: 38, borderRadius: 19, background: "#0E121B", color: "#9AA3B5", fontFamily: POP, fontSize: 22, display: "flex", alignItems: "center", paddingLeft: 20 }}>🔒 {url}</div>
    </div>
    {children}
  </div>
);

const Phone: React.FC<{ w: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ w, children, style }) => (
  <div style={{ width: w, height: w * 16 / 9, borderRadius: w * 0.12, padding: w * 0.03, background: "#05070D",
    boxShadow: "0 40px 90px rgba(0,0,0,.65), 0 0 0 3px rgba(255,255,255,.14)", ...style }}>
    <div style={{ width: "100%", height: "100%", borderRadius: w * 0.095, overflow: "hidden", position: "relative", background: "#000" }}>{children}</div>
  </div>
);
const Clip: React.FC<{ name: string }> = ({ name }) => (
  <OffthreadVideo src={v12(`${name}.mp4`)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
);

const Pill: React.FC<{ bg: string; fg?: string; children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ bg, fg = "#fff", children, size = 40, style }) => (
  <div style={{ background: bg, color: fg, fontFamily: POP, fontWeight: 800, fontSize: size, padding: `${size * 0.35}px ${size * 0.7}px`, borderRadius: 999,
    display: "inline-flex", alignItems: "center", gap: 12, boxShadow: "0 12px 30px rgba(0,0,0,.4)", whiteSpace: "nowrap", ...style }}>{children}</div>
);

// ---------------------------------------------------------------- scenes
const Hook: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const cut = Math.round(dur * 0.32);
  const card = usePop(0, 13, 160);
  const split = interpolate(f, [cut, cut + 10], [0, 1], clamp);
  const slash = interpolate(f, [cut - 6, cut + 4], [-0.2, 1.2], clamp);
  const timeS = 3 * 3600 + 12 * 60 + Math.floor(interpolate(f, [0, cut], [5, 45], clamp));
  const hms = [Math.floor(timeS / 3600), Math.floor(timeS / 60) % 60, timeS % 60].map((x) => String(x).padStart(2, "0")).join(":");
  const sticker = usePop(Math.round(dur * 0.12), 8, 200);
  const title = usePop(cut + 14, 10, 180);
  const half = (side: -1 | 1) => (
    <div style={{ position: "absolute", left: 90, top: 470, width: 900, height: 506, borderRadius: 34, overflow: "hidden",
      clipPath: side < 0 ? "polygon(0 0, 58% 0, 42% 100%, 0 100%)" : "polygon(58% 0, 100% 0, 100% 100%, 42% 100%)",
      transform: `translate(${side * split * 260}px, ${split * 120}px) rotate(${side * split * 10}deg) scale(${0.6 + 0.4 * card})`, opacity: 1 - split,
      background: "linear-gradient(135deg, #2B3350, #0D1120 70%)", boxShadow: "0 30px 80px rgba(0,0,0,.6)" }}>
      <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
        <div style={{ width: 150, height: 150, borderRadius: 75, background: "rgba(255,255,255,.14)", display: "grid", placeItems: "center", fontSize: 70, color: "#fff" }}>▶</div>
      </div>
      <div style={{ position: "absolute", left: 30, right: 30, bottom: 34, height: 12, borderRadius: 6, background: "rgba(255,255,255,.2)" }}>
        <div style={{ width: `${interpolate(f, [0, cut], [4, 22], clamp)}%`, height: "100%", borderRadius: 6, background: C.red }} />
      </div>
      <div style={{ position: "absolute", right: 30, bottom: 60, fontFamily: POP, fontWeight: 800, fontSize: 40, color: "#fff", background: "rgba(0,0,0,.6)", padding: "4px 16px", borderRadius: 10 }}>{hms}</div>
    </div>
  );
  const phones = [{ n: "clip_bounce", x: 70, r: -9, d: 0 }, { n: "clip_hype", x: 360, r: 0, d: 4 }, { n: "clip_clean", x: 650, r: 9, d: 8 }];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 300, left: 0, right: 0, textAlign: "center", opacity: 1 - split, transform: `scale(${card})` }}>
        <Pill bg="rgba(255,255,255,.12)" size={46}>😴 3 HOUR VIDEO</Pill>
      </div>
      {half(-1)}{half(1)}
      <div style={{ position: "absolute", top: 380, left: interpolate(slash, [0, 1], [-200, 1200]), fontSize: 150, transform: `rotate(${-30 + slash * 30}deg)`,
        opacity: slash > 0 && slash < 1.1 ? 1 : 0 }}>✂️</div>
      <div style={{ position: "absolute", top: 300 + 480 * slash - 40, left: 0, right: 0, height: 10, background: `linear-gradient(90deg, transparent, #fff, ${C.cyan}, transparent)`,
        transform: "rotate(-24deg)", opacity: slash > 0 && slash < 1 ? 1 : 0, boxShadow: `0 0 40px ${C.cyan}` }} />
      {phones.map((p, i) => {
        const s = spring({ frame: f - cut - p.d, fps: 30, config: { damping: 12, stiffness: 150 } });
        return (
          <div key={p.n} style={{ position: "absolute", left: p.x, top: 430 + (1 - s) * 900 + (i === 1 ? -40 : 30), transform: `rotate(${p.r * s}deg)`, zIndex: i === 1 ? 2 : 1,
            opacity: f >= cut + p.d ? 1 : 0 }}>
            <Phone w={i === 1 ? 380 : 330}><Sequence from={cut}><Clip name={p.n} /></Sequence></Phone>
          </div>
        );
      })}
      <div style={{ position: "absolute", top: 268, left: 0, right: 0, textAlign: "center", transform: `scale(${title})`, opacity: title }}>
        <span style={{ fontFamily: ANTON, fontSize: 120, color: C.yellow, ...Outline, filter: `drop-shadow(0 0 30px ${C.yellow}88)` }}>VIRAL SHORTS 🔥</span>
      </div>
      <div style={{ position: "absolute", top: 120, right: 40, transform: `rotate(${-14 + (1 - sticker) * 60}deg) scale(${sticker * 0.9})`, zIndex: 3 }}>
        <div style={{ background: C.yellow, color: "#000", fontFamily: ANTON, fontSize: 72, padding: "14px 34px", borderRadius: 20, border: "6px solid #000",
          boxShadow: "0 12px 0 #000" }}>FREE</div>
      </div>
    </AbsoluteFill>
  );
};

const Count: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = usePop(0, 9, 140);
  const shake = f < 10 ? Math.sin(f * 3) * (10 - f) * 2.5 : 0;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <AbsoluteFill style={{ transform: `rotate(${f * 1.2}deg) scale(1.6)`, opacity: 0.35 }}>
        {Array.from({ length: 24 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: 540, top: 760, width: 1400, height: 30, transformOrigin: "0 50%", transform: `rotate(${i * 15}deg)`,
            background: `linear-gradient(90deg, ${i % 2 ? C.brand : C.cyan}, transparent 70%)` }} />
        ))}
      </AbsoluteFill>
      <div style={{ marginTop: -360, transform: `translate(${shake}px, ${-shake}px) scale(${2.6 - 1.6 * p})`, fontFamily: ANTON, fontSize: 560, lineHeight: 1,
        background: `linear-gradient(180deg, #fff 20%, ${C.cyan})`, WebkitBackgroundClip: "text", color: "transparent", filter: `drop-shadow(0 20px 0 #000) drop-shadow(0 0 50px ${C.brand})` }}>7</div>
      <div style={{ fontFamily: ANTON, fontSize: 130, color: "#fff", letterSpacing: 8, ...Outline, opacity: p, marginTop: -20 }}>FEATURES</div>
      <div style={{ display: "flex", gap: 22, marginTop: 30 }}>
        {FEATURES.map((_, i) => {
          const d = spring({ frame: f - 6 - i * 3, fps: 30, config: { damping: 10, stiffness: 240 } });
          return <div key={i} style={{ width: 40, height: 40, borderRadius: 20, background: i % 2 ? C.cyan : C.brand, transform: `scale(${d})` }} />;
        })}
      </div>
    </AbsoluteFill>
  );
};

const F1Link: React.FC<{ dur: number; boxes: any }> = ({ dur, boxes }) => {
  const f = useCurrentFrame();
  const url = "youtube.com/watch?v=mrBeast3hr";
  const typeStart = Math.round(dur * 0.18), typeEnd = Math.round(dur * 0.55);
  const typed = url.slice(0, Math.round(interpolate(f, [typeStart, typeEnd], [0, url.length], clamp)));
  const click = Math.round(dur * 0.66);
  const u = boxes.url, mk = boxes.make;
  const chips = [["▶ YouTube", "#FF0033", "#fff"], ["Twitch", "#9146FF", "#fff"], ["Kick", "#53FC18", "#000"]];
  const enter = usePop(2, 13, 160);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 50, top: 400, transform: `scale(${0.8 + 0.2 * enter})`, opacity: enter }}>
        <Browser url="localhost:8765/app" w={980}>
          <Cam src={v12("app_home.jpg")} iw={2880} fw={980} fh={560} from={{ x: 280, y: 0, w: 2400 }} to={{ x: 820, y: 230, w: 1700 }} start={0} end={typeStart + 6}>
            {(s, ox, oy) => {
              const ring = interpolate(f, [click, click + 14], [0, 1], clamp);
              return (
                <>
                  <div style={{ position: "absolute", left: ox + (u.x + 80) * s, top: oy + (u.y + 22) * s, width: (u.width - 120) * s, height: (u.height - 44) * s,
                    background: "#fff", display: "flex", alignItems: "center", fontFamily: POP, fontWeight: 600, fontSize: 30 * s * 1.15, color: "#141A28" }}>
                    {typed}<span style={{ opacity: Math.floor(f / 8) % 2 ? 1 : 0, color: C.brand }}>|</span>
                  </div>
                  <div style={{ position: "absolute", left: ox + (mk.x + mk.width / 2) * s - 90, top: oy + (mk.y + mk.height / 2) * s - 90, width: 180, height: 180,
                    borderRadius: 90, border: `8px solid ${C.cyan}`, transform: `scale(${ring * 1.4})`, opacity: ring > 0 && ring < 1 ? 1 - ring : 0 }} />
                  <div style={{ position: "absolute", left: ox + (mk.x + mk.width * 0.6) * s, top: oy + (mk.y + mk.height * 0.5) * s, fontSize: 80,
                    transform: `translate(${interpolate(f, [click - 12, click], [140, 0], clamp)}px, ${interpolate(f, [click - 12, click], [120, 0], clamp)}px) scale(${f >= click && f < click + 5 ? 0.85 : 1})`,
                    opacity: f > click - 14 ? 1 : 0 }}>👆</div>
                </>
              );
            }}
          </Cam>
        </Browser>
      </div>
      <div style={{ position: "absolute", top: 1040, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 22 }}>
        {chips.map(([t, bg, fg], i) => {
          const p = spring({ frame: f - Math.round(dur * 0.25) - i * 5, fps: 30, config: { damping: 9, stiffness: 220 } });
          return <div key={t} style={{ transform: `scale(${p}) rotate(${(1 - p) * 20}deg)` }}><Pill bg={bg} fg={fg} size={44}>{t}</Pill></div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

const F2AI: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const N = 46;
  const head = interpolate(f, [4, dur - 6], [0, 1], clamp);
  const peaks = [{ i: 9, s: 94 }, { i: 24, s: 98 }, { i: 37, s: 91 }];
  const enter = usePop(0, 13, 160);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 60, top: 420, width: 960, height: 640, borderRadius: 40, background: "rgba(16,20,32,.92)", border: "2px solid rgba(255,255,255,.1)",
        boxShadow: "0 40px 90px rgba(0,0,0,.6)", transform: `scale(${0.85 + 0.15 * enter})`, opacity: enter, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 44, top: 40, fontFamily: POP, fontWeight: 800, fontSize: 44, color: "#fff", display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ fontSize: 52 }}>🤖</span> AI scanning video{".".repeat(1 + (Math.floor(f / 6) % 3))}
        </div>
        <div style={{ position: "absolute", left: 44, right: 44, top: 200, height: 300, display: "flex", alignItems: "center", gap: 6 }}>
          {Array.from({ length: N }).map((_, i) => {
            const h = 40 + 200 * Math.abs(Math.sin(i * 0.7) * 0.6 + Math.sin(i * 0.23 + 1) * 0.4) * (peaks.some((p) => Math.abs(p.i - i) <= 1) ? 1.25 : 0.8);
            const past = i / N < head;
            const pk = peaks.some((p) => Math.abs(p.i - i) <= 2);
            return <div key={i} style={{ flex: 1, height: Math.min(290, h) * (0.85 + 0.15 * Math.sin(f / 3 + i)), borderRadius: 6,
              background: past ? (pk ? C.yellow : C.brand) : "rgba(255,255,255,.18)", boxShadow: past && pk ? `0 0 20px ${C.yellow}` : "none" }} />;
          })}
          <div style={{ position: "absolute", left: `${head * 100}%`, top: -30, bottom: -30, width: 6, background: C.cyan, boxShadow: `0 0 24px ${C.cyan}` }} />
        </div>
        {peaks.map((p, k) => {
          const at = (p.i / N) * (dur - 10) + 4;
          const s = spring({ frame: f - at, fps: 30, config: { damping: 9, stiffness: 240 } });
          return (
            <div key={k} style={{ position: "absolute", left: 44 + (p.i / N) * 872 - 90, top: 120 + (k % 2) * 6, transform: `scale(${s}) translateY(${(1 - s) * 40}px)` }}>
              <Pill bg={C.yellow} fg="#000" size={38}>🔥 {p.s}</Pill>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 44, bottom: 40, display: "flex", gap: 16 }}>
          {peaks.map((p, k) => {
            const at = (p.i / N) * (dur - 10) + 10;
            const s = spring({ frame: f - at, fps: 30, config: { damping: 12, stiffness: 200 } });
            return <div key={k} style={{ opacity: s, transform: `translateY(${(1 - s) * 40}px)` }}><Pill bg="rgba(76,111,250,.25)" size={30} style={{ border: `2px solid ${C.brand}` }}>✂️ Clip {k + 1}</Pill></div>;
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const F3Styles: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const items = [["clip_bounce", "BOUNCE"], ["clip_hype", "HYPE"], ["clip_clean", "CLEAN"]];
  const active = Math.floor(f / 18) % 3;
  return (
    <AbsoluteFill>
      {items.map(([n, label], i) => {
        const s = spring({ frame: f - i * 5, fps: 30, config: { damping: 12, stiffness: 170 } });
        const on = i === active;
        return (
          <div key={n} style={{ position: "absolute", left: 50 + i * 335, top: 400 + (1 - s) * 700, transform: `scale(${on ? 1.06 : 0.96})`, transition: "none" }}>
            <Phone w={310} style={{ boxShadow: on ? `0 0 0 6px ${C.yellow}, 0 30px 80px rgba(0,0,0,.6)` : undefined }}><Clip name={n} /></Phone>
            <div style={{ textAlign: "center", marginTop: 26 }}><Pill bg={on ? C.yellow : "rgba(255,255,255,.14)"} fg={on ? "#000" : "#fff"} size={36}>{label}</Pill></div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const F4Live: React.FC<{ dur: number; boxes: any }> = ({ dur, boxes }) => {
  const f = useCurrentFrame();
  const lv = boxes.live;
  const enter = usePop(0, 13, 160);
  const sec = 2 * 3600 + 14 * 60 + 30 + Math.floor(f / 30);
  const hms = [Math.floor(sec / 3600), Math.floor(sec / 60) % 60, sec % 60].map((x) => String(x).padStart(2, "0")).join(":");
  const fw = 960, s = fw / lv.width;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 60, top: 430, borderRadius: 36, overflow: "hidden", transform: `scale(${0.85 + 0.15 * enter})`, opacity: enter,
        boxShadow: `0 0 0 4px ${C.red}${Math.floor(f / 8) % 2 ? "ff" : "66"}, 0 40px 90px rgba(0,0,0,.6)` }}>
        <Cam src={v12("site_live.jpg")} iw={2880} fw={fw} fh={lv.height * s} from={{ x: lv.x, y: lv.y, w: lv.width }} />
      </div>
      <div style={{ position: "absolute", left: 90, top: 370, transform: `scale(${usePop(4, 8, 220)})` }}>
        <Pill bg={C.red} size={46}><span style={{ width: 22, height: 22, borderRadius: 11, background: "#fff", opacity: Math.floor(f / 8) % 2 ? 1 : 0.3 }} />LIVE</Pill>
      </div>
      <div style={{ position: "absolute", right: 90, top: 378 }}><Pill bg="rgba(0,0,0,.75)" size={36}>⏺ REC {hms}</Pill></div>
      {[0, 1, 2].map((k) => {
        const at = Math.round(dur * (0.22 + k * 0.22));
        const p = spring({ frame: f - at, fps: 30, config: { damping: 12, stiffness: 200 } });
        return (
          <div key={k} style={{ position: "absolute", right: 70 - (1 - p) * 700, top: 830 + k * 92 }}>
            <Pill bg={C.green} size={36}>✂️ Clip {k + 1} ready ✓</Pill>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const F5Hinglish: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const out = "yaar ye tool toh kamaal hai";
  const typed = out.slice(0, Math.round(interpolate(f, [Math.round(dur * 0.35), Math.round(dur * 0.8)], [0, out.length], clamp)));
  const a = usePop(0, 12, 170), b = usePop(6, 12, 170), arrow = usePop(Math.round(dur * 0.25), 9, 200);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 60, top: 410, transform: `translateX(${(1 - a) * -500}px) rotate(-4deg)` }}>
        <Phone w={370}><Clip name="clip_hinglish" /></Phone>
      </div>
      <div style={{ position: "absolute", left: 480, top: 440, width: 540, transform: `translateX(${(1 - b) * 600}px)` }}>
        <div style={{ background: "rgba(255,255,255,.95)", borderRadius: 30, padding: "26px 30px", boxShadow: "0 20px 60px rgba(0,0,0,.5)" }}>
          <div style={{ fontFamily: POP, fontWeight: 800, fontSize: 26, color: C.pink, letterSpacing: 2 }}>HINDI AUDIO</div>
          <div style={{ fontFamily: HIND, fontWeight: 700, fontSize: 58, color: "#111", lineHeight: 1.25, marginTop: 6 }}>यार ये टूल तो कमाल है</div>
        </div>
        <div style={{ textAlign: "center", fontSize: 90, margin: "10px 0", transform: `scale(${arrow}) translateY(${Math.sin(f / 5) * 8}px)` }}>⬇️</div>
        <div style={{ background: `linear-gradient(135deg, ${C.brand}, ${C.cyan})`, borderRadius: 30, padding: "26px 30px", boxShadow: `0 20px 60px ${C.brand}66`, opacity: arrow }}>
          <div style={{ fontFamily: POP, fontWeight: 800, fontSize: 26, color: "#fff", letterSpacing: 2 }}>HINGLISH CAPTIONS ✓</div>
          <div style={{ fontFamily: ANTON, fontSize: 64, color: "#fff", lineHeight: 1.15, marginTop: 6, minHeight: 148, textTransform: "uppercase" }}>{typed}<span style={{ opacity: Math.floor(f / 8) % 2 ? 1 : 0 }}>|</span></div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const F6Post: React.FC<{ dur: number; boxes: any }> = ({ dur, boxes }) => {
  const f = useCurrentFrame();
  const sec = boxes.apps_section;
  const fw = 980, s = fw / sec.width, fh = sec.height * s;
  const enter = usePop(0, 13, 160);
  const plane = interpolate(f, [Math.round(dur * 0.15), Math.round(dur * 0.9)], [0, 1], clamp);
  const tog = interpolate(f, [Math.round(dur * 0.7), Math.round(dur * 0.8)], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 50, top: 420, transform: `scale(${0.85 + 0.15 * enter})`, opacity: enter }}>
        <Browser url="localhost:8765/app/settings/apps" w={fw}>
          <Cam src={v12("app_connected.jpg")} iw={2880} fw={fw} fh={fh} from={{ x: sec.x, y: sec.y, w: sec.width }}>
            {(sc, ox, oy) => ["app0", "app1", "app2"].map((k, i) => {
              const at = Math.round(dur * (0.2 + i * 0.16));
              const p = spring({ frame: f - at, fps: 30, config: { damping: 10, stiffness: 220 } });
              const r = boxes[k];
              return (
                <div key={k} style={{ position: "absolute", left: ox + (sec.x + sec.width - 420) * sc, top: oy + (r.y - 30) * sc, transform: `scale(${p})`, transformOrigin: "left center" }}>
                  <Pill bg={C.green} size={30}>✓ Posted</Pill>
                </div>
              );
            })}
          </Cam>
        </Browser>
      </div>
      <div style={{ position: "absolute", left: interpolate(plane, [0, 1], [-150, 1150]), top: interpolate(plane, [0, 1], [1050, 320]) + Math.sin(plane * 9) * 30,
        fontSize: 110, transform: `rotate(${-20 + plane * 10}deg)` }}>✈️</div>
      <div style={{ position: "absolute", top: 1000, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 24, opacity: usePop(Math.round(dur * 0.62)) }}>
        <div style={{ width: 150, height: 84, borderRadius: 42, background: tog > 0.5 ? C.green : "rgba(255,255,255,.25)", position: "relative" }}>
          <div style={{ position: "absolute", top: 8, left: 8 + tog * 66, width: 68, height: 68, borderRadius: 34, background: "#fff" }} />
        </div>
        <span style={{ fontFamily: ANTON, fontSize: 70, color: "#fff", ...Outline, WebkitTextStroke: "6px #000" }}>AUTO-POST ON</span>
      </div>
    </AbsoluteFill>
  );
};

const F7Free: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pw = 470, ph = pw * 16 / 9, s = pw / 1076, imgH = 12000 * s;
  const scroll = interpolate(f, [4, dur], [0, -(imgH * 0.55)], { ...clamp, easing: Easing.bezier(0.5, 0, 0.3, 1) });
  const stampAt = Math.round(dur * 0.2), badgeAt = Math.round(dur * 0.45);
  const stamp = spring({ frame: f - stampAt, fps: 30, config: { damping: 9, stiffness: 160 } });
  const badge = spring({ frame: f - badgeAt, fps: 30, config: { damping: 9, stiffness: 200 } });
  const enter = usePop(0, 13, 160);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: (1080 - pw) / 2, top: 360, transform: `translateY(${(1 - enter) * 600}px)` }}>
        <Phone w={pw}><Img src={v12("gh_phone.jpg")} style={{ position: "absolute", top: scroll, left: 0, width: "100%" }} /></Phone>
      </div>
      {Array.from({ length: 34 }).map((_, i) => {
        const t = f - stampAt;
        if (t < 0) return null;
        const ang = rand(i) * Math.PI * 2, sp = 18 + rand(i + 9) * 26;
        return <div key={i} style={{ position: "absolute", left: 300 + Math.cos(ang) * sp * t, top: 560 + Math.sin(ang) * sp * t + 0.9 * t * t,
          width: 22, height: 12, background: [C.yellow, C.cyan, C.pink, C.brand][i % 4], transform: `rotate(${t * 20 + i * 40}deg)`, opacity: interpolate(t, [0, 30], [1, 0], clamp) }} />;
      })}
      <div style={{ position: "absolute", left: 40, top: 470, transform: `rotate(-13deg) scale(${3 - 2 * stamp})`, opacity: stamp }}>
        <div style={{ fontFamily: ANTON, fontSize: 130, color: C.yellow, border: `10px solid ${C.yellow}`, borderRadius: 26, padding: "4px 30px", background: "rgba(0,0,0,.7)",
          boxShadow: `0 0 40px ${C.yellow}88` }}>100% FREE</div>
      </div>
      <div style={{ position: "absolute", right: 40, top: 900, transform: `scale(${badge}) rotate(${(1 - badge) * 30 + 6}deg)` }}>
        <Pill bg="#fff" fg="#000" size={46}>⭐ OPEN SOURCE</Pill>
      </div>
    </AbsoluteFill>
  );
};

const CTA: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const word = "CLIP";
  const tA = Math.round(dur * 0.12), tB = Math.round(dur * 0.3), post = Math.round(dur * 0.36), dm = Math.round(dur * 0.5), fol = Math.round(dur * 0.62);
  const typed = word.slice(0, Math.round(interpolate(f, [tA, tB], [0, word.length], clamp)));
  const posted = spring({ frame: f - post, fps: 30, config: { damping: 12, stiffness: 200 } });
  const dmP = spring({ frame: f - dm, fps: 30, config: { damping: 11, stiffness: 180 } });
  const folP = spring({ frame: f - fol, fps: 30, config: { damping: 8, stiffness: 160 } });
  const pulse = 1 + 0.05 * Math.sin((f - fol) / 3);
  const enter = usePop(0, 13, 160);
  const Row: React.FC<{ who: string; text: React.ReactNode; color: string }> = ({ who, text, color }) => (
    <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "16px 0" }}>
      <div style={{ width: 66, height: 66, borderRadius: 33, background: color }} />
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: POP, fontWeight: 600, fontSize: 26, color: "#A8B0C0" }}>{who}</div>
        <div style={{ fontFamily: POP, fontWeight: 800, fontSize: 40, color: "#fff" }}>{text}</div>
      </div>
      <div style={{ fontSize: 40, color: "#ff3b5c" }}>♥</div>
    </div>
  );
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 60, top: 260, width: 960, borderRadius: 40, background: "#101318", border: "2px solid rgba(255,255,255,.1)", padding: "28px 40px",
        boxShadow: "0 40px 90px rgba(0,0,0,.6)", transform: `translateY(${(1 - enter) * 500}px)` }}>
        <div style={{ textAlign: "center", fontFamily: POP, fontWeight: 800, fontSize: 34, color: "#fff", paddingBottom: 12, borderBottom: "1px solid rgba(255,255,255,.12)" }}>Comments</div>
        <Row who="rahul.edits" text="bhai link do 🙏" color="linear-gradient(135deg,#F59E0B,#EF4444)" />
        <div style={{ height: Math.min(1, posted) * 134, overflow: "hidden", opacity: posted }}>
          <Row who="you" text={<span style={{ color: C.cyan }}>CLIP</span>} color={`linear-gradient(135deg,${C.brand},${C.cyan})`} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 10, background: "#1B1F27", borderRadius: 50, padding: "14px 24px" }}>
          <div style={{ flex: 1, fontFamily: POP, fontWeight: 800, fontSize: 44, color: typed ? "#fff" : "#6B7280" }}>
            {f >= post ? <span style={{ color: "#6B7280", fontWeight: 600 }}>Add a comment…</span> : typed || "Add a comment…"}
            {f < post && <span style={{ opacity: Math.floor(f / 8) % 2 ? 1 : 0, color: C.cyan }}>|</span>}
          </div>
          <div style={{ fontFamily: POP, fontWeight: 800, fontSize: 36, color: "#0095F6", transform: `scale(${f >= post - 3 && f < post + 3 ? 0.85 : 1})` }}>Post</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 70 - (1 - dmP) * 260, opacity: dmP }}>
        <div style={{ background: "rgba(30,34,44,.97)", borderRadius: 34, padding: "22px 30px", display: "flex", alignItems: "center", gap: 22, boxShadow: "0 20px 60px rgba(0,0,0,.6)",
          border: "2px solid rgba(255,255,255,.12)" }}>
          <div style={{ fontSize: 64 }}>📩</div>
          <div>
            <div style={{ fontFamily: POP, fontWeight: 800, fontSize: 36, color: "#fff" }}>New message</div>
            <div style={{ fontFamily: POP, fontWeight: 600, fontSize: 32, color: "#C7CDD9" }}>Here is your link 🔗✅</div>
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", top: 860, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "relative", transform: `scale(${folP * (f > fol ? pulse : 1)})` }}>
          {[0, 1].map((k) => {
            const r = ((f - fol + k * 15) % 30) / 30;
            return f > fol ? <div key={k} style={{ position: "absolute", inset: -20, borderRadius: 60, border: `6px solid #0095F6`, transform: `scale(${1 + r * 0.35})`, opacity: 1 - r }} /> : null;
          })}
          <div style={{ background: "#0095F6", color: "#fff", fontFamily: POP, fontWeight: 900, fontSize: 76, padding: "22px 90px", borderRadius: 40, boxShadow: "0 20px 60px #0095F688" }}>FOLLOW +</div>
          <div style={{ position: "absolute", right: -40, bottom: -70, fontSize: 100, transform: `translateY(${Math.abs(Math.sin((f - fol) / 6)) * -24}px)` }}>👆</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- the reel
const TITLES: Record<string, [string, string?]> = {
  f1: ["Paste any link"], f2: ["AI finds moments", C.yellow], f3: ["3 caption styles", C.pink], f4: ["Live clipping", C.red],
  f5: ["Hindi → Hinglish", "#F97316"], f6: ["Auto-post", C.green], f7: ["Free & open", C.yellow],
};

export const Reel: React.FC<Props> = (props) => {
  const { fps, durationInFrames } = useVideoConfig();
  const f = useCurrentFrame();
  const L = props.timeline.lines;
  const scenes = L.map((l, i) => {
    const from = i === 0 ? 0 : Math.round((l.start - 0.1) * fps);
    const to = i < L.length - 1 ? Math.round((L[i + 1].start - 0.1) * fps) : durationInFrames;
    return { id: l.id, from, dur: Math.max(1, to - from) };
  });
  const cur = scenes.filter((s) => f >= s.from).pop();
  const featIdx = cur ? FEATURES.indexOf(cur.id) + 1 : 0;
  const render = (id: string, dur: number) => {
    const b = props.boxes;
    switch (id) {
      case "hook": return <Hook dur={dur} />;
      case "count": return <Count dur={dur} />;
      case "f1": return <F1Link dur={dur} boxes={b} />;
      case "f2": return <F2AI dur={dur} />;
      case "f3": return <F3Styles dur={dur} />;
      case "f4": return <F4Live dur={dur} boxes={b} />;
      case "f5": return <F5Hinglish dur={dur} />;
      case "f6": return <F6Post dur={dur} boxes={b} />;
      case "f7": return <F7Free dur={dur} />;
      case "cta": return <CTA dur={dur} />;
      default: return null;
    }
  };
  const sfx: { at: number; file: string; vol?: number }[] = [];
  scenes.forEach((s, i) => {
    if (i > 0) sfx.push({ at: s.from - 4, file: "whoosh", vol: 0.5 });
    if (s.id === "hook") { sfx.push({ at: Math.round(s.dur * 0.12), file: "impact", vol: 0.6 }); sfx.push({ at: Math.round(s.dur * 0.32) - 4, file: "whoosh", vol: 0.7 }); }
    if (s.id === "count") sfx.push({ at: s.from + 1, file: "impact", vol: 0.8 }, { at: s.from + 6, file: "ding", vol: 0.4 });
    if (s.id === "f1") for (let k = Math.round(s.dur * 0.18); k < Math.round(s.dur * 0.55); k += 3) sfx.push({ at: s.from + k, file: "tick", vol: 0.35 });
    if (s.id === "f1") sfx.push({ at: s.from + Math.round(s.dur * 0.66), file: "pop", vol: 0.6 });
    if (s.id === "f4") [0, 1, 2].forEach((k) => sfx.push({ at: s.from + Math.round(s.dur * (0.22 + k * 0.22)), file: "pop", vol: 0.5 }));
    if (s.id === "f6") [0, 1, 2].forEach((k) => sfx.push({ at: s.from + Math.round(s.dur * (0.2 + k * 0.16)), file: "pop", vol: 0.5 }));
    if (s.id === "f7") sfx.push({ at: s.from + Math.round(s.dur * 0.2), file: "impact", vol: 0.7 }, { at: s.from + Math.round(s.dur * 0.45), file: "ding", vol: 0.35 });
    if (s.id === "cta") {
      sfx.push({ at: s.from - 22, file: "rise", vol: 0.5 });
      for (let k = Math.round(s.dur * 0.12); k < Math.round(s.dur * 0.3); k += 4) sfx.push({ at: s.from + k, file: "tick", vol: 0.35 });
      sfx.push({ at: s.from + Math.round(s.dur * 0.36), file: "pop", vol: 0.6 }, { at: s.from + Math.round(s.dur * 0.5), file: "notify", vol: 0.6 },
        { at: s.from + Math.round(s.dur * 0.62), file: "impact", vol: 0.5 });
    }
  });
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Bg />
      {scenes.map((s) => {
        const local = f - s.from;
        const punch = interpolate(local, [0, 8], [1.08, 1], clamp);
        return (
          <Sequence key={s.id} from={s.from} durationInFrames={s.dur}>
            <AbsoluteFill style={{ transform: `scale(${punch})` }}>
              {FEATURES.includes(s.id) && <Head n={FEATURES.indexOf(s.id) + 1} title={TITLES[s.id][0]} color={TITLES[s.id][1]} />}
              {render(s.id, s.dur)}
            </AbsoluteFill>
          </Sequence>
        );
      })}
      {featIdx > 0 && <Progress n={featIdx} />}
      <Captions {...props} />
      {scenes.slice(1).map((s) => (
        <Sequence key={"flash" + s.id} from={s.from} durationInFrames={5}>
          <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f - s.from, [0, 4], [0.45, 0], clamp) }} />
        </Sequence>
      ))}
      <Audio src={v12("voiceover.mp3")} />
      {sfx.filter((x) => x.at >= 0).map((x, i) => (
        <Sequence key={i} from={x.at} durationInFrames={30}><Audio src={v12(`sfx/${x.file}.wav`)} volume={x.vol ?? 0.5} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
