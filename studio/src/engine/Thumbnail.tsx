import React from "react";
import { AbsoluteFill } from "remotion";
import { accent, accentStyle, applyLook, C, display, lookVars, mono, sans } from "./theme";

/**
 * Generic YouTube thumbnail (1280×720), driven by props from videos/<NN>/thumbnails.json:
 *  layout "title_panel": { pill, big: ["CLAUDE","CODE"], accent: "for Beginners", panel: ["$ claude", "> build my first app", "✓ 3 files created"], badge: "LIVE 🚀" }
 *  layout "from_to":     { title: "Zero to", accent: "Deployed", from: "EMPTY FOLDER", to: "LIVE APP ✓", pill }
 *  layout "title_list":  { big: ["Start", "coding", "with"], accent: "AI", pill, list: ["Install", "CLAUDE.md", ...] }
 * Rules: ≤ 5 big words, one amber accent, readable at phone size (check at 20% zoom).
 */
export type ThumbProps = { layout: "title_panel" | "from_to" | "title_list"; [k: string]: any };

const Bg: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <AbsoluteFill style={{ background: `linear-gradient(150deg, ${C.bg} 0%, ${C.bg2} 55%, ${C.bg3} 100%)` }}>
    <AbsoluteFill style={{ background: `radial-gradient(circle 420px at ${x}% ${y}%, rgba(${C.amberRgb},0.28), transparent 70%)` }} />
    <AbsoluteFill style={{ background: `radial-gradient(circle 380px at 10% 95%, rgba(${C.mintRgb},0.16), transparent 70%)` }} />
    <AbsoluteFill style={{ background: "radial-gradient(circle 380px at 95% 0%, rgba(167,139,250,0.22), transparent 70%)" }} />
    <AbsoluteFill style={{ backgroundImage: `radial-gradient(rgba(${C.lineRgb},0.16) 1.5px, transparent 1.6px)`, backgroundSize: "30px 30px",
      maskImage: "radial-gradient(ellipse 70% 70% at 50% 50%, black 20%, transparent 100%)", WebkitMaskImage: "radial-gradient(ellipse 70% 70% at 50% 50%, black 20%, transparent 100%)" }} />
  </AbsoluteFill>
);
const Pill: React.FC<{ t?: string; size?: number }> = ({ t, size = 30 }) => (t ? (
  <div style={{ display: "inline-block", fontFamily: sans, fontWeight: 800, fontSize: size, letterSpacing: 2, color: C.ink, background: C.amber, borderRadius: 12, padding: "8px 18px" }}>{t}</div>
) : null);
const Acc: React.FC<{ t: string; size: number }> = ({ t, size }) => (
  <span style={{ fontFamily: accent, fontStyle: accentStyle(), fontWeight: 600, fontSize: size, color: C.amber, letterSpacing: 0, textShadow: `0 6px 30px rgba(${C.amberRgb},0.35)` }}>{t}</span>
);
const Dots = () => <>{["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}</>;

const TitlePanel: React.FC<ThumbProps> = (p) => (
  <AbsoluteFill>
    <Bg x={78} y={50} />
    <div style={{ position: "absolute", left: 64, top: 70 }}>
      <Pill t={p.pill} />
      <div style={{ fontFamily: display, fontWeight: 800, fontSize: p.bigSize ?? 168, lineHeight: 0.88, color: C.text, letterSpacing: -6, marginTop: 30, textShadow: "0 8px 30px rgba(0,0,0,0.5)" }}>
        {(p.big ?? []).map((w: string, i: number) => <div key={i}>{w}</div>)}
      </div>
      {p.accent && <div style={{ marginTop: 10 }}><Acc t={p.accent} size={p.accentSize ?? 98} /></div>}
    </div>
    {p.panel && (
      <div style={{ position: "absolute", right: -70, top: 120, width: 590, transform: "perspective(1200px) rotateY(-16deg) rotateZ(3deg)" }}>
        <div style={{ borderRadius: 22, overflow: "hidden", background: C.codeBg, border: `2px solid rgba(${C.lineRgb},0.25)`, boxShadow: `0 40px 80px rgba(0,0,0,0.6), 0 0 80px rgba(${C.amberRgb},0.18)` }}>
          <div style={{ height: 46, display: "flex", alignItems: "center", gap: 10, padding: "0 20px", borderBottom: `1px solid rgba(${C.lineRgb},0.15)` }}><Dots /></div>
          <div style={{ padding: "24px 30px", fontFamily: mono, fontSize: 34, lineHeight: 1.6 }}>
            {p.panel.map((l: string, i: number) => (
              <div key={i} style={{ color: l.startsWith("✓") ? C.mint : l.startsWith("$") ? C.text : C.muted }}>
                {l.startsWith("$") ? <><span style={{ color: C.amber }}>$ </span>{l.slice(2)}</> : l}
              </div>
            ))}
            {p.badge && <div style={{ marginTop: 10, display: "inline-block", fontFamily: sans, fontWeight: 800, fontSize: 40, color: C.ink, background: C.mint, borderRadius: 14, padding: "6px 20px" }}>{p.badge}</div>}
          </div>
        </div>
      </div>
    )}
  </AbsoluteFill>
);

const FromTo: React.FC<ThumbProps> = (p) => (
  <AbsoluteFill>
    <Bg x={72} y={62} />
    <div style={{ position: "absolute", top: 44, left: 0, right: 0, textAlign: "center", fontFamily: display, fontWeight: 800, fontSize: 118, color: C.text, letterSpacing: -4, lineHeight: 1 }}>
      {p.title} <Acc t={p.accent} size={118} />
    </div>
    <div style={{ position: "absolute", top: 230, left: 70, right: 70, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ width: 380, height: 330, borderRadius: 28, border: `4px dashed rgba(${C.lineRgb},0.35)`, display: "flex", alignItems: "center", justifyContent: "center", background: `rgba(${C.lineRgb},0.05)`,
        fontFamily: sans, fontWeight: 800, fontSize: 44, color: C.muted, textAlign: "center", padding: 20 }}>{p.from}</div>
      <svg width="190" height="110" viewBox="0 0 190 110"><path d="M10 55 H150 M115 15 L165 55 L115 95" fill="none" stroke={C.amber} strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <div style={{ width: 430, height: 360, borderRadius: 28, background: C.win, border: `4px solid ${C.mint}`, boxShadow: `0 0 70px rgba(${C.mintRgb},0.4)`,
        display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontWeight: 900, fontSize: 54, color: C.mint, textAlign: "center", padding: 20 }}>{p.to}</div>
    </div>
    <div style={{ position: "absolute", bottom: 40, left: 0, right: 0, textAlign: "center" }}><Pill t={p.pill} size={34} /></div>
  </AbsoluteFill>
);

const TitleList: React.FC<ThumbProps> = (p) => {
  const cols = [C.amber, C.lilac, C.sky, C.mint, C.lilac, C.coral, C.amber];
  return (
    <AbsoluteFill>
      <Bg x={30} y={45} />
      <div style={{ position: "absolute", left: 64, top: 120 }}>
        <div style={{ fontFamily: display, fontWeight: 800, fontSize: 132, lineHeight: 0.95, color: C.text, letterSpacing: -5 }}>
          {(p.big ?? []).map((w: string, i: number, a: string[]) => <div key={i}>{w}{i === a.length - 1 && p.accent ? <> <Acc t={p.accent} size={132} /></> : null}</div>)}
        </div>
        <div style={{ marginTop: 28 }}><Pill t={p.pill} size={32} /></div>
      </div>
      <div style={{ position: "absolute", right: 60, top: 70, display: "flex", flexDirection: "column", gap: 14, transform: "rotate(-3deg)" }}>
        {(p.list ?? []).slice(0, 6).map((s: string, i: number) => (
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

export const Thumbnail: React.FC<ThumbProps> = (p) => {
  applyLook(p.look);
  return (
    <AbsoluteFill style={lookVars(p.look) as React.CSSProperties}>
      {p.layout === "from_to" ? <FromTo {...p} /> : p.layout === "title_list" ? <TitleList {...p} /> : <TitlePanel {...p} />}
    </AbsoluteFill>
  );
};
