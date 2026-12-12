import { Config } from "@remotion/cli/config";
import fs from "node:fs";

const chrome = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium-browser",
  "/usr/bin/chromium",
].find((p) => p && fs.existsSync(p));
if (chrome) {
  Config.setBrowserExecutable(chrome);
}
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
Config.setCodec("h264");
Config.setCrf(18);
