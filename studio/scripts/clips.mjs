// Render short, silent preview CLIPS (mp4) + a poster still (jpg) per item, for the app's hover previews.
// Bundles once. Usage: node scripts/clips.mjs <spec.json>
//   spec = { "out": "<dir>", "items": [ { "name": "look_night_scene", "props": "<render_props.json>", "from": 18.5, "dur": 4,
//            "scale": 0.3, "script": { "look": "night", "format": "landscape", "captions": {...} } } ] }
// Each item's "script" is merged over props.script. Existing outputs are skipped unless spec.force is true.
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const spec = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
fs.mkdirSync(spec.out, { recursive: true });
const browserExecutable = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const propsCache = {};
let n = 0;
for (const it of spec.items) {
  const mp4 = path.join(spec.out, `${it.name}.mp4`), jpg = path.join(spec.out, `${it.name}.jpg`);
  if (!spec.force && fs.existsSync(mp4) && fs.existsSync(jpg)) { process.stdout.write(`skip ${it.name}\n`); continue; }
  const base = (propsCache[it.props] ??= JSON.parse(fs.readFileSync(it.props, "utf8")));
  const inputProps = { ...base, script: { ...base.script, ...(it.script ?? {}) } };
  const composition = await selectComposition({ serveUrl, id: it.composition ?? "explainer", inputProps, browserExecutable });
  const a = Math.max(0, Math.min(composition.durationInFrames - 2, Math.round((it.from ?? 0) * 30)));
  const b = Math.min(composition.durationInFrames - 1, a + Math.round((it.dur ?? 4) * 30));
  const t0 = Date.now();
  await renderMedia({ composition, serveUrl, codec: "h264", outputLocation: mp4, inputProps, browserExecutable, frameRange: [a, b],
    scale: it.scale ?? 0.3, muted: true, crf: 30, concurrency: 2, imageFormat: "jpeg", jpegQuality: 80, pixelFormat: "yuv420p" });
  await renderStill({ composition, serveUrl, output: jpg, frame: Math.round(it.poster != null ? it.poster * 30 : (a + b) / 2), scale: it.scale ?? 0.3,
    inputProps, browserExecutable, imageFormat: "jpeg", jpegQuality: 82 });
  n++;
  process.stdout.write(`clip ${it.name} ${((Date.now() - t0) / 1000).toFixed(0)}s\n`);
}
console.log(`done ${n} clips`);
