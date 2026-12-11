import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";
import { loadFont as loadTeko } from "@remotion/google-fonts/Teko";
import { loadFont as loadMukta } from "@remotion/google-fonts/Mukta";
import { loadFont as loadYatra } from "@remotion/google-fonts/YatraOne";
import { loadFont as loadRozha } from "@remotion/google-fonts/RozhaOne";

/**
 * Poster-style cover / thumbnail for Shorts and Reels (1080×1920), driven by props from videos/<NN>/covers.json.
 * Render: tools/scripts/render_covers.py videos/<NN>   → upload/thumbnails/cover_a|b|c.jpg
 *
 * Common props: layout, palette ("pop" | "night" | "hot"), kicker, lines[] (*word* = highlighted), stickers[], cta, arrow
 *  layout "shock":  hero = { images: ["v12/cover/a.jpg", ...] (1–3 phones) } or { emoji: "🤖", ring: "AI" }
 *  layout "versus": a = { emoji, title, sub, size? } (the "before", grey ✗), b = { … } (the "after", glowing ✓), mid = "VS" | "arrow"
 *  layout "count":  num = "7", label = "FREE FEATURES", list = ["🔗 Paste a link", ...] (≤ 8)
 *  layout "poster": image = "<VID>/cover/scene.png" full-bleed (a still of the video; imagePos = CSS object-position,
 *                   imageY = push the picture down in px so faces sit below the headline, imageScale),
 *                   kicker, lines (Hindi works: Devanagari uses Teko / Mukta), cta. Calm, for story / devotional Reels.
 * Safe zone: keep everything important between y 240 and 1680 (Instagram grid shows the centre 3:4 crop).
 */
// Latin faces first; Devanagari falls through to Teko (condensed, like Anton) / Mukta, so Hindi covers render properly.
const { fontFamily: TEKO } = loadTeko("normal", { weights: ["600", "700"], subsets: ["devanagari", "latin"] });
const { fontFamily: MUKTA } = loadMukta("normal", { weights: ["800"], subsets: ["devanagari", "latin"] });
const ANTON = `${loadAnton("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily}, ${TEKO}`;
const POP = `${loadPoppins("normal", { weights: ["700", "800", "900"], subsets: ["latin"] }).fontFamily}, ${MUKTA}`;
const DEVA = /[\u0900-\u097F]/;
const YATRA = loadYatra("normal", { weights: ["400"], subsets: ["devanagari", "latin"] }).fontFamily;
const ROZHA = loadRozha("normal", { weights: ["400"], subsets: ["devanagari", "latin"] }).fontFamily;

type Pal = { bg: [string, string, string]; acc: string; acc2: string; glow: string; ink: string; cta2?: string };
const PALETTES: Record<string, Pal> = {
  pop: { bg: ["#12063f", "#3b1590", "#7c3aed"], acc: "#FFE14D", acc2: "#FF3D7F", glow: "#22D3EE", ink: "#0B0820" },
  night: { bg: ["#03050d", "#0a1440", "#1f3aa8"], acc: "#FFE14D", acc2: "#22D3EE", glow: "#4C6FFA", ink: "#05070f" },
  // राशि-भविष्य channel ("yantra" look): brass on night blue, no pop colours
  yantra: { bg: ["#05071a", "#0e1236", "#1a1b48"], acc: "#e9bf6a", acc2: "#b07d2c", glow: "#d6a756", ink: "#1a1206", cta2: "#7a5214" },
  hot: { bg: ["#1a0005", "#7a0b26", "#e0301e"], acc: "#FFE14D", acc2: "#22D3EE", glow: "#FF7A00", ink: "#120004" },
  epic: { bg: ["#0b0620", "#2a1450", "#7a3b12"], acc: "#FFD84D", acc2: "#C2410C", glow: "#F59E0B", ink: "#1a0d02" },
};
const W = 1080;
export type CoverProps = { layout: "shock" | "versus" | "count" | "poster" | "patra" | "mirror"; palette?: string; [k: string]: any };

const src = (p: string) => (p.startsWith("http") ? p : staticFile(p));
const stroke = (px: number, c = "#000") => ({ WebkitTextStroke: `${px}px ${c}`, paintOrder: "stroke fill" as const });

// ── background: gradient, sunburst rays, glows, halftone, vignette ──
const Bg: React.FC<{ p: Pal; cx?: number; cy?: number }> = ({ p, cx = 50, cy = 50 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(165deg, ${p.bg[0]} 0%, ${p.bg[1]} 55%, ${p.bg[2]} 100%)` }}>
    <AbsoluteFill style={{
      background: `repeating-conic-gradient(from 0deg at ${cx}% ${cy}%, rgba(255,255,255,0.075) 0deg 7deg, transparent 7deg 15deg)`,
      maskImage: `radial-gradient(circle 1100px at ${cx}% ${cy}%, black 15%, transparent 75%)`,
      WebkitMaskImage: `radial-gradient(circle 1100px at ${cx}% ${cy}%, black 15%, transparent 75%)`,
    }} />
    <AbsoluteFill style={{ background: `radial-gradient(circle 560px at ${cx}% ${cy}%, ${p.glow}66, transparent 70%)` }} />
    <AbsoluteFill style={{ background: `radial-gradient(circle 520px at 100% 0%, ${p.acc2}40, transparent 70%)` }} />
    <AbsoluteFill style={{ background: `radial-gradient(circle 600px at 0% 100%, ${p.acc}2a, transparent 70%)` }} />
    <AbsoluteFill style={{
      backgroundImage: "radial-gradient(rgba(255,255,255,0.22) 2px, transparent 2.6px)", backgroundSize: "26px 26px",
      maskImage: "linear-gradient(135deg, black 0%, transparent 28%, transparent 72%, black 100%)",
      WebkitMaskImage: "linear-gradient(135deg, black 0%, transparent 28%, transparent 72%, black 100%)", opacity: 0.5,
    }} />
    <AbsoluteFill style={{ boxShadow: "inset 0 0 260px rgba(0,0,0,0.75)" }} />
  </AbsoluteFill>
);

// ── headline: one line per entry, *word* highlighted as a tilted marker block ──
const fit = (s: string, max: number) => Math.min(max, Math.round((W - 110) / (Math.max(4, s.replace(/\*/g, "").length) * 0.47)));
const Headline: React.FC<{ lines: string[]; p: Pal; top: number; max?: number; sizes?: number[]; font?: string }> = ({ lines, p, top, max = 210, sizes, font }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
    {lines.map((ln, i) => {
      const size = sizes?.[i] ?? fit(ln, max);
      return (
        <div key={i} style={{ display: "flex", gap: size * 0.22, alignItems: "center", fontFamily: font ?? ANTON, fontSize: size, lineHeight: DEVA.test(ln) ? (font ? 1.35 : 1.2) : 1.04, textTransform: "uppercase" }}>
          {ln.split(/(\*[^*]+\*)/).filter(Boolean).map((seg, k) => seg.startsWith("*") ? (
            <span key={k} style={{ background: p.acc, color: p.ink, padding: `0 ${size * 0.12}px`, borderRadius: 14, transform: `rotate(${i % 2 ? 2 : -2}deg)`,
              boxShadow: `0 10px 0 #000, 0 0 60px ${p.acc}88`, display: "inline-block" }}>{seg.slice(1, -1)}</span>
          ) : (
            <span key={k} style={{ color: "#fff", ...stroke(size * 0.06), textShadow: `${size * 0.035}px ${size * 0.05}px 0 #000` }}>{seg.trim()}</span>
          ))}
        </div>
      );
    })}
  </div>
);

const Kicker: React.FC<{ t?: string; p: Pal; top?: number }> = ({ t, p, top = 250 }) => (t ? (
  <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center" }}>
    <span style={{ fontFamily: POP, fontWeight: 900, fontSize: 40, letterSpacing: DEVA.test(t) ? 0 : 6, color: "#fff", background: `${p.acc2}`, padding: "12px 30px", borderRadius: 999,
      boxShadow: `0 0 40px ${p.acc2}aa, 0 6px 0 #000`, ...stroke(0) }}>{t}</span>
  </div>
) : null);

type Sticker = { t: string; x: number; y: number; rot?: number; size?: number; bg?: "acc" | "acc2" | "white" | "red"; shape?: "tag" | "burst" | "circle" };
const Stickers: React.FC<{ list?: Sticker[]; p: Pal }> = ({ list, p }) => (
  <>{(list ?? []).map((s, i) => {
    const bg = s.bg === "acc2" ? p.acc2 : s.bg === "white" ? "#fff" : s.bg === "red" ? "#FF2D55" : p.acc;
    const fg = s.bg === "red" ? "#fff" : p.ink;
    const size = s.size ?? 78;
    const shape = s.shape ?? "tag";
    const box: React.CSSProperties = shape === "burst"
      ? { width: size * 3.2, height: size * 3.2, clipPath: "polygon(50% 0%,61% 17%,79% 9%,79% 29%,98% 32%,87% 48%,100% 64%,81% 71%,82% 91%,63% 85%,50% 100%,38% 85%,18% 91%,19% 71%,0% 64%,13% 48%,2% 32%,21% 29%,21% 9%,39% 17%)",
          display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center" }
      : shape === "circle" ? { width: size * 2.8, height: size * 2.8, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", border: "8px solid #000" }
        : { padding: `${size * 0.12}px ${size * 0.35}px`, borderRadius: 18, border: "7px solid #000" };
    return (
      <div key={i} style={{ position: "absolute", left: s.x, top: s.y, transform: `rotate(${s.rot ?? -8}deg)`, filter: "drop-shadow(0 12px 0 rgba(0,0,0,0.85))", zIndex: 20 }}>
        <div style={{ ...box, background: bg, color: fg, fontFamily: ANTON, fontSize: size, lineHeight: 1, textTransform: "uppercase", whiteSpace: "pre-line" }}>{s.t}</div>
      </div>
    );
  })}</>
);

const Arrow: React.FC<{ a?: { x: number; y: number; rot?: number; flip?: boolean; size?: number }; p: Pal }> = ({ a, p }) => (a ? (
  <svg width={a.size ?? 260} height={a.size ?? 260} viewBox="0 0 200 200" style={{ position: "absolute", left: a.x, top: a.y, transform: `rotate(${a.rot ?? 0}deg) scaleX(${a.flip ? -1 : 1})`, zIndex: 15, overflow: "visible" }}>
    <path d="M20 30 C 110 20, 170 70, 150 160" fill="none" stroke="#000" strokeWidth="30" strokeLinecap="round" />
    <path d="M105 140 L150 175 L178 120" fill="none" stroke="#000" strokeWidth="30" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M20 30 C 110 20, 170 70, 150 160" fill="none" stroke={p.acc} strokeWidth="16" strokeLinecap="round" />
    <path d="M105 140 L150 175 L178 120" fill="none" stroke={p.acc} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
) : null);

const Cta: React.FC<{ t?: string; p: Pal; y?: number; font?: string }> = ({ t, p, y = 1530, font }) => (t ? (
  <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center", zIndex: 25 }}>
    <div style={{ fontFamily: font ?? ANTON, fontSize: font ? 64 : 80, color: "#fff", textTransform: "uppercase", background: `linear-gradient(90deg, ${p.acc2}, ${p.cta2 ?? "#FF2D55"})`, padding: "10px 46px",
      borderRadius: 28, border: "7px solid #000", boxShadow: "0 12px 0 #000", ...stroke(4) }}>{t}</div>
  </div>
) : null);

const Phone: React.FC<{ img: string; w: number; rot: number; x: number; y: number; z: number; glow: string }> = ({ img, w, rot, x, y, z, glow }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: w * 2, transform: `rotate(${rot}deg)`, zIndex: z, borderRadius: w * 0.13, background: "#000",
    padding: w * 0.035, boxShadow: `0 40px 80px rgba(0,0,0,0.7), 0 0 90px ${glow}99`, border: "3px solid rgba(255,255,255,0.35)" }}>
    <Img src={src(img)} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: w * 0.1 }} />
  </div>
);

const Hero: React.FC<{ h: any; p: Pal; top: number }> = ({ h, p, top }) => {
  if (h?.images?.length) {
    const imgs: string[] = h.images.slice(0, 3);
    const n = imgs.length;
    const w = h.w ?? (n === 1 ? 420 : 330);
    const spots = n === 1 ? [{ x: W / 2 - w / 2, y: top, rot: -4, z: 3 }]
      : n === 2 ? [{ x: 150, y: top + 50, rot: -10, z: 2 }, { x: W - 150 - w, y: top, rot: 8, z: 3 }]
        : [{ x: 60, y: top + 90, rot: -14, z: 2 }, { x: W / 2 - (w * 1.12) / 2, y: top, rot: 0, z: 3 }, { x: W - 60 - w, y: top + 90, rot: 14, z: 2 }];
    return <>{imgs.map((im, i) => <Phone key={i} img={im} w={n === 3 && i === 1 ? w * 1.12 : w} glow={p.glow} {...spots[i]} />)}</>;
  }
  const size = h?.size ?? 520;
  return (
    <div style={{ position: "absolute", top, left: W / 2 - size / 2, width: size, height: size, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
      background: `radial-gradient(circle at 35% 30%, #ffffff30, ${p.glow}55 45%, ${p.bg[1]} 75%)`, border: `10px solid ${p.acc}`, boxShadow: `0 0 120px ${p.glow}, 0 0 0 18px #00000066, 0 30px 0 #000` }}>
      <div style={{ fontSize: size * 0.58, lineHeight: 1, filter: "drop-shadow(0 18px 20px rgba(0,0,0,0.5))" }}>{h?.emoji ?? "🤯"}</div>
      {h?.ring && <div style={{ position: "absolute", bottom: -36, fontFamily: ANTON, fontSize: 70, color: p.ink, background: p.acc, padding: "0 30px", borderRadius: 16, border: "6px solid #000" }}>{h.ring}</div>}
    </div>
  );
};

// ── layouts ──
const Shock: React.FC<CoverProps & { pal: Pal }> = ({ pal, ...p }) => (
  <AbsoluteFill>
    <Bg p={pal} cx={50} cy={p.heroAt ?? 58} />
    <Kicker t={p.kicker} p={pal} />
    <Headline lines={p.lines ?? []} p={pal} top={p.headTop ?? 340} max={p.maxSize} sizes={p.sizes} />
    <Hero h={p.hero} p={pal} top={p.heroTop ?? 900} />
    <Arrow a={p.arrow} p={pal} />
    <Stickers list={p.stickers} p={pal} />
    <Cta t={p.cta} p={pal} y={p.ctaY} />
  </AbsoluteFill>
);

const Card: React.FC<{ c: any; p: Pal; good: boolean; top: number }> = ({ c, p, good, top }) => (
  <div style={{ position: "absolute", top, left: 60, width: W - 120, height: 470, borderRadius: 44, overflow: "hidden",
    background: good ? `linear-gradient(135deg, ${p.bg[2]}, ${p.glow}aa)` : "linear-gradient(135deg, #2a2d3a, #15171f)",
    border: `8px solid ${good ? p.acc : "#555a6e"}`, boxShadow: good ? `0 0 90px ${p.glow}, 0 16px 0 #000` : "0 16px 0 #000", display: "flex", alignItems: "center", padding: "0 54px", gap: 40 }}>
    <div style={{ fontSize: 210, lineHeight: 1, filter: good ? "drop-shadow(0 10px 18px rgba(0,0,0,.5))" : "grayscale(0.85) opacity(0.8)" }}>{c.emoji}</div>
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ fontFamily: ANTON, fontSize: c.size ?? 130, lineHeight: 1, textTransform: "uppercase", color: good ? "#fff" : "#a3a8bd", ...stroke(good ? 6 : 0), textShadow: good ? "5px 7px 0 #000" : "none" }}>{c.title}</div>
      {c.sub && <div style={{ fontFamily: POP, fontWeight: 800, fontSize: 50, color: good ? p.acc : "#8b90a6" }}>{c.sub}</div>}
    </div>
    <div style={{ position: "absolute", top: 26, right: 30, width: 100, height: 100, borderRadius: "50%", background: good ? "#22C55E" : "#FF2D55", border: "6px solid #000",
      display: "flex", alignItems: "center", justifyContent: "center", fontFamily: POP, fontWeight: 900, fontSize: 64, color: "#fff" }}>{good ? "✓" : "✗"}</div>
  </div>
);
const Versus: React.FC<CoverProps & { pal: Pal }> = ({ pal, ...p }) => (
  <AbsoluteFill>
    <Bg p={pal} cx={50} cy={64} />
    <Kicker t={p.kicker} p={pal} />
    <Headline lines={p.lines ?? []} p={pal} top={p.headTop ?? 330} max={p.maxSize ?? 170} sizes={p.sizes} />
    <Card c={p.a ?? {}} p={pal} good={false} top={p.cardsTop ?? 650} />
    <Card c={p.b ?? {}} p={pal} good top={(p.cardsTop ?? 650) + 520} />
    <div style={{ position: "absolute", top: (p.cardsTop ?? 650) + 380, left: W / 2 - 115, width: 230, height: 230, borderRadius: "50%", background: pal.acc, border: "10px solid #000",
      display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ANTON, fontSize: 120, color: pal.ink, zIndex: 10, boxShadow: `0 0 80px ${pal.acc}, 0 12px 0 #000`, transform: "rotate(-8deg)" }}>{p.mid === "arrow" ? (
      <svg width="140" height="140" viewBox="0 0 100 100"><path d="M50 12 V78 M22 52 L50 82 L78 52" fill="none" stroke={pal.ink} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" /></svg>
    ) : p.mid ?? "VS"}</div>
    <Stickers list={p.stickers} p={pal} />
    <Cta t={p.cta} p={pal} y={p.ctaY ?? 1700} />
  </AbsoluteFill>
);

const Count: React.FC<CoverProps & { pal: Pal }> = ({ pal, ...p }) => {
  const list: string[] = (p.list ?? []).slice(0, 8);
  return (
    <AbsoluteFill>
      <Bg p={pal} cx={50} cy={30} />
      <Kicker t={p.kicker} p={pal} />
      <div style={{ position: "absolute", top: p.numTop ?? 260, left: 0, right: 0, textAlign: "center", fontFamily: ANTON, fontSize: p.numSize ?? 560, lineHeight: 1,
        background: `linear-gradient(180deg, #fff 0%, ${pal.acc} 55%, #FF9F1C 100%)`, WebkitBackgroundClip: "text", color: "transparent",
        filter: `drop-shadow(14px 18px 0 #000) drop-shadow(0 0 60px ${pal.acc}99)` }}>{p.num}</div>
      <Headline lines={p.lines ?? []} p={pal} top={p.headTop ?? 860} max={p.maxSize ?? 150} sizes={p.sizes} />
      <div style={{ position: "absolute", top: p.listTop ?? 1160, left: 60, right: 60, display: "grid", gridTemplateColumns: list.length > 4 ? "1fr 1fr" : "1fr", gap: 18 }}>
        {list.map((s, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 22px", borderRadius: 20, background: "rgba(5,6,20,0.82)",
            border: `4px solid ${i % 2 ? pal.acc2 : pal.acc}`, boxShadow: "0 8px 0 #000", fontFamily: POP, fontWeight: 800, fontSize: list.length > 4 ? 38 : 50, color: "#fff", whiteSpace: "nowrap" }}>
            <span style={{ fontFamily: ANTON, fontWeight: 400, fontSize: list.length > 4 ? 44 : 58, color: i % 2 ? pal.acc2 : pal.acc }}>{i + 1}</span>{s}
          </div>
        ))}
      </div>
      <Stickers list={p.stickers} p={pal} />
      <Cta t={p.cta} p={pal} y={p.ctaY} />
    </AbsoluteFill>
  );
};

// Calm poster: the best still of the video full-bleed, dark fades top and bottom, headline on top, CTA at the bottom.
const Poster: React.FC<CoverProps & { pal: Pal }> = ({ pal, ...p }) => (
  <AbsoluteFill>
    {p.image && <Img src={src(p.image)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: p.imagePos ?? "50% 50%",
      transform: `translateY(${p.imageY ?? 0}px) scale(${p.imageScale ?? 1})`, transformOrigin: p.imagePos ?? "50% 50%",
      maskImage: "linear-gradient(180deg, transparent 0%, black 14%)", WebkitMaskImage: "linear-gradient(180deg, transparent 0%, black 14%)" }} />}
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,3,14,0.96) 0%, rgba(5,3,14,0.55) 30%, rgba(5,3,14,0) 48%, rgba(5,3,14,0) 66%, rgba(5,3,14,0.85) 88%)" }} />
    <AbsoluteFill style={{ boxShadow: `inset 0 0 220px rgba(0,0,0,0.7), inset 0 0 0 14px ${pal.acc}55` }} />
    <Kicker t={p.kicker} p={pal} top={p.kickerTop ?? 250} />
    <Headline lines={p.lines ?? []} p={pal} top={p.headTop ?? 340} max={p.maxSize ?? 150} sizes={p.sizes} font={p.font === "rozha" ? ROZHA : undefined} />
    <Stickers list={p.stickers} p={pal} />
    <Cta t={p.cta} p={pal} y={p.ctaY ?? 1560} font={p.font === "rozha" ? ROZHA : undefined} />
  </AbsoluteFill>
);


/* ── devotional layouts (Kathagyan): "patra" = picture + hook in ink on a parchment scroll; "mirror" = the story's two sides ── */
/** "*word*" → the word in accent colour */
const inked = (t: string, acc: string) => t.split(/(\*[^*]+\*)/).map((w, i) => w.startsWith("*") ? <span key={i} style={{ color: acc }}>{w.slice(1, -1)}</span> : <span key={i}>{w}</span>);
const Roller: React.FC<{ x: number; y: number; h: number }> = ({ x, y, h }) => <div style={{ position: "absolute", left: x - 26, top: y - 22, width: 52, height: h + 44, borderRadius: 26,
  background: "linear-gradient(90deg, #4a2408, #a8692a 35%, #e0a85a 50%, #8a5020 70%, #3a1a06)", boxShadow: "0 8px 18px rgba(0,0,0,0.45)" }}>
  {[0, 1].map((k) => <div key={k} style={{ position: "absolute", left: -10, width: 72, height: 30, borderRadius: 15, [k ? "bottom" : "top"]: -6,
    background: "radial-gradient(circle at 40% 35%, #f3c36b, #a86a22 60%, #5c3410)" }} />)}</div>;
const Patra: React.FC<CoverProps & { pal: Pal }> = ({ pal, ...p }) => {
  const lines: string[] = p.lines ?? [], sy = p.scrollY ?? 300, sw = p.scrollW ?? 900, sx = (W - sw) / 2;
  const fs = p.size ?? Math.min(128, Math.floor(1500 / Math.max(8, ...lines.map((l) => l.replace(/\*/g, "").length))));
  const sh = lines.length * fs * 1.28 + 120;
  return <AbsoluteFill>
    {p.image && <Img src={src(p.image)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: p.imagePos ?? "50% 50%",
      transform: `translateY(${p.imageY ?? 0}px) scale(${p.imageScale ?? 1})`, transformOrigin: p.imagePos ?? "50% 50%" }} />}
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(60,18,0,0.78) 0%, rgba(90,30,0,0.35) 32%, rgba(0,0,0,0) 50%, rgba(0,0,0,0) 68%, rgba(30,8,0,0.88) 92%)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(255,190,90,0.18), rgba(0,0,0,0) 60%)", mixBlendMode: "screen" }} />
    <AbsoluteFill style={{ boxShadow: "inset 0 0 200px rgba(0,0,0,0.65), inset 0 0 0 12px #d4a64088" }} />
    {p.kicker && <div style={{ position: "absolute", top: sy - 110, left: 0, right: 0, textAlign: "center", fontFamily: ROZHA, fontSize: 44, color: "#ffe2a0", letterSpacing: 1,
      textShadow: "0 2px 0 #3a1a06, 0 0 24px rgba(255,170,60,0.8)" }}>🪔 {p.kicker} 🪔</div>}
    <div style={{ position: "absolute", left: sx, top: sy, width: sw, height: sh, borderRadius: 10, background: "linear-gradient(180deg, #f8ead0, #efd9a8 55%, #e6c98e)",
      boxShadow: "0 18px 40px rgba(0,0,0,0.55), inset 0 0 40px rgba(150,90,20,0.35)" }}>
      <div style={{ position: "absolute", inset: 16, border: "3px solid #c9963e", borderRadius: 6 }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", fontFamily: YATRA, fontSize: fs, lineHeight: 1.22, color: "#5a1a10", textAlign: "center" }}>
        {lines.map((l, i) => <div key={i}>{inked(l, "#b3261e")}</div>)}
      </div>
    </div>
    <Roller x={sx} y={sy} h={sh} /><Roller x={sx + sw} y={sy} h={sh} />
    {p.cta && <div style={{ position: "absolute", top: p.ctaY ?? 1540, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: ROZHA, fontSize: 64, color: "#ffe9b8", padding: "10px 44px", borderTop: "3px solid #d4a640", borderBottom: "3px solid #d4a640",
        background: "linear-gradient(90deg, rgba(60,18,0,0), rgba(60,18,0,0.8) 20%, rgba(60,18,0,0.8) 80%, rgba(60,18,0,0))", textShadow: "0 0 18px rgba(255,170,60,0.7)" }}>{p.cta}</div></div>}
  </AbsoluteFill>;
};
const Half: React.FC<{ h: any; top: number; tint: string; textTop: boolean }> = ({ h, top, tint, textTop }) => <div style={{ position: "absolute", left: 0, right: 0, top, height: 960, overflow: "hidden" }}>
  {h?.image && <Img src={src(h.image)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: h.imagePos ?? "50% 40%",
    transform: `scale(${h.imageScale ?? 1.25})`, transformOrigin: h.imagePos ?? "50% 40%" }} />}
  <div style={{ position: "absolute", inset: 0, background: tint }} />
  <div style={{ position: "absolute", left: 40, right: 40, [textTop ? "top" : "bottom"]: textTop ? (h?.textY ?? 110) : (h?.textY ?? 150), textAlign: "center", fontFamily: ROZHA, fontSize: h?.size ?? 104, lineHeight: 1.1,
    color: h?.color ?? "#fff3d6", textShadow: "0 5px 0 #1a0a02, 0 0 30px rgba(0,0,0,0.85)", WebkitTextStroke: "2px #1a0a02", paintOrder: "stroke fill" }}>{h?.text}</div>
</div>;
const Mirror: React.FC<CoverProps & { pal: Pal }> = ({ pal, ...p }) => <AbsoluteFill style={{ background: "#120604" }}>
  <Half h={p.a} top={0} tint="linear-gradient(180deg, rgba(60,20,0,0.55), rgba(255,170,60,0.12) 60%, rgba(0,0,0,0.25))" textTop />
  <Half h={p.b} top={960} tint="linear-gradient(180deg, rgba(90,0,10,0.3), rgba(40,0,8,0.45) 50%, rgba(20,0,4,0.85))" textTop={false} />
  <div style={{ position: "absolute", left: 0, right: 0, top: 952, height: 16, background: "linear-gradient(90deg, #6b4210, #f3d27a 30%, #fff1c0 50%, #f3d27a 70%, #6b4210)", boxShadow: "0 0 30px rgba(255,190,80,0.8)" }} />
  <div style={{ position: "absolute", left: W / 2 - 70, top: 890, width: 140, height: 140, borderRadius: 70, background: "radial-gradient(circle at 45% 40%, #fff1c0, #e2a93c 55%, #8a5a14)",
    border: "6px solid #3a1a06", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 74, boxShadow: "0 0 40px rgba(255,190,80,0.9)" }}>🪔</div>
  {p.kicker && <div style={{ position: "absolute", top: 120, left: 0, right: 0, textAlign: "center", fontFamily: ROZHA, fontSize: 46, color: "#ffe2a0", textShadow: "0 2px 0 #3a1a06, 0 0 20px rgba(0,0,0,0.9)" }}>{p.kicker}</div>}
  <AbsoluteFill style={{ boxShadow: "inset 0 0 160px rgba(0,0,0,0.6), inset 0 0 0 12px #d4a64088" }} />
</AbsoluteFill>;

export const ShortCover: React.FC<CoverProps> = (p) => {
  const pal = PALETTES[p.palette ?? "night"] ?? PALETTES.night;
  return (
    <AbsoluteFill style={{ background: pal.bg[0] }}>
      {p.layout === "poster" ? <Poster {...p} pal={pal} /> : p.layout === "patra" ? <Patra {...p} pal={pal} /> : p.layout === "mirror" ? <Mirror {...p} pal={pal} /> : p.layout === "versus" ? <Versus {...p} pal={pal} /> : p.layout === "count" ? <Count {...p} pal={pal} /> : <Shock {...p} pal={pal} />}
    </AbsoluteFill>
  );
};
