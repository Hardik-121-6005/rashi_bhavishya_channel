import React from "react";
import { AbsoluteFill, Audio, CalculateMetadataFunction, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { BrandIntro, BrandOutro } from "./brand";
import { Captions } from "./captions";
import { BrowserScene, DiagramScene, PhoneScene, ScreensScene } from "./ui";
import { WebScene } from "./web";
import { MEDIA_FULL, MEDIA_KINDS } from "./media";
import { CARTOON_KINDS } from "./cartoon";
import { SHLOKA_FULL, SHLOKA_KINDS } from "./shloka";
import { Background, ChapterChip, clamp, Ctx, CurrentPoint, Headline, Layout, Points, Rail, useLayout } from "./kit";
import { applyLook, lookVars, S } from "./theme";
import { FULL, KINDS } from "./visuals";

/**
 * Generic explainer engine. Renders ANY video from props, no code changes needed:
 *   { script: <script.json>, timeline: <audio/timeline.json>, audio: "<id>/voiceover.mp3", brand: <brand/brand.json> }
 * tools/make_video.sh builds that props file and calls:
 *   npx remotion render src/index.ts explainer out.mp4 --props=<props.json>
 */
export type EngineProps = { script: any; timeline: any; audio: string; brand: any; screens?: Record<string, any> };

const ALL_KINDS: Record<string, React.FC<any>> = { ...KINDS, ...MEDIA_KINDS, ...CARTOON_KINDS, ...SHLOKA_KINDS, brand_intro: BrandIntro, brand_outro: BrandOutro,
  phone: PhoneScene, screens: ScreensScene, browser: BrowserScene, diagram: DiagramScene, web: WebScene };
const UI_KINDS = new Set(["phone", "screens", "browser", "web"]);
const ALL_FULL = new Set([...FULL, ...MEDIA_FULL, ...Object.keys(CARTOON_KINDS), ...SHLOKA_FULL, "brand_intro", "brand_outro", "screens"]);
const NO_CHROME = new Set(["brand_intro", "brand_outro"]);
const LEAD = 0.45; // a scene appears slightly before its first line is spoken

/** Output frame per format. landscape = YouTube 16:9 · portrait = Shorts/Reels 9:16 · feed = Instagram 4:5 · square = 1:1.
 *  Higher resolutions (1440p, 4K) are rendered with `--scale`, so the layout stays the same. */
export const FORMATS: Record<string, [number, number]> = {
  landscape: [1920, 1080], portrait: [1080, 1920], feed: [1080, 1350], square: [1080, 1080],
};
export const formatOf = (script: any) => (script?.format in FORMATS ? script.format : script?.orientation === "portrait" ? "portrait" : "landscape");

export const calcExplainer: CalculateMetadataFunction<EngineProps> = ({ props }) => {
  const [width, height] = FORMATS[formatOf(props.script)];
  return { durationInFrames: Math.max(30, S(props.timeline.total)), fps: 30, width, height };
};

/* Non-wide formats: the scene visual is designed on a 1080×720 stage at (80, 236) inside 1920×1080.
   We cut that stage out, scale it to the frame width and stack headline → visual → current key point → captions. */
const STAGE = { x: 80, y: 236, w: 1080, h: 720 };
function geo(lay: Layout) {
  if (lay.tall) return { headTop: 250, headSize: 68, s: 0.96, stageTop: 410, pointTop: 1110, pointSize: 40 };
  if (lay.feed) return { headTop: 64, headSize: 54, s: 0.86, stageTop: 180, pointTop: 820, pointSize: 32 };
  return { headTop: 44, headSize: 48, s: 0.74, stageTop: 130, pointTop: 680, pointSize: 28 }; // square
}

function layout(props: EngineProps) {
  const tl = props.timeline, script = props.script;
  const total = S(tl.total);
  const byId: Record<string, { sc: any; ch: any }> = {};
  script.chapters.forEach((ch: any) => ch.scenes.forEach((sc: any) => (byId[sc.id] = { sc, ch })));
  const starts: number[] = tl.scenes.map((s: any, i: number) => (i === 0 ? 0 : S(s.start - LEAD)));
  const chStarts: number[] = tl.chapters.map((c: any, i: number) => (i === 0 ? 0 : S(c.start - LEAD)));
  return { tl, script, total, byId, starts, chStarts };
}

/* On-screen narration text: a line's optional "cap" (e.g. Hinglish in Latin letters for a Hindi voice) replaces "say";
   *stars* are highlight marks in cap, not shown. Timing stays the voice's (words spread over the line's start..end). */
function captionLines(L: ReturnType<typeof layout>) {
  return L.tl.lines.flatMap((l: any) => {
    const cap = L.byId[l.sc]?.sc?.lines?.[l.i]?.cap;
    const line = typeof cap === "string" && cap.trim() ? { ...l, say: cap.replace(/\*/g, "").trim() } : l;
    return splitBeats(line);
  });
}

/** A line spoken in beat parts (" // " in say; timeline "parts") becomes one caption line per part, each on its
 *  real start/end, so the words after the hold ("Pehla, … Role.") don't show early. The caption text is cut after
 *  the same number of words as the spoken part, nudged ±1 word to land on punctuation (Hinglish ≈ Hindi word count). */
function splitBeats(l: any): any[] {
  const parts: { start: number; end: number; words: number }[] = l.parts ?? [];
  if (parts.length < 2) return [l];
  const words = String(l.say).replace(/\s+/g, " ").trim().split(" ");
  const out: any[] = [];
  let at = 0;
  parts.forEach((p, k) => {
    let cut = words.length;
    if (k < parts.length - 1) {
      cut = Math.min(words.length - 1, at + Math.max(1, p.words));
      for (const d of [0, 1, -1]) {
        const c = cut + d;
        if (c > at && c < words.length && /[,.!?;:।]$/.test(words[c - 1])) { cut = c; break; }
      }
    }
    const say = words.slice(at, cut).join(" ");
    if (say) out.push({ ...l, say, start: p.start, end: p.end, parts: undefined });
    at = cut;
  });
  return out.length ? out : [l];
}

const SceneFade: React.FC<{ dur: number; last: boolean; children: React.ReactNode }> = ({ dur, last, children }) => {
  const f = useCurrentFrame();
  const o = Math.min(interpolate(f, [0, 10], [0, 1], clamp), interpolate(f, [dur - (last ? 25 : 8), dur], [1, 0], clamp));
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

const Chrome: React.FC<{ L: ReturnType<typeof layout> }> = ({ L }) => {
  const f = useCurrentFrame();
  const lay = useLayout();
  if (!lay.wide) return null; // chapter chip + rail only make sense on 16:9
  let si = 0; L.starts.forEach((s, i) => { if (f >= s) si = i; });
  const cur = L.byId[L.tl.scenes[si].id];
  if (NO_CHROME.has(cur.sc.kind) || !cur.ch.num || !L.script.rail) return null;
  let ci = 0; L.chStarts.forEach((c, i) => { if (f >= c) ci = i; });
  const end = ci + 1 < L.chStarts.length ? L.chStarts[ci + 1] : L.total;
  const progress = (f - L.chStarts[ci]) / (end - L.chStarts[ci]);
  return (
    <>
      {cur.sc.kind !== "chapter" && <ChapterChip num={cur.ch.num} title={cur.ch.title} />}
      <Rail labels={L.script.rail} current={cur.ch.num - 1} progress={progress} />
    </>
  );
};

export const Explainer: React.FC<EngineProps> = (props) => {
  applyLook(props.script?.look); // must run before any child reads colours
  const L = layout(props);
  const lay = useLayout();
  const g = lay.wide ? null : geo(lay);
  const capOn = (props.script?.captions?.style ?? "none") !== "none";
  return (
    <AbsoluteFill style={lookVars(props.script?.look) as React.CSSProperties}>
      <Background look={props.script?.look} />
      {L.tl.scenes.map((s: any, i: number) => {
        const { sc, ch } = L.byId[s.id];
        const from = L.starts[i];
        const dur = (i + 1 < L.starts.length ? L.starts[i + 1] : L.total) - from;
        const lines = L.tl.lines.filter((l: any) => l.sc === s.id);
        const lf = lines.map((l: any) => S(l.start) - from);
        const base = lf.length ? 0 : S(s.start) - from; // silent scenes: time from scene start
        // lines = per-line frame ranges inside the scene (cartoon kinds flap mouths while a character's lines play)
        const ctx: Ctx & { lines: { s: number; e: number }[] } = { at: (on = 0, d = 0) => (lf.length ? lf[Math.min(on, lf.length - 1)] : base) + S(d), dur, nLines: lf.length,
          lines: lines.map((l: any) => ({ s: S(l.start) - from, e: S(l.end) - from })) };
        const Kind = ALL_KINDS[sc.kind];
        if (!Kind) throw new Error(`Unknown scene kind "${sc.kind}" in scene "${sc.id}"`);
        const full = ALL_FULL.has(sc.kind);
        const v = sc.kind === "chapter" ? { num: ch.num, ...sc.v } : sc.kind.startsWith("brand_") ? { ...(sc.v ?? {}), brand: props.brand } : UI_KINDS.has(sc.kind) ? { ...sc.v, __screens: props.screens ?? {}, __base: props.audio.split("/")[0] } : sc.v;
        const points = full ? [] : (sc.lines ?? []).map((l: any, k: number) => (l.pt ? { t: l.pt, at: lf[k] } : null)).filter(Boolean);
        return (
          <Sequence key={s.id} from={from} durationInFrames={dur} name={`${ch.id}/${s.id}`}>
            <SceneFade dur={dur} last={i + 1 === L.starts.length}>
              {full || !g ? (
                <>
                  {!full && (
                    <div style={{ position: "absolute", left: 80, top: 104, width: 1760 }}>
                      <Headline pre={sc.pre} acc={sc.acc} post={sc.post} at={2} size={60} />
                    </div>
                  )}
                  <Kind v={v} ctx={ctx} />
                  {!full && <Points items={points as any} />}
                </>
              ) : (
                <>
                  <div style={{ position: "absolute", left: 70, right: 70, top: g.headTop }}>
                    <Headline pre={sc.pre} acc={sc.acc} post={sc.post} at={2} size={g.headSize} align="center" />
                  </div>
                  <div style={{ position: "absolute", left: (lay.W - STAGE.w * g.s) / 2, top: g.stageTop, width: STAGE.w * g.s, height: STAGE.h * g.s }}>
                    <div style={{ position: "absolute", left: -STAGE.x * g.s, top: -STAGE.y * g.s, width: 1920, height: 1080, transform: `scale(${g.s})`, transformOrigin: "0 0" }}>
                      <Kind v={v} ctx={ctx} />
                    </div>
                  </div>
                  {!(capOn && lay.square) && <CurrentPoint items={points as any} top={g.pointTop} left={90} width={lay.W - 180} size={g.pointSize} />}
                </>
              )}
            </SceneFade>
          </Sequence>
        );
      })}
      <Chrome L={L} />
      <Captions lines={captionLines(L)} cfg={props.script?.captions} />
      <Audio src={staticFile(props.audio)} />
    </AbsoluteFill>
  );
};
