import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import script from "../../../videos/02_claude_code_complete_beginner_guide/script.json";
import timeline from "../../public/v02/timeline.json";
import { Background, ChapterChip, clamp, Ctx, Headline, Points, Rail } from "./kit";
import { S } from "./theme";
import { FULL, KINDS } from "./visuals";

// Everything (text, key points, visuals) comes from script.json; timing comes from timeline.json,
// which make_voiceover_v2.py writes after recording the voice. Re-record -> the video re-times itself.
type Sc = any;
const scenesById: Record<string, { sc: Sc; ch: any }> = {};
(script as any).chapters.forEach((ch: any) => ch.scenes.forEach((sc: Sc) => (scenesById[sc.id] = { sc, ch })));
const tl = timeline as any;
export const TOTAL_FRAMES = S(tl.total);
const LEAD = 0.45; // scene appears slightly before its first line is spoken

const starts: number[] = tl.scenes.map((s: any, i: number) => (i === 0 ? 0 : S(s.start - LEAD)));
const chapterFrames: number[] = tl.chapters.map((c: any, i: number) => (i === 0 ? 0 : S(c.start - LEAD)));

const SceneFade: React.FC<{ dur: number; last: boolean; children: React.ReactNode }> = ({ dur, last, children }) => {
  const f = useCurrentFrame();
  const o = Math.min(interpolate(f, [0, 10], [0, 1], clamp), last ? interpolate(f, [dur - 25, dur], [1, 0], clamp) : interpolate(f, [dur - 8, dur], [1, 0], clamp));
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

const Chrome: React.FC = () => {
  const f = useCurrentFrame();
  let ci = 0;
  chapterFrames.forEach((cf, i) => { if (f >= cf) ci = i; });
  const ch = (script as any).chapters[ci];
  if (!ch.num) return null; // intro has no chrome
  const end = ci + 1 < chapterFrames.length ? chapterFrames[ci + 1] : TOTAL_FRAMES;
  const progress = (f - chapterFrames[ci]) / (end - chapterFrames[ci]);
  const onCard = f < chapterFrames[ci] + S(tl.scenes.find((s: any) => s.id === ch.scenes[0].id).end - tl.chapters[ci].start + LEAD + 0.3);
  return (
    <>
      {!onCard && <ChapterChip num={ch.num} title={ch.title} />}
      <Rail labels={(script as any).rail} current={ch.num - 1} progress={progress} />
    </>
  );
};

export const Video: React.FC = () => (
  <AbsoluteFill>
    <Background />
    {tl.scenes.map((s: any, i: number) => {
      const { sc, ch } = scenesById[s.id];
      const from = starts[i];
      const dur = (i + 1 < starts.length ? starts[i + 1] : TOTAL_FRAMES) - from;
      const lines = tl.lines.filter((l: any) => l.sc === s.id);
      const lf = lines.map((l: any) => S(l.start) - from);
      const ctx: Ctx = { at: (on = 0, d = 0) => lf[Math.min(on, lf.length - 1)] + S(d), dur, nLines: lf.length };
      const Kind = KINDS[sc.kind];
      const full = FULL.has(sc.kind);
      const v = sc.kind === "chapter" ? { num: ch.num, ...sc.v } : sc.v;
      const points = full ? [] : sc.lines.map((l: any, k: number) => (l.pt ? { t: l.pt, at: lf[k] } : null)).filter(Boolean);
      return (
        <Sequence key={s.id} from={from} durationInFrames={dur} name={`${ch.id}/${s.id}`}>
          <SceneFade dur={dur} last={i + 1 === starts.length}>
            {!full && (
              <div style={{ position: "absolute", left: 80, top: 104, width: 1760 }}>
                <Headline pre={sc.pre} acc={sc.acc} post={sc.post} at={2} size={60} />
              </div>
            )}
            <Kind v={v} ctx={ctx} />
            {!full && <Points items={points as any} />}
          </SceneFade>
        </Sequence>
      );
    })}
    <Chrome />
    <Audio src={staticFile("v02/voiceover.mp3")} />
  </AbsoluteFill>
);
