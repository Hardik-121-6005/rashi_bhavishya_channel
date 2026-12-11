// Render many preview stills from one video with different look / format / caption settings (bundles once).
// Usage: node scripts/samples.mjs <spec.json>
//   spec = { "props": "<render_props.json>", "out": "<dir>", "scale": 0.4,
//            "items": [ { "name": "night_landscape", "sec": 27, "script": { "look": "night", "format": "landscape", "captions": {...} } } ] }
// Each item's "script" object is merged over props.script, so any script.json top-level field can be previewed.
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const spec = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const base = JSON.parse(fs.readFileSync(spec.props, "utf8"));
fs.mkdirSync(spec.out, { recursive: true });
const browserExecutable = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
for (const it of spec.items) {
  const inputProps = { ...base, script: { ...base.script, ...(it.script ?? {}) } };
  const composition = await selectComposition({ serveUrl, id: it.composition ?? "explainer", inputProps, browserExecutable });
  const frame = Math.min(composition.durationInFrames - 1, Math.round(it.sec * 30));
  const out = path.join(spec.out, `${it.name}.${spec.format ?? "jpeg"}`);
  await renderStill({ composition, serveUrl, output: out, frame, scale: it.scale ?? spec.scale ?? 0.5, inputProps, browserExecutable,
    imageFormat: spec.format ?? "jpeg", jpegQuality: 86 });
  process.stdout.write(`${path.basename(out)} `);
}
console.log("\ndone");
