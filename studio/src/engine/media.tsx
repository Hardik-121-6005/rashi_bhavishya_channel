import React from "react";
import { AbsoluteFill, Easing, Freeze, Img, interpolate, Loop, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, clamp, Ctx, display, Headline, mono, sans, useLayout } from "./kit";

/* ════════════════════════════════════════════════════════════════════════════
   Documentary kinds (strategy/15_photo_and_footage.md). Both are FULL kinds: they own the whole frame in every format.

   "photo"   v = { query | file, caption?, credit?, kb?: in|out|left|right|up|down|none, focus?: [x,y] (0..1), zoom?: 0.02..0.3,
                   overlay?: dark|vignette|sepia|none, fit?: auto|cover|contain, title?: {pre, acc, post, on?, d?}, items?: [ {same fields + on, d} ] }
   "footage" v = { query | file, start?, loop?, zoom? (extra crop, e.g. 0.08 hides film borders), caption?, credit?, focus?, overlay?, fit?, title?, items? }
   fit "auto" (default): cover-fit, except a much wider picture in a tall frame (16:9 photo in a Short) is shown whole
   over a blurred copy of itself, so people at the sides are not cut away.

   tools/scripts/fetch_media.py downloads the files; build_props.py resolves each spec into
     __src  "<video id>/media/<file>"   (only when the file exists in studio/public; otherwise a placeholder is drawn)
     __type "photo" | "video"   __dur clip seconds   __w/__h pixel size   __credit short auto credit ("Photo: NASA")
   Everything is driven by the frame number (no randomness, no playback state), so renders are deterministic.
   ════════════════════════════════════════════════════════════════════════════ */

type P = { v: any; ctx: Ctx };
const FADE = 12; // cross-fade between items, frames

const KB_CYCLE = ["in", "left", "out", "right"];

/** Ken Burns transform at progress p (0..1). Pans keep the picture covering the frame: |shift| ≤ (1 - 1/scale) / 2. */
function kenBurns(kb: string, p: number, zoom: number) {
  const e = Easing.inOut(Easing.sin)(Math.min(1, Math.max(0, p)));
  const z = 1 + zoom;
  const pan = 0.5 * (1 - 1 / z) * 0.9 * 100; // max shift in % of the element
  switch (kb) {
    case "out": return { s: z - zoom * e, x: 0, y: 0 };
    case "left": return { s: z, x: pan * (1 - 2 * e), y: 0 };
    case "right": return { s: z, x: -pan * (1 - 2 * e), y: 0 };
    case "up": return { s: z, x: 0, y: pan * (1 - 2 * e) };
    case "down": return { s: z, x: 0, y: -pan * (1 - 2 * e) };
    case "none": return { s: 1.02, x: 0, y: 0 };
    default: return { s: 1 + zoom * e * 0.98 + 0.02, x: 0, y: 0 }; // "in"
  }
}

const focusOf = (it: any): [number, number] => {
  const f = Array.isArray(it.focus) ? it.focus : [0.5, 0.5];
  const n = (x: any) => Math.min(1, Math.max(0, Number(x) > 1 ? Number(x) / 100 : Number(x) || 0.5));
  return [n(f[0]), n(f[1])];
};

const filterFor = (overlay: string) => (overlay === "sepia" ? "sepia(0.62) saturate(0.85) contrast(1.06) brightness(0.96)" : "none");

const Overlay: React.FC<{ kind: string; strong: boolean }> = ({ kind, strong }) => (
  <>
    {kind === "dark" && <AbsoluteFill style={{ background: "rgba(0,0,0,0.38)" }} />}
    {kind !== "none" && (
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 70% at 50% 50%, transparent 55%, rgba(0,0,0,${kind === "dark" ? 0.6 : 0.5}) 100%)` }} />
    )}
    {kind === "sepia" && <AbsoluteFill style={{ background: "rgba(112,66,20,0.12)", mixBlendMode: "multiply" }} />}
    {strong && <AbsoluteFill style={{ background: "rgba(0,0,0,0.32)" }} />}
    {/* soft bottom band so captions / subtitles always read */}
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.28) 0%, transparent 18%, transparent 62%, rgba(0,0,0,0.55) 100%)" }} />
  </>
);

/** Shown when the file is missing (not fetched yet, offline, no result). Never crashes the render. */
const Placeholder: React.FC<{ it: any; label: string; high?: boolean }> = ({ it, label, high }) => {
  const f = useCurrentFrame();
  const lay = useLayout();
  const q = it.query || it.file || "media";
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at ${50 + Math.sin(f / 90) * 8}% 40%, ${C.bg} 0%, ${C.bg3} 85%)` }}>
      <AbsoluteFill style={{ backgroundImage: `repeating-linear-gradient(135deg, rgba(${C.lineRgb},0.05) 0 2px, transparent 2px 22px)` }} />
      <div style={{ position: "absolute", left: "8%", right: "8%", top: high ? "8%" : "50%", transform: high ? "none" : "translateY(-50%)", textAlign: "center",
        border: `2px dashed rgba(${C.lineRgb},0.28)`, borderRadius: 24, padding: lay.wide ? "56px 60px" : "44px 36px" }}>
        <div style={{ fontFamily: mono, fontSize: 22, letterSpacing: 5, color: C.amber, textTransform: "uppercase" }}>{label} pending</div>
        <div style={{ fontFamily: display, fontSize: lay.wide ? 54 : 46, fontWeight: 700, color: C.text, marginTop: 18, lineHeight: 1.15 }}>“{q}”</div>
        <div style={{ fontFamily: sans, fontSize: 22, color: C.muted, marginTop: 18 }}>run tools/scripts/fetch_media.py, or put your own file in assets/media/</div>
      </div>
    </AbsoluteFill>
  );
};

/** One picture or clip, cover-fitted around its focus point, moving from local frame 0 to `len`. */
const Shot: React.FC<{ it: any; idx: number; len: number; video: boolean; titled?: boolean }> = ({ it, idx, len, video, titled }) => {
  const f = useCurrentFrame();
  const [missing, setMissing] = React.useState(false);
  const overlay = it.overlay ?? "vignette";
  const [fx, fy] = focusOf(it);
  const lay = useLayout();
  const isVideo = video && it.__type !== "photo";
  // footage: gentle push-in (the clip already moves) on top of an optional fixed crop; photos: Ken Burns
  const kb = isVideo ? "in" : (it.kb ?? KB_CYCLE[idx % KB_CYCLE.length]);
  const zoom = isVideo ? 0.05 : Math.min(0.3, Math.max(0.02, it.zoom ?? (kb === "in" || kb === "out" ? 0.14 : 0.12)));
  const crop = isVideo ? 1 + Math.min(0.4, Math.max(0, Number(it.zoom) || 0)) : 1;
  const t = kenBurns(kb, f / Math.max(1, len), zoom);
  const origin = kb === "in" || kb === "out" ? `${fx * 100}% ${fy * 100}%` : "50% 50%";
  // contain over a blurred backdrop when cover would throw away most of a much wider picture (tall formats)
  const ar = it.__w && it.__h ? it.__w / it.__h : 0;
  const contain = it.fit === "contain" || (it.fit !== "cover" && !lay.wide && ar > 0 && ar / (lay.W / lay.H) > 1.9);
  const fit: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: contain ? "contain" : "cover",
    objectPosition: `${fx * 100}% ${fy * 100}%`, filter: filterFor(overlay) };
  if (!it.__src || missing) return <Placeholder it={it} label={video ? "footage" : "photo"} high={titled} />;

  let body: React.ReactNode;
  let back: React.ReactNode = null;
  if (isVideo) {
    const start = Math.round((Number(it.start) || 0) * 30);
    const clip = it.__dur ? Math.max(2, Math.floor(it.__dur * 30) - start - 2) : 0; // playable frames
    const vid = (st: React.CSSProperties) => <OffthreadVideo src={staticFile(it.__src)} muted trimBefore={start || undefined} style={st} onError={() => setMissing(true)} />;
    const hold = (el: React.ReactNode) =>
      clip && clip < len && it.loop ? <Loop durationInFrames={clip}>{el}</Loop>
        : clip && f >= clip ? <Freeze frame={clip - 1}>{el}</Freeze> // shorter than the scene: hold the last frame (push-in keeps moving)
          : el;
    body = hold(vid(fit));
    if (contain) back = hold(vid({ ...fit, objectFit: "cover", filter: "blur(40px) brightness(0.55)" }));
  } else {
    body = <Img src={staticFile(it.__src)} style={fit} onError={() => setMissing(true)} />;
    if (contain) back = <Img src={staticFile(it.__src)} style={{ ...fit, objectFit: "cover", filter: "blur(40px) brightness(0.55)" }} />;
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      {back && <AbsoluteFill style={{ transform: "scale(1.15)" }}>{back}</AbsoluteFill>}
      <AbsoluteFill style={{ transform: `scale(${t.s * crop}) translate(${t.x}%, ${t.y}%)`, transformOrigin: origin }}>{body}</AbsoluteFill>
    </AbsoluteFill>
  );
};

const CaptionTag: React.FC<{ text: string; at: number }> = ({ text, at }) => {
  const f = useCurrentFrame();
  const lay = useLayout();
  const o = interpolate(f, [at, at + 14], [0, 1], clamp);
  const line = interpolate(f, [at + 4, at + 26], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const pos: React.CSSProperties = lay.wide ? { left: 90, bottom: 196 } : { left: 60, right: 60, top: lay.H * (lay.tall ? 0.15 : 0.08) };
  return (
    <div style={{ position: "absolute", ...pos, opacity: o, transform: `translateX(${(1 - o) * -18}px)`, maxWidth: lay.wide ? 1100 : undefined }}>
      <div style={{ width: 70 * line, height: 3, background: C.amber, marginBottom: 12, borderRadius: 2 }} />
      <div style={{ fontFamily: sans, fontWeight: 600, fontSize: lay.wide ? 30 : 34, color: "#fff", letterSpacing: 0.4, textShadow: "0 2px 14px rgba(0,0,0,0.85)" }}>{text}</div>
    </div>
  );
};

const CreditTag: React.FC<{ text: string }> = ({ text }) => {
  const lay = useLayout();
  return (
    <div style={{ position: "absolute", right: lay.wide ? 44 : 36, top: lay.wide ? 40 : lay.H * (lay.tall ? 0.09 : 0.03), maxWidth: lay.wide ? 620 : lay.W * 0.7,
      textAlign: "right", fontFamily: sans, fontSize: lay.wide ? 16 : 20, fontWeight: 500, color: "rgba(255,255,255,0.72)", textShadow: "0 1px 6px rgba(0,0,0,0.9)",
      whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{text}</div>
  );
};

/** Shared body of photo + footage: items switch at their line (`on`), cross-fade, overlays, caption, credit, title. */
const MediaScene: React.FC<P & { video: boolean }> = ({ v, ctx, video }) => {
  const f = useCurrentFrame();
  const lay = useLayout();
  const items: any[] = v?.items?.length ? v.items.map((it: any) => ({ ...v, items: undefined, title: undefined, ...it })) : [v ?? {}];
  const starts = items.map((it, i) => (i === 0 ? 0 : ctx.at(it.on ?? i, it.d ?? 0)));
  let cur = 0; starts.forEach((s, i) => { if (f >= s) cur = i; });
  const it = items[cur];
  const title = v?.title;
  const tAt = title ? ctx.at(title.on ?? 0, title.d ?? 0.2) : 0;
  const credit = it.credit === false || it.credit === "" ? "" : (typeof it.credit === "string" ? it.credit : it.__credit ?? "");
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {items.map((x, i) => {
        if (i < cur - 1 || i > cur) return null;
        const from = starts[i];
        const end = i + 1 < items.length ? starts[i + 1] + FADE : ctx.dur;
        const o = i === 0 ? 1 : interpolate(f, [from, from + FADE], [0, 1], clamp);
        return (
          <Sequence key={i} from={from} durationInFrames={Math.max(1, end - from)} layout="none">
            <AbsoluteFill style={{ opacity: o }}><Shot it={x} idx={i} len={end - from} video={video} titled={!!title} /></AbsoluteFill>
          </Sequence>
        );
      })}
      <Overlay kind={it.overlay ?? "vignette"} strong={!!title && f >= tAt} />
      {title && (
        <div style={{ position: "absolute", left: lay.wide ? 140 : 60, right: lay.wide ? 140 : 60, top: "50%", transform: "translateY(-50%)", textShadow: "0 4px 30px rgba(0,0,0,0.6)" }}>
          <Headline pre={title.pre} acc={title.acc} post={title.post} at={tAt} size={title.size ?? (lay.wide ? 96 : 80)} align="center" />
        </div>
      )}
      {it.caption && <CaptionTag key={`c${cur}`} text={it.caption} at={starts[cur] + (cur === 0 ? 8 : FADE)} />}
      {credit && <CreditTag text={credit} />}
    </AbsoluteFill>
  );
};

export const PhotoScene: React.FC<P> = ({ v, ctx }) => <MediaScene v={v} ctx={ctx} video={false} />;
export const FootageScene: React.FC<P> = ({ v, ctx }) => <MediaScene v={v} ctx={ctx} video />;

export const MEDIA_KINDS: Record<string, React.FC<P>> = { photo: PhotoScene, footage: FootageScene };
export const MEDIA_FULL = ["photo", "footage"];
