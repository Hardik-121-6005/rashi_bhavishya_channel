import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { C, mono, sans, serif } from "./theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const S = (sec: number) => Math.round(sec * 30); // seconds -> frames (30 fps)

/** 0..1 spring that starts at `delay` frames. */
export const usePop = (delay = 0, damping = 18) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping, mass: 0.7, stiffness: 140 } });
};

/** Fades/lifts children in at `delay` frames. */
export const Pop: React.FC<{ delay?: number; y?: number; scale?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({
  delay = 0, y = 24, scale = false, style, children,
}) => {
  const p = usePop(delay);
  return (
    <div style={{ opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * y}px) scale(${scale ? 0.92 + 0.08 * p : 1})`, ...style }}>
      {children}
    </div>
  );
};

/** Warm dark room background with slow moving glow + film grain. */
export const Background: React.FC = () => {
  const f = useCurrentFrame();
  const x = 50 + Math.sin(f / 140) * 8;
  const y = 42 + Math.cos(f / 170) * 6;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 70% at ${x}% ${y}%, ${C.bgGlow} 0%, ${C.bg} 70%)` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)" }} />
      <svg width="100%" height="100%" style={{ position: "absolute", opacity: 0.07, mixBlendMode: "overlay" }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={Math.floor(f / 2) % 8} />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

/** Scene wrapper: fades in at start and out at the end of its Sequence. */
export const Scene: React.FC<{ dur: number; children: React.ReactNode; fadeOut?: boolean }> = ({ dur, children, fadeOut = true }) => {
  const f = useCurrentFrame();
  const inO = interpolate(f, [0, 8], [0, 1], clamp);
  const outO = fadeOut ? interpolate(f, [dur - 7, dur], [1, 0], clamp) : 1;
  const drift = interpolate(f, [0, dur], [0, -10]);
  return <AbsoluteFill style={{ opacity: Math.min(inO, outO), transform: `translateY(${drift}px)` }}>{children}</AbsoluteFill>;
};

/** Serif title, the reference video's signature: "Plain words *pink italic accent*". */
export const Title: React.FC<{ pre?: string; accent: string; post?: string; top?: number; size?: number; delay?: number }> = ({
  pre, accent, post, top = 120, size = 96, delay = 0,
}) => {
  const words: { t: string; a: boolean }[] = [
    ...(pre ? pre.split(" ").map((t) => ({ t, a: false })) : []),
    { t: accent, a: true },
    ...(post ? post.split(" ").map((t) => ({ t, a: false })) : []),
  ];
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", fontFamily: serif, fontSize: size, color: C.cream, letterSpacing: -1.5, lineHeight: 1.05 }}>
      {words.map((w, i) => (
        <Word key={i} delay={delay + i * 3} accent={w.a}>{w.t}</Word>
      ))}
    </div>
  );
};

const Word: React.FC<{ delay: number; accent: boolean; children: React.ReactNode }> = ({ delay, accent, children }) => {
  const p = usePop(delay, 20);
  return (
    <span style={{
      display: "inline-block", margin: "0 0.13em", opacity: Math.min(1, p * 1.5),
      transform: `translateY(${(1 - p) * 30}px)`, filter: `blur(${(1 - Math.min(1, p)) * 6}px)`,
      fontStyle: accent ? "italic" : "normal", color: accent ? C.pink : C.cream,
    }}>{children}</span>
  );
};

/** Small uppercase spaced label, like "EVERY PROMPT WE USED" in the reference. */
export const Kicker: React.FC<{ children: React.ReactNode; top?: number; delay?: number }> = ({ children, top = 150, delay = 0 }) => (
  <Pop delay={delay} style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center" }}>
    <span style={{ fontFamily: sans, fontSize: 20, letterSpacing: 6, color: C.muted, textTransform: "uppercase", fontWeight: 500 }}>
      <span style={{ display: "inline-block", width: 36, height: 1, background: C.dim, verticalAlign: "middle", marginRight: 16 }} />
      {children}
      <span style={{ display: "inline-block", width: 36, height: 1, background: C.dim, verticalAlign: "middle", marginLeft: 16 }} />
    </span>
  </Pop>
);

export const Card: React.FC<{ style?: React.CSSProperties; children: React.ReactNode; glow?: number }> = ({ style, children, glow = 0 }) => (
  <div style={{
    background: C.card, border: `1.5px solid ${glow > 0 ? `rgba(244,143,184,${0.25 + glow * 0.6})` : C.cardBorder}`,
    borderRadius: 22, boxShadow: `0 30px 60px rgba(0,0,0,0.35)${glow > 0 ? `, 0 0 ${50 * glow}px rgba(244,143,184,${0.25 * glow})` : ""}`,
    backdropFilter: "blur(6px)", ...style,
  }}>{children}</div>
);

/** Text typed out between `start` and `start+dur` frames. */
export const Type: React.FC<{ text: string; start: number; dur: number; caret?: boolean }> = ({ text, start, dur, caret = true }) => {
  const f = useCurrentFrame();
  const n = Math.floor(interpolate(f, [start, start + dur], [0, text.length], clamp));
  const typing = f >= start && n < text.length;
  const blink = Math.floor(f / 15) % 2 === 0;
  return (
    <span>
      {text.slice(0, n)}
      {caret && f >= start && (typing || blink) ? <span style={{ display: "inline-block", width: "0.55em", height: "1.05em", background: C.pink, verticalAlign: "text-bottom", marginLeft: 2, opacity: 0.9 }} /> : null}
    </span>
  );
};

/** Pink marker highlight that sweeps across the text at `at` frames (reference video style). */
export const Mark: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 10], [0, 100], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <span style={{
      backgroundImage: `linear-gradient(${C.pink}, ${C.pink})`, backgroundRepeat: "no-repeat", backgroundSize: `${p}% 100%`,
      color: p > 55 ? "#2a1820" : "inherit", borderRadius: 4, padding: "0 4px", margin: "0 -4px",
    }}>{children}</span>
  );
};

/** Terminal window. */
export const Terminal: React.FC<{ width: number; title?: string; children: React.ReactNode; style?: React.CSSProperties; fontSize?: number }> = ({
  width, title = "~/my-first-app", children, style, fontSize = 30,
}) => (
  <div style={{ width, borderRadius: 18, overflow: "hidden", background: C.term, border: `1.5px solid ${C.cardBorder}`, boxShadow: "0 40px 90px rgba(0,0,0,0.55)", ...style }}>
    <div style={{ height: 52, display: "flex", alignItems: "center", padding: "0 22px", gap: 10, borderBottom: `1px solid ${C.cardBorder}`, background: "rgba(255,255,255,0.025)" }}>
      {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c, opacity: 0.75 }} />)}
      <div style={{ flex: 1, textAlign: "center", fontFamily: sans, fontSize: 18, color: C.dim, marginRight: 60 }}>{title}</div>
    </div>
    <div style={{ padding: "30px 36px", fontFamily: mono, fontSize, color: C.cream, lineHeight: 1.7 }}>{children}</div>
  </div>
);

export const Prompt: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div><span style={{ color: C.pink }}>$ </span>{children}</div>
);

export const Check: React.FC<{ on: number; size?: number }> = ({ on, size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 34 34" style={{ flexShrink: 0 }}>
    <circle cx="17" cy="17" r="15" fill={on > 0 ? C.pink : "none"} stroke={on > 0 ? C.pink : C.dim} strokeWidth="2" opacity={0.4 + 0.6 * on} />
    <path d="M10 17.5 L15 22 L24 12" fill="none" stroke="#2a1820" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
      strokeDasharray="22" strokeDashoffset={22 * (1 - on)} />
  </svg>
);
