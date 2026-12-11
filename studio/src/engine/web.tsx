import React from "react";
import { Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, mono, sans } from "./theme";
import { clamp, Ctx, Pop } from "./kit";
import { ScreenSpec, ScreenView } from "./ui";

/* ════════════════════════════════════════════════════════════════════════════
   Scene kind `web`: a step-by-step walkthrough of a REAL website (strategy/09).
   Each frame = one browser state, shown from its time on. A frame is either
     • a screenshot  "img": "web/aistudio_signin.png"  (1600×1000, normalised by make_video.sh), or
     • a recreated page "screen": <screen spec or {ref}>, "recreated": true  (fallback, labelled on screen)
   Guidance on top: "focus" {x,y,w,h in % | block index, label, click} → spotlight box + label + cursor click,
   "zoom": true → push in toward the focus, "blur": [{x,y,w,h}] → hide secrets/personal data,
   "step" + "caption" → step pill under the browser.
   ════════════════════════════════════════════════════════════════════════════ */

const STAGE = { left: 80, top: 236, width: 1080, height: 720 };
const W = 1060, IMG_W = 1600, IMG_H = 1000, VIEW_H = 590;
const SCALE = W / IMG_W; // screenshot px -> video px
type Rect = { x: number; y: number; w: number; h: number };

const Cursor: React.FC<{ from: { x: number; y: number }; to: { x: number; y: number }; at: number }> = ({ from, to, at }) => {
  const f = useCurrentFrame();
  const m = interpolate(f, [at, at + 20], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const ripple = interpolate(f, [at + 22, at + 40], [0, 1], clamp);
  const x = from.x + (to.x - from.x) * m, y = from.y + (to.y - from.y) * m;
  return (
    <div style={{ position: "absolute", left: x, top: y, pointerEvents: "none", zIndex: 5 }}>
      {ripple > 0 && ripple < 1 && <div style={{ position: "absolute", left: -34 * ripple, top: -34 * ripple, width: 68 * ripple, height: 68 * ripple, borderRadius: "50%", border: `4px solid ${C.amber}`, opacity: 1 - ripple }} />}
      <svg width="34" height="40" viewBox="0 0 26 30" style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.5))", transform: `scale(${ripple > 0 && ripple < 0.4 ? 0.88 : 1})` }}>
        <path d="M2 2 L2 24 L8 18 L12 28 L16 26 L12 16 L21 16 Z" fill="#fff" stroke="#111" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

const FrameView: React.FC<{ fr: any; v: any; ctx: Ctx }> = ({ fr, v, ctx }) => {
  const f = useCurrentFrame();
  const at = (o?: any) => ctx.at(o?.on ?? fr.on ?? 0, o?.d ?? 0);
  const focus = fr.focus;
  const fAt = focus ? at(focus) : 1e9;
  const r: Rect | null = focus && focus.x !== undefined ? { x: (focus.x / 100) * IMG_W * SCALE, y: (focus.y / 100) * IMG_H * SCALE, w: (focus.w / 100) * IMG_W * SCALE, h: (focus.h / 100) * IMG_H * SCALE } : null;
  // zoom toward the focus rect
  const z = fr.zoom && r ? interpolate(f, [fAt - 6, fAt + 14], [1, fr.zoomScale ?? 1.45], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : 1;
  const cx = r ? r.x + r.w / 2 : W / 2, cy = r ? r.y + r.h / 2 : VIEW_H / 2;
  const tx = (W / 2 - cx) * (z - 1) / z, ty = (VIEW_H / 2 - cy) * (z - 1) / z;
  const scroll = fr.scroll ? interpolate(f, [at(fr.scroll), at(fr.scroll) + 20], [0, (fr.scroll.y / 100) * IMG_H * SCALE], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : 0;
  const spot = interpolate(f, [fAt, fAt + 8], [0, 1], clamp);
  const base = v.__base;
  const screen: ScreenSpec | null = fr.screen ? (fr.screen.ref ? { ...(v.__screens?.[fr.screen.ref] ?? { blocks: [] }), ...fr.screen } : fr.screen) : null;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#fff" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, transform: `scale(${z}) translate(${tx}px, ${ty - scroll / z}px)`, transformOrigin: "center center" }}>
        {fr.img ? (
          <Img src={staticFile(`${base}/${fr.img}`)} style={{ width: W, display: "block" }} />
        ) : screen ? (
          <div style={{ transform: `scale(${W / 760})`, transformOrigin: "top left", width: 760 }}>
            <ScreenView s={screen} at={at} w={760} h={VIEW_H / (W / 760)} status={false}
              focus={focus && focus.block !== undefined ? { block: focus.block, at: fAt, label: focus.label, click: focus.click !== false } : undefined} />
          </div>
        ) : null}
        {(fr.blur ?? []).map((b: Rect, i: number) => (
          <div key={i} style={{ position: "absolute", left: (b.x / 100) * IMG_W * SCALE, top: (b.y / 100) * IMG_H * SCALE, width: (b.w / 100) * IMG_W * SCALE, height: (b.h / 100) * IMG_H * SCALE,
            backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)", background: "rgba(200,200,210,0.35)", borderRadius: 6 }} />
        ))}
        {r && spot > 0 && (
          <>
            <div style={{ position: "absolute", left: r.x - 6, top: r.y - 6, width: r.w + 12, height: r.h + 12, borderRadius: 12, border: `${3 / z}px solid ${C.amber}`,
              boxShadow: `0 0 0 4000px rgba(5,8,20,${0.42 * spot}), 0 0 ${24 / z}px rgba(${C.amberRgb},0.7)`, opacity: spot }} />
            {focus.label && <div style={{ position: "absolute", left: r.x - 6, top: r.y - 6 - 40 / z, fontFamily: sans, fontWeight: 800, fontSize: 18 / z, color: C.ink, background: C.amber,
              borderRadius: 8 / z, padding: `${4 / z}px ${10 / z}px`, opacity: spot, whiteSpace: "nowrap" }}>{focus.label}</div>}
          </>
        )}
        {r && focus.click !== false && f >= fAt && <Cursor from={{ x: r.x + r.w + 160, y: r.y + r.h + 120 }} to={{ x: r.x + r.w * 0.55, y: r.y + r.h * 0.6 }} at={fAt + 4} />}
      </div>
      {fr.recreated && (
        <div style={{ position: "absolute", right: 12, top: 10, fontFamily: sans, fontSize: 14, fontWeight: 700, color: "#5b5f6e", background: "rgba(255,255,255,0.92)", border: "1px dashed #9aa0b4", borderRadius: 8, padding: "4px 10px" }}>
          Recreated illustration · the real page may look different
        </div>
      )}
    </div>
  );
};

export const WebScene: React.FC<{ v: any; ctx: Ctx }> = ({ v, ctx }) => {
  const f = useCurrentFrame();
  const frames: any[] = v.frames ?? [];
  const times = frames.map((fr) => ctx.at(fr.on ?? 0, fr.d ?? 0));
  let cur = 0; times.forEach((t, i) => { if (f >= t) cur = i; });
  const fr = frames[cur] ?? {};
  const fade = interpolate(f, [times[cur], times[cur] + 8], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", ...STAGE, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
      <Pop at={ctx.at(0)} y={40}>
        <div style={{ width: W, borderRadius: 16, overflow: "hidden", border: `1.5px solid ${C.panelBorder}`, boxShadow: "0 40px 90px rgba(0,0,0,0.55)", background: "#1b2133" }}>
          <div style={{ height: 46, display: "flex", alignItems: "center", gap: 9, padding: "0 16px" }}>
            {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />)}
            <div style={{ marginLeft: 16, flex: 1, height: 28, borderRadius: 14, background: "#0f1424", color: C.text, fontFamily: sans, fontSize: 16, display: "flex", alignItems: "center", padding: "0 14px", overflow: "hidden", whiteSpace: "nowrap" }}>
              <span style={{ color: C.mint, marginRight: 8 }}>🔒</span>{fr.url ?? ""}
            </div>
          </div>
          <div style={{ position: "relative", width: W, height: VIEW_H, opacity: fade }}>
            <FrameView fr={fr} v={v} ctx={ctx} />
          </div>
        </div>
      </Pop>
      {(fr.caption || fr.step) && (
        <div key={cur} style={{ opacity: fade, transform: `translateY(${(1 - fade) * 10}px)`, display: "flex", alignItems: "center", gap: 14 }}>
          {fr.step && <span style={{ fontFamily: mono, fontWeight: 700, fontSize: 20, color: C.ink, background: C.amber, borderRadius: 8, padding: "4px 12px" }}>STEP {fr.step}</span>}
          {fr.caption && <span style={{ fontFamily: sans, fontWeight: 600, fontSize: 26, color: C.text }}>{fr.caption}</span>}
        </div>
      )}
    </div>
  );
};
