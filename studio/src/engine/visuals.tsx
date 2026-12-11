import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Badge, C, Check, clamp, Ctx, Headline, Mark, Panel, Pop, Small, Typed, accent, accentStyle, display, mono, sans, useLayout, usePop } from "./kit";

type P = { v: any; ctx: Ctx };
const STAGE: React.CSSProperties = { position: "absolute", left: 80, top: 236, width: 1080, height: 720 };
const at = (ctx: Ctx, o: any) => ctx.at(o?.on ?? 0, o?.d ?? 0);

/* ═════════ FULL-SCREEN KINDS ═════════ */

export const Statement: React.FC<P> = ({ v, ctx }) => {
  const lay = useLayout();
  if (!lay.wide) {
    const size = Math.min(v.size ?? 104, 100) * (lay.square ? 0.78 : lay.feed ? 0.86 : 0.92);
    return (
      <AbsoluteFill>
        <div style={{ position: "absolute", left: 70, right: 70, top: lay.H * (lay.tall ? 0.3 : 0.22), display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
          {v.kicker && <Pop at={ctx.at(0)}><Small style={{ fontSize: 24, letterSpacing: 6, textAlign: "center" }}>{v.kicker}</Small></Pop>}
          <Headline pre={v.pre} acc={v.acc} post={v.post} at={at(ctx, v.title)} size={size} align="center" />
          {v.sub && <Pop at={at(ctx, v.sub)}><div style={{ fontFamily: sans, fontSize: lay.square ? 32 : 38, color: C.muted, fontWeight: 500, textAlign: "center" }}>{v.sub.t}</div></Pop>}
          {v.chips && (
            <div style={{ display: "flex", justifyContent: "center", gap: 14, flexWrap: "wrap", marginTop: 10 }}>
              {v.chips.map((c: any, i: number) => (
                <Pop key={i} at={at(ctx, c) + i * 5} scale>
                  <div style={{ fontFamily: sans, fontSize: 28, fontWeight: 600, color: C.text, padding: "12px 22px", borderRadius: 40, background: C.panel, border: `1.5px solid ${C.panelBorder}`, display: "flex", gap: 10, alignItems: "center" }}>
                    <span style={{ fontFamily: mono, fontSize: 20, color: C.amber }}>{String(i + 1).padStart(2, "0")}</span>{c.t}
                  </div>
                </Pop>
              ))}
            </div>
          )}
        </div>
      </AbsoluteFill>
    );
  }
  return (
  <AbsoluteFill>
    {v.kicker && <Pop at={ctx.at(0)} style={{ position: "absolute", top: 250, width: "100%", textAlign: "center" }}><Small style={{ fontSize: 22, letterSpacing: 6 }}>{v.kicker}</Small></Pop>}
    <div style={{ position: "absolute", top: v.top ?? 320, left: 120, right: 120 }}>
      <Headline pre={v.pre} acc={v.acc} post={v.post} at={at(ctx, v.title)} size={v.size ?? 104} align="center" />
    </div>
    {v.sub && (
      <Pop at={at(ctx, v.sub)} style={{ position: "absolute", top: (v.top ?? 320) + (v.size ?? 104) * 2.6, width: "100%", textAlign: "center" }}>
        <div style={{ fontFamily: sans, fontSize: 36, color: C.muted, fontWeight: 500 }}>{v.sub.t}</div>
      </Pop>
    )}
    {v.chips && (
      <div style={{ position: "absolute", top: v.chipsTop ?? 720, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 18, flexWrap: "wrap", padding: "0 160px" }}>
        {v.chips.map((c: any, i: number) => (
          <Pop key={i} at={at(ctx, c) + i * 5} scale>
            <div style={{ fontFamily: sans, fontSize: 28, fontWeight: 600, color: C.text, padding: "14px 26px", borderRadius: 40, background: C.panel, border: `1.5px solid ${C.panelBorder}`, display: "flex", gap: 12, alignItems: "center" }}>
              <span style={{ fontFamily: mono, fontSize: 20, color: C.amber }}>{String(i + 1).padStart(2, "0")}</span>{c.t}
            </div>
          </Pop>
        ))}
      </div>
    )}
  </AbsoluteFill>
  );
};

export const ChapterCard: React.FC<P> = ({ v, ctx }) => {
  const f = useCurrentFrame();
  const lay = useLayout();
  const line = interpolate(f, [4, 30], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const p = usePop(0, 22);
  const n = lay.wide ? { left: 120, top: 150, size: 420, lineTop: 600, lineW: 1500, textTop: 640, textW: 1640, head: 110 }
    : { left: 64, top: lay.H * (lay.tall ? 0.2 : 0.1), size: lay.square ? 300 : 360, lineTop: 0, lineW: lay.W - 140, textTop: 0, textW: lay.W - 140, head: lay.square ? 76 : 88 };
  if (!lay.wide) { n.lineTop = n.top + n.size * 1.0; n.textTop = n.lineTop + 40; }
  return (
    <AbsoluteFill>
      <div style={{
        position: "absolute", left: n.left, top: n.top, fontFamily: display, fontWeight: 800, fontSize: n.size, lineHeight: 1,
        color: "transparent", WebkitTextStroke: `3px rgba(${C.amberRgb},${0.25 + 0.5 * p})`, transform: `translateX(${(1 - p) * -60}px)`, opacity: p,
      }}>{String(v.num).padStart(2, "0")}</div>
      <div style={{ position: "absolute", left: n.left + 20, top: n.lineTop, width: n.lineW * line, height: 4, background: `linear-gradient(90deg, ${C.amber}, transparent)` }} />
      <div style={{ position: "absolute", left: n.left + 20, top: n.textTop, width: n.textW }}>
        <Pop at={6}><Small style={{ fontSize: 22, letterSpacing: 6, color: C.amber }}>Chapter {v.num}</Small></Pop>
        <Headline pre={v.pre} acc={v.acc} post={v.post} at={10} size={n.head} />
        {v.sub && <Pop at={ctx.at(0, 0.8)}><div style={{ fontFamily: sans, fontSize: 34, color: C.muted, marginTop: 18 }}>{v.sub}</div></Pop>}
      </div>
    </AbsoluteFill>
  );
};

export const Agenda: React.FC<P> = ({ v, ctx }) => {
  const f = useCurrentFrame();
  const lay = useLayout();
  const g = lay.wide ? { top: 130, head: 80, gridTop: 330, side: 200, cols: 3, h: 110, fs: 30 }
    : { top: lay.H * (lay.tall ? 0.15 : 0.06), head: lay.square ? 60 : 70, gridTop: lay.H * (lay.tall ? 0.15 : 0.06) + (lay.square ? 150 : 190), side: 80, cols: 1, h: lay.square ? 78 : 92, fs: lay.square ? 26 : 30 };
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: g.top, left: 40, right: 40 }}>
        <Headline pre={v.pre} acc={v.acc} post={v.post} at={ctx.at(0)} size={g.head} align="center" />
      </div>
      <div style={{ position: "absolute", top: g.gridTop, left: g.side, right: g.side, display: "grid", gridTemplateColumns: `repeat(${g.cols}, 1fr)`, gap: lay.wide ? 22 : 16 }}>
        {v.items.map((it: any, i: number) => {
          const a = it.on !== undefined ? at(ctx, it) : ctx.at(v.on ?? 0, v.d ?? 0.3) + i * 6;
          const done = v.checks ? interpolate(f, [a, a + 10], [0, 1], clamp) : 0;
          return (
            <Pop key={i} at={a} scale>
              <Panel style={{ padding: "22px 28px", display: "flex", alignItems: "center", gap: 20, height: g.h }} glow={done * 0.6}>
                {v.checks ? <Check on={done} size={40} c={C.amber} /> : <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 30, color: C.amber, width: 46 }}>{String(i + 1).padStart(2, "0")}</div>}
                <div style={{ fontFamily: sans, fontSize: g.fs, fontWeight: 600, color: C.text }}>{it.t}</div>
              </Panel>
            </Pop>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Outro: React.FC<P> = ({ v, ctx }) => {
  const panel = usePop(ctx.at(1, 0.2), 22);
  const lay = useLayout();
  const top = lay.wide ? 300 : lay.H * (lay.tall ? 0.28 : 0.2);
  const cmd = v.cmd ?? (v.cmd === undefined && lay.wide ? "claude" : "");
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top, left: 60, right: 60 }}>
        <Headline pre={v.pre} acc={v.acc} post={v.post} at={ctx.at(0)} size={lay.wide ? 110 : lay.square ? 78 : 92} align="center" />
      </div>
      {cmd && (
        <Pop at={ctx.at(0, 1.5)} style={{ position: "absolute", top: lay.wide ? 560 : top + 300, width: "100%", textAlign: "center" }}>
          <span style={{ fontFamily: mono, fontSize: 40, color: C.muted }}><span style={{ color: C.amber }}>$ </span>{cmd}</span>
        </Pop>
      )}
      <div style={{ position: "absolute", bottom: lay.wide ? 120 : lay.tall ? lay.H * 0.37 : lay.H * 0.14, left: 40, right: 40, display: "flex", justifyContent: "center", opacity: panel, transform: `translateY(${(1 - panel) * 60}px)` }}>
        <div style={{ display: "flex", flexDirection: lay.wide ? "row" : "column", alignItems: "center", gap: lay.wide ? 28 : 12, padding: lay.wide ? "26px 44px" : "24px 36px", borderRadius: 24, background: `rgba(${C.amberRgb},0.1)`, border: `2px solid ${C.amber}` }}>
          <div style={{ fontFamily: display, fontWeight: 800, fontSize: lay.wide ? 54 : 56, color: C.text }}>{v.cta ?? (lay.wide ? "Subscribe" : "Follow for more")}</div>
          {lay.wide && <div style={{ width: 2, height: 56, background: C.faint }} />}
          {v.next !== "" && <div style={{ fontFamily: sans, fontSize: 30, color: C.muted, textAlign: "center" }}>Next: <span style={{ fontFamily: accent, fontStyle: accentStyle(), color: C.amber }}>{v.next ?? "more videos like this"}</span></div>}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ═════════ STAGE KINDS (left 1080×720, key points on the right) ═════════ */

export const Flow: React.FC<P> = ({ v, ctx }) => {
  const f = useCurrentFrame();
  const vertical = v.dir === "col";
  return (
    <div style={{ ...STAGE, display: "flex", flexDirection: vertical ? "column" : "row", gap: vertical ? 18 : 0, alignItems: vertical ? "stretch" : "center", justifyContent: "center", flexWrap: vertical ? "nowrap" : "wrap", rowGap: 40 }}>
      {v.steps.map((s: any, i: number) => {
        const a = at(ctx, s);
        const lit = interpolate(f, [a, a + 10], [0, 1], clamp);
        const col = s.c ? (C as any)[s.c] : C.amber;
        return (
          <React.Fragment key={i}>
            {i > 0 && !vertical && (
              <svg width="44" height="24" viewBox="0 0 44 24" style={{ opacity: 0.3 + 0.7 * lit, flexShrink: 0 }}>
                <path d="M2 12 H36 M28 4 L38 12 L28 20" fill="none" stroke={lit > 0.5 ? C.amber : C.dim} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
            <Pop at={a} scale>
              <Panel glow={lit * 0.7} style={vertical ? { padding: "22px 28px", display: "flex", alignItems: "center", gap: 24 } : { width: v.w ?? 300, height: v.h ?? 230, padding: 26, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <Badge t={s.b ?? String(i + 1)} c={col} size={vertical ? 58 : 62} />
                <div>
                  <div style={{ fontFamily: sans, fontWeight: 700, fontSize: vertical ? 32 : 30, color: C.text, lineHeight: 1.2 }}>{s.t}</div>
                  {s.s && <div style={{ fontFamily: s.mono ? mono : sans, fontSize: vertical ? 24 : 22, color: C.muted, marginTop: 6, lineHeight: 1.35 }}>{s.s}</div>}
                </div>
              </Panel>
            </Pop>
          </React.Fragment>
        );
      })}
    </div>
  );
};

export const Cards: React.FC<P> = ({ v, ctx }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...STAGE, display: "grid", gridTemplateColumns: `repeat(${v.cols ?? 2}, 1fr)`, gap: 24, alignContent: "center" }}>
      {v.items.map((it: any, i: number) => {
        const a = at(ctx, it);
        const hlA = it.hl !== undefined ? ctx.at(it.hl, it.hd ?? 0) : -1;
        const hlEnd = it.hlEnd !== undefined ? ctx.at(it.hlEnd, 0) : 1e9;
        const glow = hlA >= 0 && f < hlEnd ? interpolate(f, [hlA, hlA + 10], [0, 1], clamp) : 0;
        const col = it.c ? (C as any)[it.c] : C.amber;
        return (
          <Pop key={i} at={a} scale>
            <Panel glow={glow} style={{ padding: 30, minHeight: v.h ?? 200, display: "flex", gap: 24, alignItems: "flex-start", transform: `translateY(${-8 * glow}px)` }}>
              <Badge t={it.b} c={col} size={70} />
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 32, color: C.text, lineHeight: 1.2 }}>{it.t}</div>
                {it.s && <div style={{ fontFamily: it.mono ? mono : sans, fontSize: it.mono ? 22 : 25, color: C.muted, marginTop: 10, lineHeight: 1.4 }}>{it.s}</div>}
              </div>
            </Panel>
          </Pop>
        );
      })}
    </div>
  );
};

const TermRow: React.FC<{ r: any; a: number }> = ({ r, a }) => {
  const k = r.k ?? "cmd";
  if (k === "cmd") return <div><span style={{ color: C.amber }}>$ </span><Typed text={r.t} at={a} cps={r.cps ?? 34} />{r.mark && <span />}</div>;
  if (k === "ask") return (
    <div style={{ margin: "10px 0", padding: "12px 18px", borderRadius: 12, background: `rgba(${C.amberRgb},0.08)`, border: `1px solid rgba(${C.amberRgb},0.3)`, fontFamily: sans, fontSize: 26, color: C.text }}>
      <span style={{ color: C.amber, fontFamily: mono }}>&gt; </span><Typed text={r.t} at={a} cps={40} />
    </div>
  );
  const color = k === "ok" ? C.mint : k === "dim" ? C.dim : k === "warn" ? C.coral : C.muted;
  return <div style={{ color }}>{k === "ok" ? "✓ " : k === "warn" ? "! " : ""}{r.t}</div>;
};
export const Terminal: React.FC<P> = ({ v, ctx }) => {
  const f = useCurrentFrame();
  const rows = v.rows.filter((r: any) => f >= at(ctx, r));
  return (
    <div style={{ ...STAGE, display: "flex", alignItems: "center" }}>
      <Pop at={ctx.at(0)} y={40} style={{ width: "100%" }}>
        <div style={{ borderRadius: 18, overflow: "hidden", background: C.codeBg, border: `1.5px solid ${C.panelBorder}`, boxShadow: "0 40px 90px rgba(0,0,0,0.5)" }}>
          <div style={{ height: 50, display: "flex", alignItems: "center", gap: 10, padding: "0 22px", borderBottom: `1px solid ${C.panelBorder}` }}>
            {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 13, height: 13, borderRadius: 7, background: c, opacity: 0.8 }} />)}
            <div style={{ flex: 1, textAlign: "center", fontFamily: sans, fontSize: 18, color: C.dim, marginRight: 60 }}>{v.title ?? "Terminal"}</div>
          </div>
          <div style={{ padding: "26px 34px", fontFamily: mono, fontSize: v.fs ?? 27, color: C.text, lineHeight: 1.75, minHeight: v.minH ?? 420, display: "flex", flexDirection: "column", justifyContent: "flex-end", maxHeight: 600, overflow: "hidden" }}>
            {rows.map((r: any, i: number) => <TermRow key={i} r={r} a={at(ctx, r)} />)}
          </div>
        </div>
      </Pop>
    </div>
  );
};

export const Code: React.FC<P> = ({ v, ctx }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...STAGE, display: "flex", alignItems: "center" }}>
      <Pop at={ctx.at(v.on ?? 0, v.d ?? 0)} y={40} style={{ width: "100%" }}>
        <div style={{ borderRadius: 18, overflow: "hidden", background: C.codeBg, border: `1.5px solid ${C.panelBorder}`, boxShadow: "0 40px 90px rgba(0,0,0,0.5)" }}>
          <div style={{ height: 50, display: "flex", alignItems: "center", gap: 12, padding: "0 22px", borderBottom: `1px solid ${C.panelBorder}`, fontFamily: mono, fontSize: 19, color: C.muted }}>
            <span style={{ color: C.amber }}>●</span>{v.name}
          </div>
          <div style={{ padding: "20px 0", fontFamily: mono, fontSize: v.fs ?? 23, lineHeight: 1.62 }}>
            {v.lines.map((ln: string, i: number) => {
              const h = (v.hl ?? []).find((x: any) => i + 1 >= x.from && i + 1 <= x.to && f >= at(ctx, x) && (x.off === undefined || f < ctx.at(x.off)));
              const lit = h ? interpolate(f, [at(ctx, h), at(ctx, h) + 8], [0, 1], clamp) : 0;
              const isHead = ln.startsWith("#");
              const isFront = ln === "---" || /^[a-z]+:/.test(ln);
              return (
                <div key={i} style={{ display: "flex", padding: "0 26px", background: `rgba(${C.amberRgb},${0.12 * lit})`, boxShadow: lit > 0 ? `inset 4px 0 0 rgba(${C.amberRgb},${lit})` : "none" }}>
                  <span style={{ width: 44, color: C.faint, flexShrink: 0 }}>{i + 1}</span>
                  <span style={{ color: isHead ? C.amber : isFront ? C.lilac : ln.startsWith("-") || /^\d\./.test(ln) ? C.text : C.muted, fontWeight: isHead ? 700 : 400, whiteSpace: "pre" }}>{ln || " "}</span>
                </div>
              );
            })}
          </div>
        </div>
      </Pop>
    </div>
  );
};

export const Tree: React.FC<P> = ({ v, ctx }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...STAGE, display: "flex", alignItems: "center" }}>
      <Panel style={{ width: "100%", padding: "34px 40px" }}>
        <Pop at={ctx.at(0)}><Small style={{ marginBottom: 18 }}>{v.label ?? "Project folder"}</Small></Pop>
        {v.items.map((it: any, i: number) => {
          const a = at(ctx, it);
          const hlA = it.hl !== undefined ? ctx.at(it.hl, 0) : a;
          const lit = interpolate(f, [hlA, hlA + 10], [0, 1], clamp) * (it.hlEnd !== undefined && f >= ctx.at(it.hlEnd) ? 0.25 : 1);
          return (
            <Pop key={i} at={a} x={-20} y={0}>
              <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "9px 14px", marginLeft: (it.depth ?? 0) * 44, borderRadius: 10, background: it.note ? `rgba(${C.amberRgb},${0.1 * lit})` : "transparent" }}>
                <span style={{ fontSize: 26, width: 30, color: it.dir ? C.sky : C.muted, fontFamily: mono }}>{it.dir ? "▸" : "·"}</span>
                <span style={{ fontFamily: mono, fontSize: 29, color: it.dir ? C.sky : it.note ? C.text : C.muted, fontWeight: it.note ? 700 : 400 }}>{it.t}</span>
                {it.note && <span style={{ marginLeft: "auto", fontFamily: sans, fontSize: 23, color: C.amber, opacity: lit, fontWeight: 600 }}>← {it.note}</span>}
              </div>
            </Pop>
          );
        })}
      </Panel>
    </div>
  );
};

export const Palette: React.FC<P> = ({ v, ctx }) => {
  const f = useCurrentFrame();
  const sel = [...(v.sel ?? [])].reverse().find((s: any) => f >= at(ctx, s));
  return (
    <div style={{ ...STAGE, display: "flex", flexDirection: "column", justifyContent: "center", gap: 16 }}>
      <Pop at={ctx.at(0)}>
        <Panel style={{ overflow: "hidden" }}>
          {v.items.map((it: any, i: number) => {
            const a = at(ctx, it);
            const on = sel && sel.i === i;
            return (
              <Pop key={i} at={a} y={10}>
                <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "17px 30px", background: on ? `rgba(${C.amberRgb},0.12)` : "transparent", borderLeft: `4px solid ${on ? C.amber : "transparent"}`, borderBottom: `1px solid ${C.panelBorder}` }}>
                  <span style={{ fontFamily: mono, fontSize: 28, fontWeight: 700, color: on ? C.amber : C.text, width: v.cmdW ?? 300, flexShrink: 0 }}>{it.cmd}</span>
                  <span style={{ fontFamily: sans, fontSize: 25, color: on ? C.text : C.muted, flex: 1 }}>{it.desc}</span>
                  {it.skill && <span style={{ fontFamily: sans, fontSize: 16, fontWeight: 700, letterSpacing: 2, color: C.lilac, border: `1.5px solid ${C.lilac}88`, borderRadius: 8, padding: "3px 10px" }}>SKILL</span>}
                </div>
              </Pop>
            );
          })}
        </Panel>
      </Pop>
      <Pop at={ctx.at(0)}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "22px 28px", borderRadius: 18, background: C.win, border: `2px solid ${C.amber}88` }}>
          <span style={{ fontFamily: mono, fontSize: 32, color: C.text }}><Typed text={v.typed ?? "/"} at={ctx.at(0, 0.2)} cps={14} caret /></span>
        </div>
      </Pop>
    </div>
  );
};

export const Recipe: React.FC<P> = ({ v, ctx }) => {
  const col = (C as any)[v.c ?? "amber"];
  return (
    <div style={{ ...STAGE, display: "flex", flexDirection: "column", justifyContent: "center", gap: 22 }}>
      <Pop at={ctx.at(0)}>
        <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
          <Badge t={v.b} c={col} size={96} />
          <div>
            <div style={{ fontFamily: display, fontWeight: 800, fontSize: 50, color: C.text }}>{v.name}</div>
            <div style={{ fontFamily: sans, fontSize: 26, color: C.muted }}>{v.sub}</div>
          </div>
        </div>
      </Pop>
      <Panel style={{ padding: "12px 0" }}>
        {v.rows.map((r: any, i: number) => (
          <Pop key={i} at={at(ctx, r)} x={-20} y={0}>
            <div style={{ display: "flex", alignItems: "center", gap: 24, padding: "16px 30px", borderBottom: i < v.rows.length - 1 ? `1px solid ${C.panelBorder}` : "none" }}>
              <span style={{ fontFamily: sans, fontSize: 20, fontWeight: 700, letterSpacing: 2, color: col, width: 120, textTransform: "uppercase" }}>{r.k}</span>
              <span style={{ fontFamily: mono, fontSize: 28, color: C.text }}><span style={{ color: C.dim }}>$ </span>{r.cmd}</span>
            </div>
          </Pop>
        ))}
      </Panel>
      {v.prompt && (
        <Pop at={at(ctx, v.prompt)}>
          <div style={{ padding: "22px 28px", borderRadius: 18, background: `rgba(${C.amberRgb},0.08)`, border: `1.5px solid rgba(${C.amberRgb},0.4)`, fontFamily: sans, fontSize: 28, color: C.text, lineHeight: 1.4 }}>
            <Small style={{ color: C.amber, marginBottom: 8, fontSize: 15 }}>You ask Claude</Small>
            "<Typed text={v.prompt.t} at={at(ctx, v.prompt) + 4} cps={45} />"
          </div>
        </Pop>
      )}
    </div>
  );
};

/* ═════════ APP WINDOW (illustration of the Claude desktop app, Code tab) ═════════ */
const hlStyle = (lit: number): React.CSSProperties => (lit > 0 ? { boxShadow: `0 0 0 3px rgba(${C.amberRgb},${lit}), 0 0 30px rgba(${C.amberRgb},${0.35 * lit})`, borderRadius: 10 } : {});

const Msg: React.FC<{ m: any; a: number }> = ({ m, a }) => {
  const f = useCurrentFrame();
  const k = m.k;
  if (k === "user") return (
    <div style={{ display: "flex", justifyContent: "flex-end" }}>
      <div style={{ maxWidth: 560, padding: "14px 20px", borderRadius: 18, borderBottomRightRadius: 6, background: `rgba(${C.amberRgb},0.13)`, border: `1px solid rgba(${C.amberRgb},0.35)`, fontFamily: sans, fontSize: 21, lineHeight: 1.45, color: C.text }}>
        <Typed text={m.t} at={a} cps={60} />
      </div>
    </div>
  );
  if (k === "claude") return (
    <div style={{ display: "flex", gap: 12, fontFamily: sans, fontSize: 21, lineHeight: 1.45, color: C.text }}>
      <span style={{ color: C.amber, fontSize: 22 }}>✻</span><span style={{ flex: 1 }}><Typed text={m.t} at={a} cps={70} /></span>
    </div>
  );
  if (k === "tool") return <div style={{ fontFamily: mono, fontSize: 18, color: C.mint, paddingLeft: 32 }}>✓ <span style={{ color: C.muted }}>{m.t}</span></div>;
  if (k === "plan") return (
    <div style={{ marginLeft: 32, padding: "16px 20px", borderRadius: 14, background: C.panel, border: `1px solid ${C.panelBorder}` }}>
      <div style={{ fontFamily: sans, fontSize: 15, fontWeight: 700, letterSpacing: 3, color: C.lilac, marginBottom: 10 }}>PLAN</div>
      {m.items.map((t: string, i: number) => (
        <div key={i} style={{ fontFamily: sans, fontSize: 19, color: C.text, opacity: f >= a + i * 6 ? 1 : 0, lineHeight: 1.6 }}><span style={{ color: C.lilac, fontFamily: mono }}>{i + 1}. </span>{t}</div>
      ))}
    </div>
  );
  if (k === "perm") return (
    <div style={{ marginLeft: 32, padding: "16px 20px", borderRadius: 14, background: `rgba(${C.amberRgb},0.07)`, border: `1.5px solid rgba(${C.amberRgb},0.5)` }}>
      <div style={{ fontFamily: sans, fontSize: 20, color: C.text, marginBottom: 12 }}>{m.t}</div>
      <div style={{ display: "flex", gap: 10 }}>
        {["Allow", "Deny"].map((b, i) => (
          <div key={b} style={{ fontFamily: sans, fontSize: 18, fontWeight: 600, padding: "8px 18px", borderRadius: 10, background: i === 0 ? C.amber : "transparent", color: i === 0 ? C.ink : C.muted, border: i === 0 ? "none" : `1px solid ${C.panelBorder}` }}>{b}</div>
        ))}
      </div>
    </div>
  );
  return null;
};

export const App: React.FC<P> = ({ v, ctx }) => {
  const f = useCurrentFrame();
  const hl = (key: string) => {
    const h = (v.hl ?? []).filter((x: any) => x.k === key && f >= at(ctx, x) && (x.off === undefined || f < ctx.at(x.off)));
    return h.length ? interpolate(f, [at(ctx, h[h.length - 1]), at(ctx, h[h.length - 1]) + 8], [0, 1], clamp) : 0;
  };
  const msgs = (v.msgs ?? []).filter((m: any) => f >= at(ctx, m));
  const inputOn = v.input && f >= at(ctx, v.input) && !(v.input.off !== undefined && f >= ctx.at(v.input.off));
  const counter = v.counter && f >= at(ctx, v.counter);
  const pickerOpen = v.picker && f >= at(ctx, v.picker) && !(v.picker.off !== undefined && f >= ctx.at(v.picker.off));
  const pickSel = v.picker?.selAt !== undefined && f >= ctx.at(v.picker.selAt, v.picker.selD ?? 0);
  const diffOpen = v.diff && f >= at(ctx, v.diff);
  const modeMenu = v.modeMenu && f >= at(ctx, v.modeMenu) && !(v.modeMenu.off !== undefined && f >= ctx.at(v.modeMenu.off));
  const modeSel = v.modeMenu ? [...v.modeMenu.sel].reverse().find((s: any) => f >= at(ctx, s)) : null;
  const project = v.projectAt !== undefined && f < ctx.at(v.projectAt, v.projectD ?? 0) ? null : v.project;
  return (
    <div style={{ ...STAGE }}>
      <Pop at={0} y={30} style={{ width: "100%", height: "100%" }}>
        <div style={{ position: "relative", width: "100%", height: 700, borderRadius: 18, overflow: "hidden", background: C.win, border: `1.5px solid ${C.panelBorder}`, boxShadow: "0 40px 100px rgba(0,0,0,0.55)", display: "flex", flexDirection: "column" }}>
          {/* title bar */}
          <div style={{ height: 42, flexShrink: 0, display: "flex", alignItems: "center", gap: 9, padding: "0 18px", borderBottom: `1px solid ${C.panelBorder}`, background: C.winSide }}>
            {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c, opacity: 0.8 }} />)}
            <div style={{ flex: 1, textAlign: "center", fontFamily: sans, fontSize: 15, color: C.dim, marginRight: 50 }}>Claude</div>
          </div>
          <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
            {/* sidebar */}
            <div style={{ width: 236, flexShrink: 0, background: C.winSide, borderRight: `1px solid ${C.panelBorder}`, padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "flex", gap: 6, padding: 4, borderRadius: 10, background: "rgba(255,255,255,0.04)", ...hlStyle(hl("tab")) }}>
                {["Chat", "Code"].map((t) => <div key={t} style={{ flex: 1, textAlign: "center", fontFamily: sans, fontSize: 16, fontWeight: 600, padding: "6px 0", borderRadius: 7, background: t === "Code" ? C.faint : "transparent", color: t === "Code" ? C.text : C.dim }}>{t}</div>)}
              </div>
              <div style={{ fontFamily: sans, fontSize: 17, fontWeight: 600, color: C.text, padding: "9px 12px", borderRadius: 10, border: `1px solid ${C.panelBorder}`, ...hlStyle(hl("new")) }}>＋ New</div>
              <div style={{ ...hlStyle(hl("sessions")), padding: 4 }}>
                <div style={{ fontFamily: sans, fontSize: 13, fontWeight: 700, letterSpacing: 2, color: C.dim, margin: "4px 0 8px 8px" }}>SESSIONS</div>
                {(v.sessions ?? []).map((s: string, i: number) => (
                  <div key={s} style={{ fontFamily: sans, fontSize: 16, color: i === 0 ? C.text : C.muted, padding: "8px 10px", borderRadius: 8, background: i === 0 ? "rgba(255,255,255,0.05)" : "transparent", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s}</div>
                ))}
              </div>
            </div>
            {/* main */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, position: "relative" }}>
              <div style={{ height: 54, flexShrink: 0, display: "flex", alignItems: "center", gap: 10, padding: "0 18px", borderBottom: `1px solid ${C.panelBorder}` }}>
                <div style={{ fontFamily: sans, fontSize: 15, color: C.muted, padding: "6px 12px", borderRadius: 8, border: `1px solid ${C.panelBorder}` }}>Local</div>
                <div style={{ fontFamily: sans, fontSize: 15, color: project ? C.text : C.dim, padding: "6px 12px", borderRadius: 8, border: `1px solid ${C.panelBorder}`, ...hlStyle(hl("folder")) }}>▸ {project ?? "Select folder"}</div>
                <div style={{ flex: 1 }} />
                {counter && <Pop at={at(ctx, v.counter)} scale><div style={{ fontFamily: mono, fontSize: 17, padding: "6px 12px", borderRadius: 8, border: `1px solid ${C.panelBorder}`, ...hlStyle(hl("counter")) }}><span style={{ color: C.mint }}>+{v.counter.add ?? 12}</span> <span style={{ color: C.coral }}>−{v.counter.del ?? 1}</span></div></Pop>}
              </div>
              <div style={{ flex: 1, minHeight: 0, overflow: "hidden", padding: "18px 24px", display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 14,
                maskImage: "linear-gradient(to bottom, transparent 0px, black 70px)", WebkitMaskImage: "linear-gradient(to bottom, transparent 0px, black 70px)" }}>
                {msgs.length === 0 && (
                  <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: accent, fontStyle: accentStyle(), fontSize: 34, color: C.dim }}>What should we build?</div>
                )}
                {msgs.map((m: any, i: number) => <Pop key={i} at={at(ctx, m)} y={14}><Msg m={m} a={at(ctx, m)} /></Pop>)}
              </div>
              {/* prompt box */}
              <div style={{ margin: "0 18px 16px", padding: "14px 16px", borderRadius: 14, background: "rgba(255,255,255,0.035)", border: `1.5px solid ${C.panelBorder}`, ...hlStyle(hl("input")) }}>
                <div style={{ fontFamily: sans, fontSize: 19, color: inputOn ? C.text : C.dim, minHeight: 28 }}>
                  {inputOn ? <Typed text={v.input.t} at={at(ctx, v.input)} cps={40} caret /> : "Describe a task…"}
                </div>
                <div style={{ display: "flex", gap: 10, marginTop: 12, alignItems: "center" }}>
                  <div style={{ fontFamily: sans, fontSize: 14, color: C.muted, padding: "5px 10px", borderRadius: 7, border: `1px solid ${C.panelBorder}`, ...hlStyle(hl("model")) }}>Model ▾</div>
                  <div style={{ fontFamily: sans, fontSize: 14, color: C.muted, padding: "5px 10px", borderRadius: 7, border: `1px solid ${C.panelBorder}`, ...hlStyle(hl("mode")) }}>{modeSel ? modeSel.t : v.mode ?? "Manual"} ▾</div>
                  <div style={{ flex: 1 }} />
                  <div style={{ width: 34, height: 34, borderRadius: 17, background: C.amber, display: "flex", alignItems: "center", justifyContent: "center", color: C.ink, fontWeight: 800 }}>↑</div>
                </div>
              </div>
              {/* mode menu */}
              {modeMenu && (
                <Pop at={at(ctx, v.modeMenu)} y={10} style={{ position: "absolute", left: 120, bottom: 70, width: 400 }}>
                  <div style={{ background: C.winSide, border: `1.5px solid ${C.panelBorder}`, borderRadius: 14, padding: 8, boxShadow: "0 20px 50px rgba(0,0,0,0.6)" }}>
                    {v.modeMenu.items.map((it: any) => (
                      <div key={it.t} style={{ padding: "10px 14px", borderRadius: 9, background: modeSel?.t === it.t ? `rgba(${C.amberRgb},0.14)` : "transparent" }}>
                        <div style={{ fontFamily: sans, fontSize: 18, fontWeight: 700, color: modeSel?.t === it.t ? C.amber : C.text }}>{it.t}</div>
                        <div style={{ fontFamily: sans, fontSize: 15, color: C.muted }}>{it.s}</div>
                      </div>
                    ))}
                  </div>
                </Pop>
              )}
              {/* folder picker */}
              {pickerOpen && (
                <Pop at={at(ctx, v.picker)} y={-10} style={{ position: "absolute", left: 90, top: 50, width: 380 }}>
                  <div style={{ background: C.winSide, border: `1.5px solid ${C.panelBorder}`, borderRadius: 14, padding: 8, boxShadow: "0 20px 50px rgba(0,0,0,0.6)" }}>
                    <div style={{ fontFamily: sans, fontSize: 13, fontWeight: 700, letterSpacing: 2, color: C.dim, padding: "6px 12px" }}>RECENT</div>
                    {v.picker.recent.map((r: string) => <div key={r} style={{ fontFamily: sans, fontSize: 17, color: C.muted, padding: "8px 12px" }}>▸ {r}</div>)}
                    <div style={{ height: 1, background: C.panelBorder, margin: "6px 0" }} />
                    <div style={{ fontFamily: sans, fontSize: 17, fontWeight: 700, color: pickSel ? C.ink : C.text, padding: "9px 12px", borderRadius: 8, background: pickSel ? C.amber : "transparent" }}>Open folder…</div>
                  </div>
                </Pop>
              )}
              {/* diff panel */}
              {diffOpen && (
                <Pop at={at(ctx, v.diff)} x={60} y={0} style={{ position: "absolute", right: 0, top: 54, bottom: 0, width: 520 }}>
                  <div style={{ height: "100%", background: C.codeBg, borderLeft: `1.5px solid ${C.panelBorder}`, padding: "18px 0", fontFamily: mono, fontSize: 17, lineHeight: 1.75, boxShadow: "-20px 0 50px rgba(0,0,0,0.5)" }}>
                    <div style={{ padding: "0 20px 12px", color: C.muted, fontSize: 16 }}>{v.diff.file}</div>
                    {v.diff.lines.map((l: string, i: number) => {
                      const add = l.startsWith("+"), del = l.startsWith("-");
                      const g = v.diff.glowAt !== undefined && f >= ctx.at(v.diff.glowAt) ? 1 : 0;
                      return <div key={i} style={{ padding: "0 20px", whiteSpace: "pre", color: add ? C.mint : del ? C.coral : C.dim, background: add ? `rgba(${C.mintRgb},${0.06 + 0.08 * g})` : del ? `rgba(${C.coralRgb},${0.06 + 0.08 * g})` : "transparent" }}>{l}</div>;
                    })}
                  </div>
                </Pop>
              )}
            </div>
          </div>
        </div>
        <div style={{ marginTop: 10, fontFamily: sans, fontSize: 14, color: C.dim, textAlign: "right" }}>Illustration · the real app may look slightly different</div>
      </Pop>
    </div>
  );
};

export const KINDS: Record<string, React.FC<P>> = {
  statement: Statement, chapter: ChapterCard, agenda: Agenda, outro: Outro,
  flow: Flow, cards: Cards, terminal: Terminal, code: Code, tree: Tree, palette: Palette, recipe: Recipe, app: App,
};
export const FULL = new Set(["statement", "chapter", "agenda", "outro"]);
