// Render one composition to mp4 with its props (bundles once, cleans its temp bundle afterwards).
// Usage: node scripts/render_video.mjs <compositionId> <props.json> <out.mp4> [scale=1] [from-to frames] [concurrency]
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const [id, propsPath, out, scale = "1", range, conc = "6"] = process.argv.slice(2);
const maxConc = Math.min(Number(conc), Math.max(1, os.cpus().length));
const inputProps = JSON.parse(fs.readFileSync(propsPath, "utf8"));
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
import { browserExecutable } from "./chrome_path.mjs";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
try {
  const composition = await selectComposition({ serveUrl, id, inputProps, browserExecutable, timeoutInMilliseconds: 180000 });
  const frameRange = range ? range.split("-").map(Number) : undefined;
  const t0 = Date.now(); let last = -1;
  await renderMedia({
    composition, serveUrl, codec: "h264", outputLocation: out, inputProps, browserExecutable, scale: Number(scale), frameRange,
    concurrency: maxConc, crf: 18, pixelFormat: "yuv420p", imageFormat: "jpeg", jpegQuality: 92, audioCodec: "aac", audioBitrate: "256k",
    timeoutInMilliseconds: 180000,
    onProgress: ({ progress }) => { const p = Math.floor(progress * 20); if (p !== last) { last = p; process.stdout.write(`${p * 5}% (${((Date.now() - t0) / 1000).toFixed(0)}s) `); } },
  });
  console.log(`\ndone ${out} in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
} finally {
  try { if (serveUrl.startsWith("/")) fs.rmSync(serveUrl, { recursive: true, force: true }); } catch {}
}
