// Render stills at chosen moments (bundles once, one browser).
// Usage: node scripts/frames.mjs <compositionId> <props.json> <outDir> <scale> name=SECONDS [name=SECONDS ...]
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const [id, propsPath, outDir, scale, ...shots] = process.argv.slice(2);
const inputProps = JSON.parse(fs.readFileSync(propsPath, "utf8"));
fs.mkdirSync(outDir, { recursive: true });
const browserExecutable = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const puppeteerInstance = await openBrowser("chrome", { browserExecutable });
try {
  const composition = await selectComposition({ serveUrl, id, inputProps, browserExecutable, puppeteerInstance, timeoutInMilliseconds: 180000 });
  for (const s of shots) {
    const [name, sec] = s.split("=");
    const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(sec) * 30));
    const out = path.join(outDir, `${name}.png`);
    await renderStill({ composition, serveUrl, output: out, frame, scale: Number(scale), inputProps, browserExecutable, puppeteerInstance, timeoutInMilliseconds: 180000 });
    process.stdout.write(`${name} `);
  }
  console.log("\ndone");
} finally {
  await puppeteerInstance.close({ silent: true }).catch(() => {});
  // every bundle() leaves ~290 MB in the system temp folder; remove ours so repeated renders don't fill the Mac disk
  try { if (serveUrl.startsWith("/")) fs.rmSync(serveUrl, { recursive: true, force: true }); } catch {}
}
