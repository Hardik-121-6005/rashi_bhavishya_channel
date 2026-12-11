import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { loadFont as loadYatra } from "@remotion/google-fonts/YatraOne";
import { loadFont as loadRozha } from "@remotion/google-fonts/RozhaOne";
import { loadFont as loadMukta } from "@remotion/google-fonts/Mukta";

/**
 * Kathagyan YouTube thumbnail for long (16:9) videos, 1280×720 still. Props = one entry of videos/<…>/yt_covers.json.
 *  image     "<VID>_long/cover/x.png" (a 1920×1080 frame of the video), imagePos / imageScale to frame the subject
 *  side      "right" (default) | "left": where the parchment scroll with the hook sits; the picture fills the rest
 *  kicker    small line above the scroll (series name)
 *  lines     the hook, 2–3 short lines; "*word*" = red accent
 *  badge     optional round seal on the picture (e.g. "18 दिन")
 *  cta       optional strip under the scroll
 * Render: tools/scripts/render_yt_covers.py <video dir> <yt_covers.json> → upload/long/thumbnails/yt_a|b|c.jpg
 */
const YATRA = loadYatra("normal", { weights: ["400"], subsets: ["devanagari", "latin"] }).fontFamily;
const ROZHA = loadRozha("normal", { weights: ["400"], subsets: ["devanagari", "latin"] }).fontFamily;
const MUKTA = loadMukta("normal", { weights: ["800"], subsets: ["devanagari", "latin"] }).fontFamily;
const src = (p: string) => (p.startsWith("http") ? p : staticFile(p));
const inked = (t: string) => t.split(/(\*[^*]+\*)/).map((w, i) => w.startsWith("*") ? <span key={i} style={{ color: "#b3261e" }}>{w.slice(1, -1)}</span> : <span key={i}>{w}</span>);

export type YtCoverProps = { image?: string; imagePos?: string; imageScale?: number; imageX?: number; scrollW?: number; side?: "left" | "right"; kicker?: string; lines?: string[]; badge?: string; cta?: string; size?: number };

export const YtCover: React.FC<YtCoverProps> = (p) => {
  const right = (p.side ?? "right") === "right";
  const lines = p.lines ?? [];
  const sw = p.scrollW ?? 500, sx = right ? 1280 - sw - 36 : 36;
  const fs = p.size ?? Math.min(110, Math.floor(sw * 1.75 / Math.max(5, ...lines.map((l) => l.replace(/\*/g, "").length))));
  const sh = lines.length * fs * 1.25 + 90, sy = Math.max(110, (720 - sh) / 2 + 10);
  return (
    <AbsoluteFill style={{ background: "#1a0c04" }}>
      {p.image && <Img src={src(p.image)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: p.imagePos ?? "50% 50%",
        transform: `translateX(${p.imageX ?? 0}px) scale(${p.imageScale ?? 1})`, transformOrigin: p.imagePos ?? "50% 50%" }} />}
      {/* dark top and bottom: hides the video's own banner and progress bar */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,8,0,0.92) 0%, rgba(20,8,0,0.55) 14%, rgba(20,8,0,0) 26%, rgba(20,8,0,0) 74%, rgba(20,8,0,0.6) 86%, rgba(20,8,0,0.94) 100%)" }} />
      {/* warm fade toward the scroll side so the text panel reads */}
      <AbsoluteFill style={{ background: `linear-gradient(${right ? 90 : 270}deg, rgba(20,8,0,0) 30%, rgba(40,14,0,0.55) 55%, rgba(30,10,0,0.88) 80%)` }} />
      <AbsoluteFill style={{ boxShadow: "inset 0 0 160px rgba(0,0,0,0.6), inset 0 0 0 10px #d4a640aa" }} />
      {p.kicker && <div style={{ position: "absolute", top: sy - 62, left: sx, width: sw, textAlign: "center", fontFamily: ROZHA, fontSize: 40, color: "#ffe2a0",
        textShadow: "0 2px 0 #3a1a06, 0 0 18px rgba(255,170,60,0.8)" }}>🪔 {p.kicker} 🪔</div>}
      <div style={{ position: "absolute", left: sx, top: sy, width: sw, height: sh, borderRadius: 10, background: "linear-gradient(180deg, #f8ead0, #efd9a8 55%, #e6c98e)",
        boxShadow: "0 16px 36px rgba(0,0,0,0.6), inset 0 0 34px rgba(150,90,20,0.35)" }}>
        <div style={{ position: "absolute", inset: 12, border: "3px solid #c9963e", borderRadius: 6 }} />
        {[0, 1].map((k) => <div key={k} style={{ position: "absolute", left: -18, right: -18, height: 30, borderRadius: 15, [k ? "bottom" : "top"]: -14,
          background: "linear-gradient(180deg, #4a2408, #a8692a 35%, #e0a85a 50%, #8a5020 70%, #3a1a06)", boxShadow: "0 6px 12px rgba(0,0,0,0.45)" }} />)}
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", fontFamily: YATRA, fontSize: fs,
          lineHeight: 1.2, color: "#5a1a10", textAlign: "center" }}>
          {lines.map((l, i) => <div key={i}>{inked(l)}</div>)}
        </div>
      </div>
      {p.cta && <div style={{ position: "absolute", top: sy + sh + 34, left: sx, width: sw, textAlign: "center" }}>
        <span style={{ fontFamily: MUKTA, fontWeight: 800, fontSize: 38, color: "#fff3d6", padding: "8px 26px", borderRadius: 40,
          background: "linear-gradient(90deg, #8a1c12, #c2410c)", boxShadow: "0 6px 0 #2a0a02" }}>{p.cta}</span></div>}
      {p.badge && <div style={{ position: "absolute", top: 40, [right ? "left" : "right"]: 40, width: 170, height: 170, borderRadius: 85,
        background: "radial-gradient(circle at 45% 40%, #fff1c0, #e2a93c 55%, #8a5a14)", border: "6px solid #3a1a06", boxShadow: "0 0 40px rgba(255,190,80,0.8), 0 10px 0 #1a0a02",
        display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: ROZHA, fontSize: 44, lineHeight: 1.05, color: "#5a1a10", padding: 14 }}>{p.badge}</div>}
    </AbsoluteFill>
  );
};
