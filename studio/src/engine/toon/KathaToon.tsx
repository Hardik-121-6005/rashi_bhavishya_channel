/* TOON KATHA — portrait (1080×1920) Mahabharat Reels drawn with the toon rig (Mahabharat cast + sets), with the series'
   patra captions and the katha voice + music mix. Props are built by videos/Mahabharat/<id>/make_toon.py. */
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadYatra } from "@remotion/google-fonts/YatraOne";
import { ShotSVG } from "./Shot";
import { frameShot, EpShot } from "./Episode";
import { Captions } from "../captions";
import "./mb_cast";
import "./mb_sets";

const { fontFamily: YATRA } = loadYatra("normal", { weights: ["400"], subsets: ["devanagari", "latin"] });
export type KathaToonProps = { shots: EpShot[]; audio?: string; total: number; lines?: any[]; captions?: any };

export const KathaToon: React.FC<KathaToonProps> = ({ shots, audio, lines, captions }) => {
  const f = useCurrentFrame();
  let s = shots[0];
  for (const sh of shots) if (f >= sh.start) s = sh;
  const lf = f - s.start;
  const fr: any = frameShot(s, lf);
  fr.w = 1080; fr.h = 1920;
  fr.fx = (fr.fx ?? []).map((x: any) => (x.id === "katha_card" ? { ...x, font: YATRA } : x));
  for (const it of fr.items ?? []) if (it.kind === "item" && it.id === "katha_card") it.o = { ...(it.o ?? {}), font: `'${YATRA}', serif` };
  return <AbsoluteFill style={{ background: "#000" }}>
    <ShotSVG shot={fr} f={lf} />
    {lines && captions && <Captions lines={lines} cfg={captions} />}
    {audio ? <Audio src={staticFile(audio)} /> : null}
  </AbsoluteFill>;
};
export const calcKathaToon = ({ props }: { props: KathaToonProps }) => ({ durationInFrames: Math.max(1, props.total ?? 1) });
