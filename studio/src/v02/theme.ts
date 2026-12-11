import { loadFont as loadDisplay } from "@remotion/google-fonts/BricolageGrotesque";
import { loadFont as loadAccent } from "@remotion/google-fonts/Fraunces";
import { loadFont as loadSans } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

// "Night Studio" theme: deep ink-navy room, dot grid, drifting teal/violet aurora,
// bold grotesque headings with ONE amber italic serif accent word (the idea we kept from the reference).
export const display = loadDisplay("normal", { weights: ["600", "700", "800"], subsets: ["latin"] } as any).fontFamily;
export const accent = loadAccent("italic", { weights: ["400", "600"], subsets: ["latin"] } as any).fontFamily;
export const sans = loadSans("normal", { weights: ["400", "500", "600", "700"], subsets: ["latin"] } as any).fontFamily;
export const mono = loadMono("normal", { weights: ["400", "500", "700"], subsets: ["latin"] } as any).fontFamily;

export const C = {
  ink: "#0a0f1e",
  ink2: "#121b36",
  text: "#eef1ff",
  muted: "#9aa3c7",
  dim: "#5d6690",
  faint: "#2a3358",
  amber: "#ffb84d",
  amberSoft: "rgba(255,184,77,0.14)",
  mint: "#5eead4",
  lilac: "#a78bfa",
  coral: "#ff7a6b",
  sky: "#7cc4ff",
  panel: "rgba(150,165,255,0.055)",
  panelBorder: "rgba(165,180,255,0.14)",
  codeBg: "#0b1124",
  win: "#0f1630",
  winSide: "#0c1329",
};

export const FPS = 30;
export const S = (sec: number) => Math.round(sec * FPS);
