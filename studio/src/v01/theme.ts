import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";
import { loadFont as loadSans } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

const serifOpts = { weights: ["400"], subsets: ["latin"] } as const;
loadSerif("italic", serifOpts as any);
export const serif = loadSerif("normal", serifOpts as any).fontFamily;
export const sans = loadSans("normal", { weights: ["400", "500", "600"], subsets: ["latin"] }).fontFamily;
export const mono = loadMono("normal", { weights: ["400", "500"], subsets: ["latin"] }).fontFamily;

// Look taken from the reference video: dark warm-brown room, cream serif titles, one pink italic accent word.
export const C = {
  bg: "#1c1512",
  bgGlow: "#3a2c26",
  cream: "#f4ede7",
  muted: "#a8988f",
  dim: "#6d5f58",
  pink: "#f48fb8",
  pinkDeep: "#e0679b",
  pinkSoft: "rgba(244,143,184,0.16)",
  card: "rgba(255,240,230,0.045)",
  cardBorder: "rgba(255,240,230,0.09)",
  term: "#15100e",
  green: "#8fd49b",
};
