import React from "react";
import { AbsoluteFill } from "remotion";
import { accent, C, display, mono, sans } from "./theme";

// YouTube thumbnails, 1280×720. Rule: ≤ 5 big words, huge contrast, one amber accent, readable at phone size.

const Bg: React.FC<{ glowX?: number; glowY?: number }> = ({ glowX = 75, glowY = 45 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(150deg, #16204a 0%, ${C.ink} 55%, #05070f 100%)` }}>
    <AbsoluteFill style={{ background: `radial-gradient(circle 420px at ${glowX}% ${glowY}%, rgba(255,184,77,0.28), transparent 70%)` }} />
    <AbsoluteFill style={{ background: "radial-gradient(circle 380px at 10% 95%, rgba(94,234,212,0.16), transparent 70%)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(circle 380px at 95% 0%, rgba(167,139,250,0.22), transparent 70%)" }} />
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(170,185,255,0.16) 1.5px, transparent 1.6px)", backgroundSize: "30px 30px",
      maskImage: "radial-gradient(ellipse 70% 70% at 50% 50%, black 20%, transparent 100%)", WebkitMaskImage: "radial-gradient(ellipse 70% 70% at 50% 50%, black 20%, transparent 100%)" }} />
  </AbsoluteFill>
);

const Pill: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ display: "inline-block", fontFamily: sans, fontWeight: 800, fontSize: 30, letterSpacing: 2, color: C.ink, background: C.amber, borderRadius: 12, padding: "8px 18px", ...style }}>{children}</div>
);

const Win: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; title?: string }> = ({ children, style, title = "Terminal" }) => (
  <div style={{ borderRadius: 22, overflow: "hidden", background: "#0b1124", border: "2px solid rgba(165,180,255,0.25)", boxShadow: "0 40px 80px rgba(0,0,0,0.6), 0 0 80px rgba(255,184,77,0.18)", ...style }}>
    <div style={{ height: 46, display: "flex", alignItems: "center", gap: 10, padding: "0 20px", borderBottom: "1px solid rgba(165,180,255,0.15)" }}>
      {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}
      <div style={{ marginLeft: 14, fontFamily: sans, fontSize: 18, color: C.dim }}>{title}</div>
    </div>
    <div style={{ padding: "24px 30px", fontFamily: mono, fontSize: 34, lineHeight: 1.6, color: C.text }}>{children}</div>
  </div>
);

/* A ─ "CLAUDE CODE for Beginners" + tilted terminal */
export const ThumbA: React.FC = () => (
  <AbsoluteFill>
    <Bg glowX={78} glowY={50} />
    <div style={{ position: "absolute", left: 64, top: 70 }}>
      <Pill>FULL GUIDE · 15 MIN</Pill>
      <div style={{ fontFamily: display, fontWeight: 800, fontSize: 168, lineHeight: 0.88, color: C.text, letterSpacing: -6, marginTop: 30, textShadow: "0 8px 30px rgba(0,0,0,0.5)" }}>CLAUDE<br />CODE</div>
      <div style={{ fontFamily: accent, fontStyle: "italic", fontWeight: 600, fontSize: 98, color: C.amber, marginTop: 10, textShadow: "0 6px 30px rgba(255,184,77,0.35)" }}>for Beginners</div>
    </div>
    <div style={{ position: "absolute", right: -70, top: 120, width: 590, transform: "perspective(1200px) rotateY(-16deg) rotateZ(3deg)" }}>
      <Win>
        <div><span style={{ color: C.amber }}>$ </span>claude</div>
        <div style={{ color: C.muted }}>&gt; build my first app</div>
        <div style={{ color: C.mint }}>✓ 3 files created</div>
        <div style={{ color: C.mint }}>✓ tests passed</div>
        <div style={{ marginTop: 10, display: "inline-block", fontFamily: sans, fontWeight: 800, fontSize: 40, color: C.ink, background: C.mint, borderRadius: 14, padding: "6px 20px" }}>LIVE 🚀</div>
      </Win>
    </div>
  </AbsoluteFill>
);

/* B ─ "Empty folder → Live app" */
export const ThumbB: React.FC = () => (
  <AbsoluteFill>
    <Bg glowX={72} glowY={62} />
    <div style={{ position: "absolute", top: 44, left: 0, right: 0, textAlign: "center", fontFamily: display, fontWeight: 800, fontSize: 118, color: C.text, letterSpacing: -4, lineHeight: 1 }}>
      Zero to <span style={{ fontFamily: accent, fontStyle: "italic", fontWeight: 600, color: C.amber, letterSpacing: 0 }}>Deployed</span>
    </div>
    <div style={{ position: "absolute", top: 230, left: 70, right: 70, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ width: 380, height: 330, borderRadius: 28, border: "4px dashed rgba(165,180,255,0.35)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, background: "rgba(150,165,255,0.05)" }}>
        <svg width="150" height="120" viewBox="0 0 150 120"><path d="M8 22 Q8 10 20 10 H58 L72 26 H130 Q142 26 142 38 V100 Q142 112 130 112 H20 Q8 112 8 100 Z" fill="none" stroke={C.muted} strokeWidth="7" strokeLinejoin="round" /></svg>
        <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 40, color: C.muted, letterSpacing: 1 }}>EMPTY FOLDER</div>
      </div>
      <svg width="190" height="110" viewBox="0 0 190 110"><path d="M10 55 H150 M115 15 L165 55 L115 95" fill="none" stroke={C.amber} strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <div style={{ width: 430, height: 360, borderRadius: 28, overflow: "hidden", background: "#0f1630", border: `4px solid ${C.mint}`, boxShadow: `0 0 70px rgba(94,234,212,0.4)` }}>
        <div style={{ height: 52, display: "flex", alignItems: "center", gap: 10, padding: "0 20px", background: "#0c1329" }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}
          <div style={{ marginLeft: 10, flex: 1, height: 24, borderRadius: 12, background: "rgba(255,255,255,0.08)" }} />
        </div>
        <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ height: 34, width: "70%", borderRadius: 8, background: "rgba(255,184,77,0.75)" }} />
          <div style={{ display: "flex", gap: 14 }}>{[0, 1, 2].map((i) => <div key={i} style={{ flex: 1, height: 100, borderRadius: 12, background: "rgba(167,139,250,0.3)" }} />)}</div>
          <div style={{ alignSelf: "center", fontFamily: sans, fontWeight: 900, fontSize: 52, color: C.mint }}>LIVE APP ✓</div>
        </div>
      </div>
    </div>
    <div style={{ position: "absolute", bottom: 40, left: 0, right: 0, textAlign: "center" }}>
      <Pill style={{ fontSize: 34 }}>with CLAUDE CODE · beginner guide</Pill>
    </div>
  </AbsoluteFill>
);

/* C ─ "Start coding with AI" + step stack */
export const ThumbC: React.FC = () => {
  const steps = ["Install", "CLAUDE.md", "GitHub", "Any language", "Skills", "Deploy"];
  const cols = [C.amber, C.lilac, C.sky, C.mint, C.lilac, C.coral];
  return (
    <AbsoluteFill>
      <Bg glowX={30} glowY={45} />
      <div style={{ position: "absolute", left: 64, top: 120 }}>
        <div style={{ fontFamily: display, fontWeight: 800, fontSize: 132, lineHeight: 0.95, color: C.text, letterSpacing: -5 }}>Start<br />coding</div>
        <div style={{ fontFamily: display, fontWeight: 800, fontSize: 132, lineHeight: 1, color: C.text, letterSpacing: -5 }}>
          with <span style={{ fontFamily: accent, fontStyle: "italic", fontWeight: 600, color: C.amber, letterSpacing: 0 }}>AI</span>
        </div>
        <Pill style={{ marginTop: 28, fontSize: 32 }}>CLAUDE CODE · FULL COURSE</Pill>
      </div>
      <div style={{ position: "absolute", right: 60, top: 70, display: "flex", flexDirection: "column", gap: 14, transform: "rotate(-3deg)" }}>
        {steps.map((s, i) => (
          <div key={s} style={{ width: 470, display: "flex", alignItems: "center", gap: 20, padding: "14px 22px", borderRadius: 18, background: "rgba(15,22,48,0.92)",
            border: `2.5px solid ${cols[i]}`, transform: `translateX(${(i % 2) * 34}px)`, boxShadow: "0 16px 30px rgba(0,0,0,0.45)" }}>
            <div style={{ width: 54, height: 54, borderRadius: 14, background: cols[i], color: C.ink, fontFamily: mono, fontWeight: 800, fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
            <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 40, color: C.text }}>{s}</div>
            <div style={{ marginLeft: "auto", fontSize: 34, color: C.mint }}>✓</div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
