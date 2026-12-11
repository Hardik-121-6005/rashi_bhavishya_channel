import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { accent, C, display, mono, sans } from "./theme";
import { Badge, clamp, Ctx, Headline, Panel, Pop, Small, Typed, useLayout } from "./kit";

/* ════════════════════════════════════════════════════════════════════════════
   App UI designer: renders app screens from a JSON spec (strategy/08 explains the spec).
   Used by scene kinds `phone`, `screens`, `browser`, and by the `screen` still composition
   (exports real design PNGs). Logical canvas = 390×844 (iPhone), scaled to fit.
   ════════════════════════════════════════════════════════════════════════════ */

export type Block = { t: string; on?: number; d?: number; [k: string]: any };
export type ScreenSpec = {
  name?: string; theme?: "light" | "dark"; primary?: string; title?: string;
  blocks: Block[]; bottom?: Block; tabbar?: { items: { icon: string; label: string }[]; active?: number };
  wire?: { on?: number; d?: number }; // show as grey wireframe until this moment, then the finished design
};

const PALETTE = {
  light: { bg: "#f5f6fa", surface: "#ffffff", text: "#141824", muted: "#6b7280", border: "#e4e7ee" },
  dark: { bg: "#0d1117", surface: "#161b24", text: "#e9edf5", muted: "#8b95a7", border: "#2a3242" },
};
type Pal = typeof PALETTE.light & { primary: string };

const Bubble: React.FC<{ me: boolean; p: Pal; children: React.ReactNode }> = ({ me, p, children }) => (
  <div style={{ display: "flex", justifyContent: me ? "flex-end" : "flex-start" }}>
    <div style={{ maxWidth: "78%", padding: "11px 15px", borderRadius: 20, fontSize: 15, lineHeight: 1.4, fontFamily: sans,
      borderBottomRightRadius: me ? 6 : 20, borderBottomLeftRadius: me ? 20 : 6,
      background: me ? p.primary : p.surface, color: me ? "#fff" : p.text, border: me ? "none" : `1px solid ${p.border}` }}>{children}</div>
  </div>
);

const Icon: React.FC<{ i?: string; p: Pal; size?: number }> = ({ i, p, size = 40 }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.3, flexShrink: 0, background: `${p.primary}1f`, color: p.primary,
    display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.5, fontFamily: sans, fontWeight: 700 }}>{i ?? "•"}</div>
);

/** One block of UI, in logical px. `a` = frame it appears (for typing effects). */
const BlockView: React.FC<{ b: Block; p: Pal; a: number }> = ({ b, p, a }) => {
  const f = useCurrentFrame();
  switch (b.t) {
    case "header": return (
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "6px 0 4px" }}>
        {b.back && <div style={{ fontSize: 24, color: p.primary, fontFamily: sans }}>‹</div>}
        {b.avatar && <div style={{ width: 42, height: 42, borderRadius: 21, background: p.primary, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontWeight: 700, fontSize: 17 }}>{b.avatar}</div>}
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: sans, fontWeight: 700, fontSize: b.big ? 28 : 19, color: p.text, letterSpacing: -0.3 }}>{b.title}</div>
          {b.subtitle && <div style={{ fontFamily: sans, fontSize: 13, color: b.online ? "#16a34a" : p.muted }}>{b.subtitle}</div>}
        </div>
        {b.action && <div style={{ fontSize: 20, color: p.muted }}>{b.action}</div>}
      </div>
    );
    case "hero": return (
      <div style={{ padding: "10px 0" }}>
        {b.icon && <div style={{ fontSize: 44, marginBottom: 10 }}>{b.icon}</div>}
        <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 28, lineHeight: 1.15, color: p.text, letterSpacing: -0.5 }}>{b.title}</div>
        {b.text && <div style={{ fontFamily: sans, fontSize: 15, color: p.muted, marginTop: 8, lineHeight: 1.45 }}>{b.text}</div>}
      </div>
    );
    case "section": return <div style={{ fontFamily: sans, fontSize: 12, fontWeight: 700, letterSpacing: 1.5, color: p.muted, textTransform: "uppercase", marginTop: 6 }}>{b.label}</div>;
    case "chat": return <Bubble me={b.from === "user"} p={p}>{b.type ? <Typed text={b.text} at={a} cps={b.cps ?? 45} /> : b.text}</Bubble>;
    case "typing": return (
      <Bubble me={false} p={p}>
        <span style={{ letterSpacing: 4, color: p.muted }}>{[0, 1, 2].map((i) => <span key={i} style={{ opacity: 0.35 + 0.65 * ((Math.floor(f / 6) + i) % 3 === 0 ? 1 : 0) }}>●</span>)}</span>
      </Bubble>
    );
    case "card": return (
      <div style={{ display: "flex", gap: 14, padding: 16, borderRadius: 18, background: b.highlight ? `${p.primary}14` : p.surface, border: `1px solid ${b.highlight ? p.primary : p.border}` }}>
        {b.icon && <Icon i={b.icon} p={p} />}
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 16, color: p.text }}>{b.title}</div>
          {b.text && <div style={{ fontFamily: sans, fontSize: 14, color: p.muted, marginTop: 3, lineHeight: 1.4 }}>{b.text}</div>}
        </div>
        {b.right && <div style={{ fontFamily: sans, fontSize: 13, color: p.muted }}>{b.right}</div>}
      </div>
    );
    case "list": return (
      <div style={{ borderRadius: 18, background: p.surface, border: `1px solid ${p.border}`, overflow: "hidden" }}>
        {b.items.map((it: any, i: number) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderTop: i ? `1px solid ${p.border}` : "none" }}>
            {it.icon && <Icon i={it.icon} p={p} size={36} />}
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: sans, fontSize: 15, fontWeight: 600, color: p.text, textDecoration: it.done ? "line-through" : "none", opacity: it.done ? 0.55 : 1 }}>{it.title}</div>
              {it.sub && <div style={{ fontFamily: sans, fontSize: 13, color: p.muted }}>{it.sub}</div>}
            </div>
            {it.right && <div style={{ fontFamily: sans, fontSize: 13, color: p.muted }}>{it.right}</div>}
            {it.check !== undefined && <div style={{ width: 22, height: 22, borderRadius: 11, border: `2px solid ${it.check ? p.primary : p.border}`, background: it.check ? p.primary : "transparent", color: "#fff", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center" }}>{it.check ? "✓" : ""}</div>}
          </div>
        ))}
      </div>
    );
    case "button": return (
      <div style={{ height: 52, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontWeight: 700, fontSize: 16,
        background: b.style === "ghost" ? "transparent" : p.primary, color: b.style === "ghost" ? p.primary : "#fff", border: b.style === "ghost" ? `1.5px solid ${p.primary}` : "none" }}>{b.label}</div>
    );
    case "chips": return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {b.items.map((c: string, i: number) => (
          <div key={i} style={{ fontFamily: sans, fontSize: 13, fontWeight: 600, padding: "8px 13px", borderRadius: 20, background: i === (b.active ?? -1) ? p.primary : p.surface, color: i === (b.active ?? -1) ? "#fff" : p.text, border: `1px solid ${p.border}` }}>{c}</div>
        ))}
      </div>
    );
    case "stat": return (
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${b.items.length}, 1fr)`, gap: 10 }}>
        {b.items.map((s: any, i: number) => (
          <div key={i} style={{ padding: 14, borderRadius: 16, background: p.surface, border: `1px solid ${p.border}` }}>
            <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 22, color: i === 0 ? p.primary : p.text }}>{s.value}</div>
            <div style={{ fontFamily: sans, fontSize: 12, color: p.muted }}>{s.label}</div>
          </div>
        ))}
      </div>
    );
    case "toggle": return (
      <div style={{ display: "flex", alignItems: "center", padding: "12px 14px", borderRadius: 16, background: p.surface, border: `1px solid ${p.border}` }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: sans, fontSize: 15, fontWeight: 600, color: p.text }}>{b.label}</div>
          {b.sub && <div style={{ fontFamily: sans, fontSize: 12, color: p.muted }}>{b.sub}</div>}
        </div>
        <div style={{ width: 46, height: 28, borderRadius: 14, background: b.value ? p.primary : p.border, position: "relative" }}>
          <div style={{ position: "absolute", top: 3, left: b.value ? 21 : 3, width: 22, height: 22, borderRadius: 11, background: "#fff" }} />
        </div>
      </div>
    );
    case "field": return (
      <div>
        <div style={{ fontFamily: sans, fontSize: 12, fontWeight: 600, color: p.muted, marginBottom: 6 }}>{b.label}</div>
        <div style={{ padding: "13px 14px", borderRadius: 14, background: p.surface, border: `1px solid ${p.border}`, fontFamily: b.mono ? mono : sans, fontSize: 15, color: b.value ? p.text : p.muted, display: "flex", gap: 10, alignItems: "center" }}>
          <span style={{ flex: 1, filter: b.secret ? "blur(5px)" : "none" }}>{b.value ?? b.placeholder}</span>{b.copy && <span style={{ fontSize: 13, color: p.primary, fontWeight: 700 }}>Copy</span>}
        </div>
      </div>
    );
    case "image": return (
      <div style={{ height: b.h ?? 150, borderRadius: 18, background: `linear-gradient(135deg, ${p.primary}55, ${p.primary}15)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontSize: 14, color: p.text, fontWeight: 600 }}>{b.label}</div>
    );
    case "input": return (
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <div style={{ flex: 1, padding: "13px 16px", borderRadius: 24, background: p.surface, border: `1px solid ${p.border}`, fontFamily: sans, fontSize: 15, color: b.value ? p.text : p.muted }}>
          {b.value ? (b.type ? <Typed text={b.value} at={a} cps={30} caret /> : b.value) : b.placeholder ?? "Message…"}
        </div>
        <div style={{ width: 46, height: 46, borderRadius: 23, background: p.primary, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{b.icon ?? "↑"}</div>
      </div>
    );
    case "spacer": return <div style={{ height: b.h ?? 12 }} />;
    default: return <div style={{ color: "red", fontFamily: mono, fontSize: 12 }}>unknown block {b.t}</div>;
  }
};

/** Animated wrapper: appears at its time; shows a grey skeleton while the screen is still a wireframe. */
const Animated: React.FC<{ a: number; wireEnd: number; p: Pal; children: React.ReactNode }> = ({ a, wireEnd, p, children }) => {
  const f = useCurrentFrame();
  const show = interpolate(f, [a, a + 8], [0, 1], clamp);
  const hifi = interpolate(f, [wireEnd, wireEnd + 10], [0, 1], clamp);
  return (
    <div style={{ position: "relative", opacity: show, transform: `translateY(${(1 - show) * 10}px)` }}>
      <div style={{ opacity: wireEnd < 0 ? 1 : hifi }}>{children}</div>
      {wireEnd >= 0 && hifi < 1 && (
        <div style={{ position: "absolute", inset: 0, borderRadius: 14, background: p.border, opacity: 1 - hifi, outline: `1.5px dashed ${p.muted}66`, outlineOffset: -1 }} />
      )}
    </div>
  );
};

/** Full screen content (status bar + blocks + bottom bar), logical size w×h. */
export type Focus = { block: number; at: number; label?: string; click?: boolean };
export const FocusRing: React.FC<{ at: number; label?: string; click?: boolean; children: React.ReactNode }> = ({ at, label, click = true, children }) => {
  const f = useCurrentFrame();
  const on = interpolate(f, [at, at + 8], [0, 1], clamp);
  const cur = interpolate(f, [at, at + 18], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const ripple = interpolate(f, [at + 20, at + 38], [0, 1], clamp);
  return (
    <div style={{ position: "relative" }}>
      {children}
      {on > 0 && <div style={{ position: "absolute", inset: -6, borderRadius: 16, border: `3px solid ${C.amber}`, boxShadow: `0 0 0 4000px rgba(5,8,20,${0.38 * on}), 0 0 24px rgba(${C.amberRgb},0.6)`, opacity: on, pointerEvents: "none" }} />}
      {on > 0 && label && <div style={{ position: "absolute", right: 8, top: -34, fontFamily: sans, fontWeight: 800, fontSize: 15, color: C.ink, background: C.amber, borderRadius: 8, padding: "4px 10px", opacity: on, whiteSpace: "nowrap" }}>{label}</div>}
      {click && on > 0 && (
        <div style={{ position: "absolute", left: `${110 - 40 * cur}%`, top: `${130 - 70 * cur}%`, pointerEvents: "none" }}>
          {ripple > 0 && ripple < 1 && <div style={{ position: "absolute", left: -22 * ripple, top: -22 * ripple, width: 44 * ripple, height: 44 * ripple, borderRadius: "50%", border: `3px solid ${C.amber}`, opacity: 1 - ripple }} />}
          <svg width="26" height="30" viewBox="0 0 26 30" style={{ filter: "drop-shadow(0 3px 4px rgba(0,0,0,0.5))" }}><path d="M2 2 L2 24 L8 18 L12 28 L16 26 L12 16 L21 16 Z" fill="#fff" stroke="#111" strokeWidth="1.6" strokeLinejoin="round" /></svg>
        </div>
      )}
    </div>
  );
};

export const ScreenView: React.FC<{ s: ScreenSpec; at: (o?: any) => number; w?: number; h?: number; status?: boolean; focus?: Focus }> = ({ s, at, w = 390, h = 844, status = true, focus }) => {
  const base = PALETTE[s.theme ?? "light"];
  const p: Pal = { ...base, primary: s.primary ?? "#6d5efc" };
  const wireEnd = s.wire ? at(s.wire) : -1;
  return (
    <div style={{ width: w, height: h, background: p.bg, display: "flex", flexDirection: "column", overflow: "hidden", fontFamily: sans }}>
      {status && (
        <div style={{ height: 50, flexShrink: 0, display: "flex", alignItems: "flex-end", justifyContent: "space-between", padding: "0 30px 8px", fontFamily: sans, fontWeight: 600, fontSize: 15, color: p.text }}>
          <span>9:41</span><span style={{ letterSpacing: 2, fontSize: 12 }}>▂▄▆ ◉ ▮</span>
        </div>
      )}
      {/* a leading header stays pinned at the top; chat screens push messages to the bottom like real chat apps */}
      {s.blocks[0]?.t === "header" && (
        <div style={{ padding: "4px 18px 6px", borderBottom: s.blocks.some((b) => b.t === "chat") ? `1px solid ${p.border}` : "none" }}>
          <Animated a={at(s.blocks[0])} wireEnd={wireEnd} p={p}><BlockView b={s.blocks[0]} p={p} a={at(s.blocks[0])} /></Animated>
        </div>
      )}
      <div style={{ flex: 1, minHeight: 0, padding: "8px 18px", display: "flex", flexDirection: "column", gap: 12, overflow: "hidden", justifyContent: s.blocks.some((b) => b.t === "chat") ? "flex-end" : "flex-start" }}>
        {s.blocks.map((b, i) => (i === 0 && b.t === "header" ? null : (
          <Animated key={i} a={at(b)} wireEnd={wireEnd} p={p}>
            {focus && focus.block === i ? <FocusRing at={focus.at} label={focus.label} click={focus.click}><BlockView b={b} p={p} a={at(b)} /></FocusRing> : <BlockView b={b} p={p} a={at(b)} />}
          </Animated>)))}
      </div>
      {s.bottom && <div style={{ padding: "10px 18px 14px" }}><Animated a={at(s.bottom)} wireEnd={wireEnd} p={p}><BlockView b={s.bottom} p={p} a={at(s.bottom)} /></Animated></div>}
      {s.tabbar && (
        <div style={{ display: "flex", borderTop: `1px solid ${p.border}`, background: p.surface, padding: "8px 0 22px" }}>
          {s.tabbar.items.map((t, i) => (
            <div key={i} style={{ flex: 1, textAlign: "center", color: i === (s.tabbar!.active ?? 0) ? p.primary : p.muted }}>
              <div style={{ fontSize: 21 }}>{t.icon}</div><div style={{ fontFamily: sans, fontSize: 11, fontWeight: 600 }}>{t.label}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/** Phone frame around a screen. `width` = outer width in video px. */
export const Phone: React.FC<{ s: ScreenSpec; at: (o?: any) => number; width: number }> = ({ s, at, width }) => {
  const bez = width * 0.035, inner = width - 2 * bez, scale = inner / 390, ih = 844 * scale;
  return (
    <div style={{ width, height: ih + 2 * bez, borderRadius: width * 0.15, background: "#05070d", padding: bez, boxShadow: "0 40px 80px rgba(0,0,0,0.55), inset 0 0 0 2px #2b3245", position: "relative" }}>
      <div style={{ width: inner, height: ih, borderRadius: width * 0.12, overflow: "hidden", position: "relative" }}>
        <div style={{ transform: `scale(${scale})`, transformOrigin: "top left" }}><ScreenView s={s} at={at} /></div>
        <div style={{ position: "absolute", top: 11 * scale, left: "50%", width: 110 * scale, height: 32 * scale, marginLeft: -55 * scale, borderRadius: 20 * scale, background: "#000" }} />
      </div>
    </div>
  );
};

const resolve = (v: any, x: any): ScreenSpec => (x && x.ref ? { ...(v.__screens?.[x.ref] ?? { blocks: [{ t: "hero", title: `missing screen "${x.ref}"` }] }), ...x, ref: undefined } : x);

/* ─────────── scene kind: phone (1–3 phones on the left stage; key points on the right) ─────────── */
const STAGE = { left: 80, top: 236, width: 1080, height: 720 };
export const PhoneScene: React.FC<{ v: any; ctx: Ctx }> = ({ v, ctx }) => {
  const list: ScreenSpec[] = (v.phones ?? []).map((x: any) => resolve(v, x));
  const n = Math.max(1, list.length), gap = 44;
  const w = Math.min(n === 1 ? 352 : 332, (STAGE.width - gap * (n - 1)) / n);
  const at = (o?: any) => ctx.at(o?.on ?? 0, o?.d ?? 0);
  return (
    <div style={{ position: "absolute", ...STAGE, display: "flex", gap, justifyContent: "center", alignItems: "flex-start" }}>
      {list.map((s, i) => (
        <Pop key={i} at={ctx.at((v.phones[i]?.on ?? 0), v.phones[i]?.d ?? i * 0.4)} y={40} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          <Phone s={s} at={at} width={w} />
          {s.name && <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 20, color: C.muted }}>{s.name}</div>}
        </Pop>
      ))}
    </div>
  );
};

/* ─────────── scene kind: screens (FULL screen overview: up to 5 phones with captions) ─────────── */
export const ScreensScene: React.FC<{ v: any; ctx: Ctx }> = ({ v, ctx }) => {
  const list: ScreenSpec[] = (v.phones ?? []).map((x: any) => resolve(v, x));
  const lay = useLayout();
  const n = Math.max(1, list.length), gap = 40;
  const perRow = lay.wide ? n : Math.min(n, 3);
  const w = lay.wide ? Math.min(320, (1760 - gap * (n - 1)) / n) : Math.min(300, (lay.W - 120 - gap * (perRow - 1)) / perRow) * (lay.tall || n <= 3 ? 1 : 0.62);
  const at = (o?: any) => ctx.at(o?.on ?? 0, o?.d ?? 0);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 70, left: 0, right: 0 }}>
        <Headline pre={v.pre} acc={v.acc} post={v.post} at={ctx.at(0)} size={64} align="center" />
      </div>
      <div style={{ position: "absolute", top: lay.wide ? 200 : lay.tall ? 260 : 170, left: lay.wide ? 80 : 40, right: lay.wide ? 80 : 40, display: "flex", flexWrap: "wrap", gap, justifyContent: "center" }}>
        {list.map((s, i) => (
          <Pop key={i} at={ctx.at(v.phones[i]?.on ?? 0, v.phones[i]?.d ?? 0.3 + i * 0.35)} y={60} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
            <Phone s={s} at={at} width={w} />
            {s.name && <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 22, color: C.text }}>{s.name}</div>}
          </Pop>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ─────────── scene kind: browser (a web app / dashboard / admin page) ─────────── */
export const BrowserScene: React.FC<{ v: any; ctx: Ctx }> = ({ v, ctx }) => {
  const s = resolve(v, v.screen);
  const at = (o?: any) => ctx.at(o?.on ?? 0, o?.d ?? 0);
  const W = 1060, LW = 760, scale = (W - 4) / LW, H = 640;
  return (
    <div style={{ position: "absolute", ...STAGE, display: "flex", justifyContent: "center" }}>
      <Pop at={ctx.at(0)} y={40}>
        <div style={{ width: W, borderRadius: 16, overflow: "hidden", border: `1.5px solid ${C.panelBorder}`, boxShadow: "0 40px 90px rgba(0,0,0,0.55)" }}>
          <div style={{ height: 46, display: "flex", alignItems: "center", gap: 9, padding: "0 16px", background: "#1b2133" }}>
            {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />)}
            <div style={{ marginLeft: 16, flex: 1, height: 28, borderRadius: 14, background: "#0f1424", color: C.muted, fontFamily: sans, fontSize: 15, display: "flex", alignItems: "center", padding: "0 14px" }}>🔒 {v.url ?? "localhost:3000"}</div>
          </div>
          <div style={{ height: H, overflow: "hidden" }}>
            <div style={{ transform: `scale(${scale})`, transformOrigin: "top left" }}><ScreenView s={s} at={at} w={LW} h={H / scale} status={false} /></div>
          </div>
        </div>
      </Pop>
    </div>
  );
};

/* ─────────── scene kind: diagram (architecture / data flow) ─────────── */
const NW = 262, NH = 104;
export const DiagramScene: React.FC<{ v: any; ctx: Ctx }> = ({ v, ctx }) => {
  const f = useCurrentFrame();
  const pos: Record<string, { x: number; y: number }> = {};
  v.nodes.forEach((n: any) => (pos[n.id] = { x: (n.x / 100) * STAGE.width, y: (n.y / 100) * STAGE.height }));
  const edgePts = (a: any, b: any) => {
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
    const cut = (Math.min(NW / 2 / Math.max(1e-6, Math.abs(ux)), NH / 2 / Math.max(1e-6, Math.abs(uy)))) + 10;
    return { x1: a.x + ux * cut, y1: a.y + uy * cut, x2: b.x - ux * cut, y2: b.y - uy * cut };
  };
  return (
    <div style={{ position: "absolute", ...STAGE }}>
      <svg width={STAGE.width} height={STAGE.height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs><marker id="arr" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill={C.amber} /></marker></defs>
        {(v.edges ?? []).map((e: any, i: number) => {
          const a = ctx.at(e.on ?? 0, e.d ?? 0);
          const p = interpolate(f, [a, a + 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
          if (p <= 0) return null;
          const { x1, y1, x2, y2 } = edgePts(pos[e.from], pos[e.to]);
          const L = Math.hypot(x2 - x1, y2 - y1);
          const t = ((f - a) % 45) / 45;
          return (
            <g key={i}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.amber} strokeOpacity={0.75} strokeWidth={3} strokeDasharray={e.dashed ? "8 8" : `${L}`} strokeDashoffset={e.dashed ? 0 : L * (1 - p)} markerEnd={p > 0.95 ? "url(#arr)" : undefined} />
              {p >= 1 && e.flow !== false && <circle cx={x1 + (x2 - x1) * t} cy={y1 + (y2 - y1) * t} r={6} fill={C.mint} />}
              {e.label && p >= 1 && (
                <foreignObject x={(x1 + x2) / 2 - 110} y={(y1 + y2) / 2 - 20} width={220} height={40}>
                  <div style={{ display: "flex", justifyContent: "center" }}>
                    <span style={{ fontFamily: mono, fontSize: 17, color: C.text, background: C.bg2, border: `1px solid ${C.panelBorder}`, borderRadius: 8, padding: "3px 9px" }}>{e.label}</span>
                  </div>
                </foreignObject>
              )}
            </g>
          );
        })}
      </svg>
      {v.nodes.map((n: any) => (
        <Pop key={n.id} at={ctx.at(n.on ?? 0, n.d ?? 0)} scale style={{ position: "absolute", left: pos[n.id].x - NW / 2, top: pos[n.id].y - NH / 2, width: NW }}>
          <Panel style={{ height: NH, padding: "0 18px", display: "flex", alignItems: "center", gap: 14, background: "rgba(16,24,52,0.92)" }}>
            <Badge t={n.b ?? n.label.slice(0, 2)} c={(C as any)[n.c ?? "amber"]} size={48} />
            <div>
              <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 21, color: C.text, lineHeight: 1.15, whiteSpace: "nowrap" }}>{n.label}</div>
              {n.sub && <div style={{ fontFamily: sans, fontSize: 16, color: C.muted, marginTop: 3 }}>{n.sub}</div>}
            </div>
          </Panel>
        </Pop>
      ))}
    </div>
  );
};

/* ─────────── still composition: export one screen as a real design PNG (1170×2532 = 3×) ─────────── */
export const ScreenExport: React.FC<{ screen: ScreenSpec }> = ({ screen }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    <div style={{ transform: "scale(3)", transformOrigin: "top left" }}><ScreenView s={{ ...screen, wire: undefined }} at={() => -100} /></div>
  </AbsoluteFill>
);

export { Small, accent, display };
