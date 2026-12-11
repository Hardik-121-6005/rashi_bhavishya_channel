import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { accent, accentStyle, C, display, mono, sans } from "./theme";
import { clamp, Ctx, Pop, useLayout, usePop } from "./kit";

// Channel branding. Values come from brand/brand.json (passed in as v.brand by the engine).
export type Brand = {
  channel_name: string; handle?: string; tagline?: string; monogram?: string;
  intro_sound?: string; outro_sound?: string; logo_image?: string; // files inside studio/public/brand/ (optional)
};

const Monogram: React.FC<{ text: string; size: number; glow?: number; img?: string }> = ({ text, size, glow = 1, img }) => img ? (
  <Img src={staticFile(img)} style={{ width: size, height: size, borderRadius: size * 0.28, objectFit: "cover", boxShadow: `0 0 ${60 * glow}px rgba(${C.amberRgb},${0.45 * glow}), 0 20px 40px rgba(0,0,0,0.4)` }} />
) : (
  <div style={{
    width: size, height: size, borderRadius: size * 0.28, background: `linear-gradient(140deg, ${C.amber}, ${C.amber2})`,
    display: "flex", alignItems: "center", justifyContent: "center", fontFamily: display, fontWeight: 800, fontSize: size * 0.42,
    color: C.ink, letterSpacing: -1, boxShadow: `0 0 ${60 * glow}px rgba(${C.amberRgb},${0.45 * glow}), 0 20px 40px rgba(0,0,0,0.4)`,
  }}>{text}</div>
);

/* Intro sting (≈3–4 s): monogram pops, channel name wipes in, tagline fades, light sweep. */
export const BrandIntro: React.FC<{ v: any; ctx: Ctx }> = ({ v }) => {
  const b: Brand = v.brand;
  const f = useCurrentFrame();
  const m = usePop(4, 14);
  const wipe = interpolate(f, [12, 34], [0, 100], { ...clamp, easing: Easing.out(Easing.cubic) });
  const sweep = interpolate(f, [8, 40], [-30, 130], clamp);
  const lay = useLayout();
  if (!lay.wide) {
    return (
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        {b.intro_sound && <Sequence from={0}><Audio src={staticFile(b.intro_sound)} /></Sequence>}
        <div style={{ position: "absolute", top: 0, bottom: 0, width: 260, left: `${sweep}%`, background: `linear-gradient(90deg, transparent, rgba(${C.amberRgb},0.10), transparent)`, transform: "skewX(-18deg)" }} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36, padding: "0 60px" }}>
          <div style={{ transform: `scale(${0.4 + 0.6 * m}) rotate(${(1 - m) * -25}deg)`, opacity: Math.min(1, m * 1.5) }}>
            <Monogram text={b.monogram ?? b.channel_name.slice(0, 2).toUpperCase()} size={180} img={b.logo_image} />
          </div>
          <div style={{ fontFamily: display, fontWeight: 800, fontSize: 100, color: C.text, letterSpacing: -3, lineHeight: 1.02, textAlign: "center",
            clipPath: `inset(0 ${100 - wipe}% 0 0)` }}>{b.channel_name}</div>
          {b.tagline && <Pop at={30}><div style={{ fontFamily: accent, fontStyle: accentStyle(), fontSize: 42, color: C.amber, textAlign: "center" }}>{b.tagline}</div></Pop>}
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      {b.intro_sound && <Sequence from={0}><Audio src={staticFile(b.intro_sound)} /></Sequence>}
      <div style={{ position: "absolute", top: 0, bottom: 0, width: 260, left: `${sweep}%`, background: `linear-gradient(90deg, transparent, rgba(${C.amberRgb},0.10), transparent)`, transform: "skewX(-18deg)" }} />
      <div style={{ display: "flex", alignItems: "center", gap: 44 }}>
        <div style={{ transform: `scale(${0.4 + 0.6 * m}) rotate(${(1 - m) * -25}deg)`, opacity: Math.min(1, m * 1.5) }}>
          <Monogram text={b.monogram ?? b.channel_name.slice(0, 2).toUpperCase()} size={190} img={b.logo_image} />
        </div>
        <div>
          <div style={{ fontFamily: display, fontWeight: 800, fontSize: 120, color: C.text, letterSpacing: -4, lineHeight: 1,
            clipPath: `inset(0 ${100 - wipe}% 0 0)` }}>{b.channel_name}</div>
          {b.tagline && <Pop at={30}><div style={{ fontFamily: accent, fontStyle: accentStyle(), fontSize: 46, color: C.amber, marginTop: 14 }}>{b.tagline}</div></Pop>}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* End screen (hold 15–20 s). The dashed boxes mark where YouTube's end-screen elements go:
   two videos (left/right) and the Subscribe circle (centre). Add those elements in YouTube Studio on top. */
export const BrandOutro: React.FC<{ v: any; ctx: Ctx }> = ({ v, ctx }) => {
  const b: Brand = v.brand;
  const lay = useLayout();
  if (!lay.wide) {
    // Shorts / Reels / feed have no end-screen elements: a clean channel card instead
    return (
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        {b.outro_sound && <Audio src={staticFile(b.outro_sound)} />}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30, padding: "0 60px", marginTop: lay.tall ? -200 : 0 }}>
          <Pop at={0}><div style={{ fontFamily: display, fontWeight: 800, fontSize: 84, color: C.text, letterSpacing: -2, textAlign: "center", lineHeight: 1.05 }}>
            {v.title ?? "Thanks for"} <span style={{ fontFamily: accent, fontStyle: accentStyle(), fontWeight: 600, color: C.amber }}>{v.acc ?? "watching"}</span></div></Pop>
          <Pop at={10} scale><Monogram text={b.monogram ?? b.channel_name.slice(0, 2).toUpperCase()} size={150} glow={0.7} img={b.logo_image} /></Pop>
          <Pop at={16}><div style={{ fontFamily: sans, fontSize: 36, color: C.text, fontWeight: 700, textAlign: "center" }}>{b.channel_name}
            {b.handle && <div style={{ fontFamily: mono, fontWeight: 400, fontSize: 30, color: C.muted, marginTop: 8 }}>{b.handle}</div>}</div></Pop>
        </div>
      </AbsoluteFill>
    );
  }
  const box = (label: string, at: number) => (
    <Pop at={at} scale>
      <div style={{ width: 620, height: 349, borderRadius: 22, border: `3px dashed rgba(${C.lineRgb},0.30)`, background: `rgba(${C.lineRgb},0.05)`,
        display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontWeight: 700, fontSize: 30, color: C.dim, letterSpacing: 2 }}>{label}</div>
    </Pop>
  );
  return (
    <AbsoluteFill>
      {b.outro_sound && <Audio src={staticFile(b.outro_sound)} />}
      <div style={{ position: "absolute", top: 90, left: 0, right: 0, textAlign: "center", fontFamily: display, fontWeight: 800, fontSize: 84, color: C.text, letterSpacing: -2 }}>
        <Pop at={0}>{v.title ?? "Thanks for"} <span style={{ fontFamily: accent, fontStyle: accentStyle(), fontWeight: 600, color: C.amber }}>{v.acc ?? "watching"}</span></Pop>
      </div>
      <div style={{ position: "absolute", top: 300, left: 110, right: 110, display: "flex", justifyContent: "space-between" }}>
        {box(v.left ?? "WATCH NEXT", 8)}
        {box(v.right ?? "RECOMMENDED", 14)}
      </div>
      <div style={{ position: "absolute", top: 700, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <Pop at={20} scale><Monogram text={b.monogram ?? b.channel_name.slice(0, 2).toUpperCase()} size={150} glow={0.7} img={b.logo_image} /></Pop>
        <Pop at={26}>
          <div style={{ fontFamily: sans, fontSize: 32, color: C.text, fontWeight: 700 }}>{b.channel_name}
            {b.handle && <span style={{ fontFamily: mono, fontWeight: 400, color: C.muted, marginLeft: 16 }}>{b.handle}</span>}</div>
        </Pop>
      </div>
    </AbsoluteFill>
  );
};
