// Render one still near the end of every scene (bundles once), for a quick visual check.
// Usage: node scripts/stills.mjs <compositionId> <timeline.json> <outDir> [secBeforeSceneEnd=0.3] [scale=0.5] [props.json]
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const [id, timelinePath, outDir, before = "0.3", scale = "0.5", propsPath] = process.argv.slice(2);
const tl = JSON.parse(fs.readFileSync(timelinePath, "utf8"));
const inputProps = propsPath ? JSON.parse(fs.readFileSync(propsPath, "utf8")) : {};
fs.mkdirSync(outDir, { recursive: true });
const browserExecutable = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
// ONE browser for every still, always closed at the end (a browser per still left orphaned Chrome processes behind)
const puppeteerInstance = await openBrowser("chrome", { browserExecutable });
try {
  const composition = await selectComposition({ serveUrl, id, inputProps, browserExecutable, puppeteerInstance, timeoutInMilliseconds: 180000 });
  const scenes = tl.scenes ?? tl.lines.map((l) => ({ id: l.id, end: l.end }));
  let n = 0;
  for (const s of scenes) {
    const frame = Math.min(composition.durationInFrames - 1, Math.round((s.end - Number(before)) * 30));
    const out = path.join(outDir, `${String(++n).padStart(2, "0")}_${s.id}.png`);
    await renderStill({ composition, serveUrl, output: out, frame, scale: Number(scale), inputProps, browserExecutable, puppeteerInstance, timeoutInMilliseconds: 180000 });
    process.stdout.write(`${path.basename(out)} `);
  }
  console.log("\ndone");
} finally {
  await puppeteerInstance.close({ silent: true }).catch(() => {});
}
