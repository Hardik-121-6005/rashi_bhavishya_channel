import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { accent, C, display, mono, sans, S } from "./theme";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Timing context for one scene: at(lineIndex, delaySec) -> frame inside the scene. */
export type Ctx = { at: (on?: number, d?: number) => number; dur: number; nLines: number };

export const usePop = (delay = 0, damping = 18) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping, mass: 0.7, stiffness: 130 } });
};

export const Pop: React.FC<{ at?: number; y?: number; x?: number; scale?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({
  at = 0, y = 22, x = 0, scale = false, style, children,
}) => {
  const p = usePop(at);
  const f = useCurrentFrame();
  if (f < at) return <div style={{ ...style, opacity: 0 }}>{children}</div>;
  return (
    <div style={{ opacity: Math.min(1, p * 1.4), transform: `translate(${(1 - p) * x}px, ${(1 - p) * y}px) scale(${scale ? 0.94 + 0.06 * p : 1})`, ...style }}>
      {children}
    </div>
  );
};

/* ───────────── Background: ink navy, dot grid, drifting aurora ───────────── */
export const Background: React.FC = () => {
  const f = useCurrentFrame();
  const a = f / 30;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(160deg, ${C.ink2} 0%, ${C.ink} 55%, #070b17 100%)` }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle 520px at ${22 + Math.sin(a / 9) * 6}% ${28 + Math.cos(a / 11) * 8}%, rgba(94,234,212,0.10), transparent 70%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle 640px at ${78 + Math.cos(a / 10) * 6}% ${70 + Math.sin(a / 13) * 8}%, rgba(167,139,250,0.12), transparent 70%)` }} />
      <AbsoluteFill style={{
        backgroundImage: "radial-gradient(rgba(170,185,255,0.13) 1.3px, transparent 1.4px)", backgroundSize: "36px 36px",
        backgroundPosition: `${(f * 0.15) % 36}px 0px`,
        maskImage: "radial-gradient(ellipse 80% 75% at 50% 50%, black 30%, transparent 100%)",
        WebkitMaskImage: "radial-gradient(ellipse 80% 75% at 50% 50%, black 30%, transparent 100%)",
      }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 60%, rgba(0,0,0,0.5) 100%)" }} />
    </AbsoluteFill>
  );
};

/* ───────────── Headline: bold grotesque + ONE amber italic serif accent ───────────── */
export const Headline: React.FC<{ pre?: string; acc?: string; post?: string; at?: number; size?: number; align?: "left" | "center"; style?: React.CSSProperties }> = ({
  pre, acc, post, at = 0, size = 64, align = "left", style,
}) => {
  const words: { t: string; a: boolean }[] = [
    ...(pre ? pre.split(" ").map((t) => ({ t, a: false })) : []),
    ...(acc ? [{ t: acc, a: true }] : []),
    ...(post ? post.split(" ").map((t) => ({ t, a: false })) : []),
  ];
  return (
    <div style={{ fontFamily: display, fontWeight: 800, fontSize: size, color: C.text, letterSpacing: -size * 0.025, lineHeight: 1.08, textAlign: align, ...style }}>
      {words.map((w, i) => <Word key={i} at={at + i * 2} a={w.a} size={size}>{w.t}</Word>)}
    </div>
  );
};
const Word: React.FC<{ at: number; a: boolean; size: number; children: React.ReactNode }> = ({ at, a, size, children }) => {
  const p = usePop(at, 20);
  const f = useCurrentFrame();
  const u = interpolate(f, [at + 8, at + 22], [0, 100], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <span style={{
      display: "inline-block", marginRight: "0.24em", opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 26}px)`,
      fontFamily: a ? accent : display, fontStyle: a ? "italic" : "normal", fontWeight: a ? 600 : 800, color: a ? C.amber : C.text,
      letterSpacing: a ? 0 : undefined, position: "relative",
    }}>
      {children}
      {a && <span style={{ position: "absolute", left: 0, bottom: size * 0.02, height: Math.max(3, size * 0.06), width: `${u}%`, background: C.amber, opacity: 0.35, borderRadius: 4 }} />}
    </span>
  );
};

/* ───────────── Chrome: chapter chip (top) + chapter rail (bottom) ───────────── */
export const ChapterChip: React.FC<{ num: number; title: string }> = ({ num, title }) => (
  <div style={{ position: "absolute", top: 40, left: 80, display: "flex", alignItems: "center", gap: 14, fontFamily: sans }}>
    <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 20, color: C.ink, background: C.amber, borderRadius: 8, padding: "4px 10px" }}>{String(num).padStart(2, "0")}</div>
    <div style={{ fontSize: 22, fontWeight: 600, color: C.muted, letterSpacing: 0.5 }}>{title}</div>
  </div>
);

export const Rail: React.FC<{ labels: string[]; current: number; progress: number }> = ({ labels, current, progress }) => (
  <div style={{ position: "absolute", left: 80, right: 80, bottom: 34, display: "flex", gap: 10 }}>
    {labels.map((l, i) => {
      const fill = i < current ? 1 : i === current ? progress : 0;
      return (
        <div key={l} style={{ flex: 1 }}>
          <div style={{ height: 5, borderRadius: 3, background: C.faint, overflow: "hidden" }}>
            <div style={{ height: 5, width: `${fill * 100}%`, background: i === current ? C.amber : "rgba(255,184,77,0.45)" }} />
          </div>
          <div style={{ marginTop: 8, fontFamily: sans, fontSize: 17, fontWeight: i === current ? 700 : 500, color: i === current ? C.text : C.dim, letterSpacing: 0.3 }}>{l}</div>
        </div>
      );
    })}
  </div>
);

/* ───────────── Key points panel (subtitle points, one by one, they stay) ───────────── */
export const Points: React.FC<{ items: { t: string; at: number }[] }> = ({ items }) => {
  const f = useCurrentFrame();
  const shown = items.filter((p) => f >= p.at);
  const cur = shown.length - 1;
  return (
    <div style={{ position: "absolute", left: 1210, top: 236, width: 630 }}>
      <Pop at={items.length ? Math.max(0, items[0].at - 6) : 0}>
        <div style={{ fontFamily: sans, fontSize: 17, fontWeight: 700, letterSpacing: 4, color: C.dim, marginBottom: 22 }}>KEY POINTS</div>
      </Pop>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {items.map((p, i) => (
          <Pop key={i} at={p.at} x={30} y={0}>
            <div style={{
              display: "flex", gap: 18, alignItems: "flex-start", padding: "16px 20px", borderRadius: 16,
              background: i === cur ? "rgba(255,184,77,0.08)" : C.panel,
              border: `1.5px solid ${i === cur ? "rgba(255,184,77,0.45)" : C.panelBorder}`,
              opacity: i === cur ? 1 : 0.78,
            }}>
              <div style={{
                flexShrink: 0, width: 36, height: 36, borderRadius: 10, fontFamily: mono, fontWeight: 700, fontSize: 18,
                display: "flex", alignItems: "center", justifyContent: "center",
                background: i === cur ? C.amber : C.faint, color: i === cur ? C.ink : C.muted,
              }}>{i + 1}</div>
              <div style={{ fontFamily: sans, fontSize: 28, lineHeight: 1.3, fontWeight: 600, color: C.text, paddingTop: 1 }}>{p.t}</div>
            </div>
          </Pop>
        ))}
      </div>
    </div>
  );
};

/* ───────────── Shared building blocks ───────────── */
export const Panel: React.FC<{ style?: React.CSSProperties; glow?: number; children: React.ReactNode }> = ({ style, glow = 0, children }) => (
  <div style={{
    background: C.panel, border: `1.5px solid ${glow > 0 ? `rgba(255,184,77,${0.3 + 0.55 * glow})` : C.panelBorder}`, borderRadius: 20,
    boxShadow: `0 24px 60px rgba(0,0,0,0.35)${glow > 0 ? `, 0 0 ${40 * glow}px rgba(255,184,77,${0.22 * glow})` : ""}`, ...style,
  }}>{children}</div>
);

export const Badge: React.FC<{ t: string; c?: string; size?: number }> = ({ t, c = C.amber, size = 64 }) => (
  <div style={{
    width: size, height: size, borderRadius: size * 0.28, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
    background: `${c}22`, border: `1.5px solid ${c}66`, color: c, fontFamily: mono, fontWeight: 700, fontSize: size * (t.length > 2 ? 0.3 : 0.38),
  }}>{t}</div>
);

export const Typed: React.FC<{ text: string; at: number; cps?: number; caret?: boolean }> = ({ text, at, cps = 28, caret = false }) => {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.min(text.length, Math.floor(((f - at) / 30) * cps)));
  const typing = f >= at && n < text.length;
  return (
    <span>
      {text.slice(0, n)}
      {caret && f >= at && (typing || Math.floor(f / 15) % 2 === 0) ? <span style={{ display: "inline-block", width: "0.5em", height: "1em", background: C.amber, verticalAlign: "text-bottom", marginLeft: 2 }} /> : null}
    </span>
  );
};

/** amber marker sweep behind text */
export const Mark: React.FC<{ at: number; c?: string; children: React.ReactNode }> = ({ at, c = C.amber, children }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 10], [0, 100], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <span style={{ backgroundImage: `linear-gradient(${c}, ${c})`, backgroundRepeat: "no-repeat", backgroundSize: `${p}% 100%`, color: p > 55 ? C.ink : "inherit", borderRadius: 5, padding: "0 5px", margin: "0 -5px" }}>{children}</span>
  );
};

export const Check: React.FC<{ on: number; size?: number; c?: string }> = ({ on, size = 30, c = C.mint }) => (
  <svg width={size} height={size} viewBox="0 0 34 34" style={{ flexShrink: 0 }}>
    <circle cx="17" cy="17" r="15" fill={on > 0 ? c : "none"} stroke={on > 0 ? c : C.dim} strokeWidth="2" />
    <path d="M10 17.5 L15 22 L24 12" fill="none" stroke={C.ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="22" strokeDashoffset={22 * (1 - on)} />
  </svg>
);

export const Small: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ fontFamily: sans, fontSize: 17, fontWeight: 700, letterSpacing: 3, color: C.dim, textTransform: "uppercase", ...style }}>{children}</div>
);

export const S_ = S;
export { C, mono, sans, display, accent };
