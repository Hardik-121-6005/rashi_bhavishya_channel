import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import timeline from "../../public/v01/timeline.json";
import { Background, S, Scene } from "./kit";
import { Cta, Does, Hook, Meet, Plain, Plan, SceneProps, Step1, Step2, Step3, Steps, Tip, Why } from "./scenes";

// One scene per narration line; ids match script.json. Timing comes from audio/timeline.json,
// so re-recording the voice re-times the whole video automatically.
const SCENES: Record<string, React.FC<SceneProps>> = {
  hook: Hook, plain: Plain, meet: Meet, does: Does, steps: Steps, step1: Step1,
  step2: Step2, step3: Step3, plan: Plan, why: Why, tip: Tip, cta: Cta,
};
const LEAD = 0.25; // a scene appears this many seconds before its line is spoken

export const TOTAL_FRAMES = S(timeline.total);

export const Video: React.FC = () => {
  const lines = timeline.lines;
  const starts = lines.map((l, i) => (i === 0 ? 0 : S(l.start - LEAD)));
  return (
    <AbsoluteFill>
      <Background />
      {lines.map((l, i) => {
        const from = starts[i];
        const dur = (i + 1 < lines.length ? starts[i + 1] : TOTAL_FRAMES) - from;
        const Comp = SCENES[l.id];
        const voiceAt = S(l.start) - from;
        const v = (sec: number) => voiceAt + S(sec);
        return (
          <Sequence key={l.id} from={from} durationInFrames={dur} name={l.id}>
            <Scene dur={dur} fadeOut={i + 1 < lines.length}>
              <Comp v={v} dur={dur} />
            </Scene>
          </Sequence>
        );
      })}
      <Audio src={staticFile("v01/voiceover.mp3")} />
    </AbsoluteFill>
  );
};
