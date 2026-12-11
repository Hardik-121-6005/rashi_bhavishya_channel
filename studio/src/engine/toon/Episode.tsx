/* TOON EPISODE — the animated timeline: shots in sequence, each with keyed item changes (poses, positions, expressions),
   camera keys + shake, timed effects (pop-in), lip sync (one mouth shape per frame per speaking character), automatic
   blinks + talking head-bob, motion-blur whips, flashes, and the mixed soundtrack.
   Props are built by videos/Comedy/<ep>/make_sample.py (strategy/22_comedy_animation_production.md). */
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { ShotSVG, Shot } from "./Shot";

type Key = { f: number; d?: number; i: number; set: any; ease?: string };
type CamKey = { f: number; d?: number; x?: number; y?: number; zoom?: number; rot?: number; ease?: string };
type FxKey = { f: number; until?: number; fx: any; pop?: number; out?: number };
type Talk = { i: number; f: number; v: string; nod?: number };
export type EpShot = {
  start: number; dur: number; shot: Shot; keys?: Key[]; cam?: CamKey[]; shake?: { f: number; d: number; a: number }[];
  fx?: FxKey[]; talk?: Talk[]; flash?: { f: number; d: number; c?: string }[]; whip?: number; fadeIn?: number; fadeOut?: number; noBlink?: number[];
  freeze?: [number, number][];  // freeze-frame spans (local frames): characters stop dead, picture desaturates, camera keeps drifting
  optKeys?: { f: number; set: any }[];  // room options switched at a frame (TV channel, lamp, power …)
};
export type EpisodeProps = { shots: EpShot[]; audio?: string; total: number };

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const EASE: Record<string, (k: number) => number> = {
  linear: (k) => k,
  inout: (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2),
  out: (k) => 1 - Math.pow(1 - k, 3),
  in: (k) => k * k * k,
  back: (k) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); },
  snap: (k) => (k < 1 ? 0 : 1),
};
const isObj = (v: any) => v && typeof v === "object" && !Array.isArray(v);
function merge(a: any, b: any): any {
  if (!isObj(a) || !isObj(b)) return b === undefined ? a : b;
  const o: any = { ...a };
  for (const k of Object.keys(b)) o[k] = k === "hold" || k === "holdB" || k === "o" ? b[k] : merge(a[k], b[k]);
  return o;
}
function lerp(a: any, b: any, k: number): any {
  if (typeof a === "number" && typeof b === "number") return a + (b - a) * k;
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) return a.map((v, i) => lerp(v, b[i], k));
  if (isObj(a) && isObj(b)) { const o: any = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) o[key] = key in a && key in b ? lerp(a[key], b[key], k) : key in b ? (k < 0.5 && typeof b[key] !== "number" ? a[key] : b[key]) : a[key]; return o; }
  if (a === undefined) return b;
  return k < 0.5 ? a : b;
}
/** keyed value at local frame lf: keys apply in order; the active one blends over d frames */
function keyed<T>(base: T, keys: { f: number; d?: number; set: any; ease?: string }[], lf: number): T {
  let st: any = base;
  for (const k of keys) {
    if (lf < k.f) break;
    const target = merge(st, k.set), d = k.d ?? 6;
    if (d <= 0 || lf >= k.f + d) { st = target; continue; }
    // discrete values that should switch at once (face / gesture changes read as acting beats)
    const kk = (EASE[k.ease ?? "inout"] ?? EASE.inout)(clamp((lf - k.f) / d));
    const mid = lerp(st, target, kk);
    for (const imm of ["expr", "mood", "mouth"]) if (imm in (k.set ?? {})) mid[imm] = target[imm];
    st = mid; break;
  }
  return st;
}
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export const frozenAt = (s: EpShot, lf: number) => { for (const [a, b] of s.freeze ?? []) if (lf >= a && lf < b) return a; return null; };
export function frameShot(s: EpShot, lfReal: number): Shot {
  const fz = frozenAt(s, lfReal), lf = fz ?? lfReal;
  const keysBy: Record<number, Key[]> = {};
  for (const k of s.keys ?? []) (keysBy[k.i] ??= []).push(k);
  // who is speaking right now (listeners turn their eyes to the speaker — strategy 05 §life)
  const talking = (s.talk ?? []).find((t) => lf >= t.f && lf < t.f + t.v.length);
  const talkerX = talking ? (() => { const base: any = s.shot.items[talking.i]; return keysBy[talking.i] ? (keyed(base, keysBy[talking.i].slice().sort((a, b) => a.f - b.f), lf) as any).x : base.x; })() : null;
  const items = s.shot.items.map((it: any, i) => {
    let st = keysBy[i] ? keyed(it, keysBy[i].sort((a, b) => a.f - b.f), lf) : it;
    if (st.kind === "char" || st.kind === "dog") {
      // automatic blink: every 2.3-4.6 s, 4 frames, a different rhythm per character
      const period = 70 + Math.floor(hash(i + s.start) * 70), ph = Math.floor(hash(i * 3 + 1) * period);
      const blink = !(s.noBlink ?? []).includes(i) && (lf + ph) % period < 4;
      st = { ...st, blink: st.blink || blink };
    }
    if (st.kind === "char" && fz == null) {
      const pose = { ...(st.pose ?? {}) };
      // idle life: a slow, per-character head sway so nobody stands like a cut-out
      pose.tilt = (pose.tilt ?? 0) + 1.4 * Math.sin(lf * 0.065 + hash(i * 5 + 2) * 6.28);
      if (talkerX != null && talking!.i !== i && pose.look == null && !st.noLook) {
        const dir = Math.sign(talkerX - st.x) * (st.flip ? -1 : 1);
        if (dir) pose.look = [0.42 * dir, 0.05];
      }
      st = { ...st, pose };
    }
    if (st.kind === "char") {
      const tk = (s.talk ?? []).find((t) => t.i === i && lf >= t.f && lf < t.f + t.v.length);
      if (tk) {
        const v = tk.v[lf - tk.f];
        const open = "CDEH".includes(v) ? 1 : "BFG".includes(v) ? 0.5 : 0;
        const pose = { ...(st.pose ?? {}) };
        pose.tilt = (pose.tilt ?? 0) + (tk.nod ?? 1) * (1.6 * Math.sin((lf - tk.f) * 0.33) + 1.2 * open);
        st = { ...st, pose, mouth: v === "X" ? st.mouth : v };
      }
    }
    return st;
  });
  const lfR = lfReal;  // camera, shakes, effects and flashes keep running through a freeze
  const cam = keyed(s.shot.cam ?? { x: 960, y: 540, zoom: 1, rot: 0 }, (s.cam ?? []).map((c) => ({ f: c.f, d: c.d, ease: c.ease, set: { x: c.x, y: c.y, zoom: c.zoom, rot: c.rot } })).map((k) => ({ ...k, set: Object.fromEntries(Object.entries(k.set).filter(([, v]) => v !== undefined)) })), lfR);
  let cx = cam.x, cy = cam.y;
  for (const sh of s.shake ?? []) if (lfR >= sh.f && lfR < sh.f + sh.d) {
    const k = 1 - (lfR - sh.f) / sh.d;
    cx += sh.a * k * (Math.sin(lfR * 2.9) + 0.5 * Math.sin(lfR * 7.3)) / cam.zoom;
    cy += sh.a * k * (Math.cos(lfR * 3.7) + 0.5 * Math.sin(lfR * 5.1)) / cam.zoom;
  }
  let mblur = 0;
  if (s.whip && lfR < s.whip) { const k = 1 - lfR / s.whip; cx += 900 * k * k / cam.zoom; mblur = 40 * k; }
  const fx = [...(s.shot.fx ?? []).map((f: any) => f)];
  for (const fk of s.fx ?? []) {
    if (lfR < fk.f || (fk.until != null && lfR >= fk.until)) continue;
    const pop = fk.pop ?? 6, k = pop > 0 ? clamp((lfR - fk.f) / pop) : 1;
    const out = fk.until != null && fk.out ? clamp((fk.until - lfR) / fk.out) : 1;
    fx.push({ ...fk.fx, _s: pop > 0 ? EASE.back(k) * (0.4 + 0.6 * out) : undefined, _o: Math.min(clamp(k * 2), out), _p: fk.until != null ? EASE.inout(clamp((lfR - fk.f) / Math.max(1, fk.until - fk.f))) : 0 });
  }
  let flash = 0, flashColor: string | undefined;
  for (const fl of s.flash ?? []) if (lfR >= fl.f && lfR < fl.f + fl.d) { flash = Math.max(flash, 1 - (lfR - fl.f) / fl.d); flashColor = fl.c; }
  const fade = Math.max(s.fadeIn && lfR < s.fadeIn ? 1 - lfR / s.fadeIn : 0, s.fadeOut && lfR > s.dur - s.fadeOut ? (lfR - (s.dur - s.fadeOut)) / s.fadeOut : 0);
  let opt = s.shot.opt;
  for (const k of s.optKeys ?? []) if (lfR >= k.f) opt = { ...(opt ?? {}), ...k.set };
  return { ...s.shot, opt, items, cam: { ...cam, x: cx, y: cy }, fx, mblur, flash, flashColor, fade, ...(fz != null ? { grade: "freeze", frozen: true } : {}) } as any;
}

export const ToonEpisode: React.FC<EpisodeProps> = ({ shots, audio }) => {
  const f = useCurrentFrame();
  let s = shots[0];
  for (const sh of shots) if (f >= sh.start) s = sh;
  const lf = f - s.start;
  return <AbsoluteFill style={{ background: "#000" }}>
    <ShotSVG shot={frameShot(s, lf)} f={frozenAt(s, lf) ?? lf} />
    {audio ? <Audio src={staticFile(audio)} /> : null}
  </AbsoluteFill>;
};
export const calcToonEpisode = ({ props }: { props: EpisodeProps }) => ({ durationInFrames: Math.max(1, props.total ?? 1) });
