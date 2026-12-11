import { Config } from "@remotion/cli/config";

// Remotion's downloaded headless Chrome crashed on this Mac (ICU check failure), so use the installed Google Chrome.
Config.setBrowserExecutable("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome");
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
Config.setCodec("h264");
Config.setCrf(18);
