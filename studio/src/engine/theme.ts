import { loadFont as loadBricolage } from "@remotion/google-fonts/BricolageGrotesque";
import { loadFont as loadFraunces } from "@remotion/google-fonts/Fraunces";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadJetBrains } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadSpaceGrotesk } from "@remotion/google-fonts/SpaceGrotesk";
// Fonts of the extra looks: loaded LAZILY (only the active look's fonts are fetched, see useFonts()).
import * as AnekDevanagari from "@remotion/google-fonts/AnekDevanagari";
import * as Amita from "@remotion/google-fonts/Amita";
import * as Anton from "@remotion/google-fonts/Anton";
import * as ArchivoBlack from "@remotion/google-fonts/ArchivoBlack";
import * as Baloo2 from "@remotion/google-fonts/Baloo2";
import * as Bangers from "@remotion/google-fonts/Bangers";
import * as Barlow from "@remotion/google-fonts/Barlow";
import * as Caveat from "@remotion/google-fonts/Caveat";
import * as ChakraPetch from "@remotion/google-fonts/ChakraPetch";
import * as Cinzel from "@remotion/google-fonts/Cinzel";
import * as ComicNeue from "@remotion/google-fonts/ComicNeue";
import * as CormorantGaramond from "@remotion/google-fonts/CormorantGaramond";
import * as CourierPrime from "@remotion/google-fonts/CourierPrime";
import * as DMSerifDisplay from "@remotion/google-fonts/DMSerifDisplay";
import * as EBGaramond from "@remotion/google-fonts/EBGaramond";
import * as Exo2 from "@remotion/google-fonts/Exo2";
import * as Fredoka from "@remotion/google-fonts/Fredoka";
import * as IBMPlexMono from "@remotion/google-fonts/IBMPlexMono";
import * as IBMPlexSans from "@remotion/google-fonts/IBMPlexSans";
import * as Kalam from "@remotion/google-fonts/Kalam";
import * as Khand from "@remotion/google-fonts/Khand";
import * as Lexend from "@remotion/google-fonts/Lexend";
import * as Lora from "@remotion/google-fonts/Lora";
import * as Manrope from "@remotion/google-fonts/Manrope";
import * as Mukta from "@remotion/google-fonts/Mukta";
import * as NotoSansDevanagari from "@remotion/google-fonts/NotoSansDevanagari";
import * as NotoSerifDevanagari from "@remotion/google-fonts/NotoSerifDevanagari";
import * as Nunito from "@remotion/google-fonts/Nunito";
import * as Orbitron from "@remotion/google-fonts/Orbitron";
import * as Oswald from "@remotion/google-fonts/Oswald";
import * as Outfit from "@remotion/google-fonts/Outfit";
import * as Pacifico from "@remotion/google-fonts/Pacifico";
import * as PermanentMarker from "@remotion/google-fonts/PermanentMarker";
import * as Poppins from "@remotion/google-fonts/Poppins";
import * as Rajdhani from "@remotion/google-fonts/Rajdhani";
import * as Righteous from "@remotion/google-fonts/Righteous";
import * as RozhaOne from "@remotion/google-fonts/RozhaOne";
import * as ShareTechMono from "@remotion/google-fonts/ShareTechMono";
import * as Sora from "@remotion/google-fonts/Sora";
import * as SpecialElite from "@remotion/google-fonts/SpecialElite";
import * as Teko from "@remotion/google-fonts/Teko";
import * as YatraOne from "@remotion/google-fonts/YatraOne";

/**
 * LOOKS: one engine, many visual styles. A video picks one with `"look"` in script.json
 * (ids = styles/looks.json, the catalog; every id there must exist here AND in kit.tsx `BGS`). Default "night".
 *
 * How it works: every component reads colours from `C` and fonts from the CSS variables below.
 * The engine calls applyLook(look) once at the top of each render (mutates C, loads that look's fonts) and puts
 * lookVars(look) on the root element, so no component needs to know which look is active.
 *
 * Hindi: every font stack ends with a Devanagari-capable font, so Devanagari text never falls back to a system font.
 */
const L = (fam: string) => fam;
const f = {
  bricolage: L(loadBricolage("normal", { weights: ["600", "700", "800"], subsets: ["latin"] } as any).fontFamily),
  fraunces: L(loadFraunces("italic", { weights: ["400", "600"], subsets: ["latin"] } as any).fontFamily),
  inter: L(loadInter("normal", { weights: ["400", "500", "600", "700", "800"], subsets: ["latin"] } as any).fontFamily),
  jetbrains: L(loadJetBrains("normal", { weights: ["400", "500", "700"], subsets: ["latin"] } as any).fontFamily),
  montserrat: L(loadMontserrat("normal", { weights: ["600", "700", "800", "900"], subsets: ["latin"] } as any).fontFamily),
  montserratI: L(loadMontserrat("italic", { weights: ["800", "900"], subsets: ["latin"] } as any).fontFamily),
  playfair: L(loadPlayfair("normal", { weights: ["600", "700", "800"], subsets: ["latin"] } as any).fontFamily),
  playfairI: L(loadPlayfair("italic", { weights: ["500", "600", "700"], subsets: ["latin"] } as any).fontFamily),
  space: L(loadSpaceGrotesk("normal", { weights: ["500", "600", "700"], subsets: ["latin"] } as any).fontFamily),
};

/* ───────────── Lazy fonts ───────────── */
type FontMod = { loadFont: (style?: any, options?: any) => { fontFamily: string }; fontFamily: string };
/** One font face set: family name (known statically) + a loader that fetches it the first time a look needs it. */
type Font = { fam: string; load: () => void };
const DEV = ["devanagari"];
const LAT = ["latin"];
const BOTH = ["latin", "devanagari"];
const gf = (m: FontMod, style: "normal" | "italic", weights: string[], subsets: string[]): Font => {
  let done = false;
  return { fam: m.fontFamily, load: () => { if (!done) { done = true; m.loadFont(style, { weights, subsets }); } } };
};
const eager = (fam: string): Font => ({ fam, load: () => {} });
const W = ["400", "500", "600", "700", "800"];
const F = {
  // already loaded above (original looks)
  bricolage: eager(f.bricolage), fraunces: eager(f.fraunces), inter: eager(f.inter), jetbrains: eager(f.jetbrains),
  montserrat: eager(f.montserrat), montserratI: eager(f.montserratI), playfair: eager(f.playfair), playfairI: eager(f.playfairI), space: eager(f.space),
  // Devanagari fallbacks (devanagari subset only: Latin comes from the look's main font)
  mukta: gf(Mukta as FontMod, "normal", W, DEV),
  notoSans: gf(NotoSansDevanagari as FontMod, "normal", W, DEV),
  notoSerif: gf(NotoSerifDevanagari as FontMod, "normal", ["400", "500", "600", "700", "800"], DEV),
  anek: gf(AnekDevanagari as FontMod, "normal", W, DEV),
  amita: gf(Amita as FontMod, "normal", ["400", "700"], DEV),
  khand: gf(Khand as FontMod, "normal", ["500", "600", "700"], DEV),
  // look fonts (some of them are Devanagari-capable themselves: Kalam, Rajdhani, Poppins, Yatra One, Rozha One, Teko, Baloo 2)
  kalam: gf(Kalam as FontMod, "normal", ["400", "700"], BOTH),
  caveat: gf(Caveat as FontMod, "normal", ["600", "700"], LAT),
  marker: gf(PermanentMarker as FontMod, "normal", ["400"], LAT),
  rajdhani: gf(Rajdhani as FontMod, "normal", ["500", "600", "700"], BOTH),
  plexMono: gf(IBMPlexMono as FontMod, "normal", ["400", "500", "700"], LAT),
  plexSans: gf(IBMPlexSans as FontMod, "normal", ["400", "500", "600", "700"], LAT),
  barlow: gf(Barlow as FontMod, "normal", W, LAT),
  oswald: gf(Oswald as FontMod, "normal", ["500", "600", "700"], LAT),
  manrope: gf(Manrope as FontMod, "normal", W, LAT),
  chakra: gf(ChakraPetch as FontMod, "normal", ["500", "600", "700"], LAT),
  shareMono: gf(ShareTechMono as FontMod, "normal", ["400"], LAT),
  righteous: gf(Righteous as FontMod, "normal", ["400"], LAT),
  pacifico: gf(Pacifico as FontMod, "normal", ["400"], LAT),
  outfit: gf(Outfit as FontMod, "normal", W, LAT),
  bangers: gf(Bangers as FontMod, "normal", ["400"], LAT),
  comicNeue: gf(ComicNeue as FontMod, "normal", ["400", "700"], LAT),
  archivoBlack: gf(ArchivoBlack as FontMod, "normal", ["400"], LAT),
  cormorant: gf(CormorantGaramond as FontMod, "normal", ["500", "600", "700"], LAT),
  cormorantI: gf(CormorantGaramond as FontMod, "italic", ["500", "600"], LAT),
  dmSerif: gf(DMSerifDisplay as FontMod, "normal", ["400"], LAT),
  dmSerifI: gf(DMSerifDisplay as FontMod, "italic", ["400"], LAT),
  loraI: gf(Lora as FontMod, "italic", ["500", "600"], LAT),
  lora: gf(Lora as FontMod, "normal", ["400", "500", "600", "700"], LAT),
  nunito: gf(Nunito as FontMod, "normal", W, LAT),
  specialElite: gf(SpecialElite as FontMod, "normal", ["400"], LAT),
  courier: gf(CourierPrime as FontMod, "normal", ["400", "700"], LAT),
  yatra: gf(YatraOne as FontMod, "normal", ["400"], BOTH),
  rozha: gf(RozhaOne as FontMod, "normal", ["400"], BOTH),
  poppins: gf(Poppins as FontMod, "normal", W, BOTH),
  cinzel: gf(Cinzel as FontMod, "normal", ["600", "700", "800"], LAT),
  ebGaramondI: gf(EBGaramond as FontMod, "italic", ["500", "600"], LAT),
  sora: gf(Sora as FontMod, "normal", W, LAT),
  exo: gf(Exo2 as FontMod, "normal", W, LAT),
  orbitron: gf(Orbitron as FontMod, "normal", ["600", "700"], LAT),
  anton: gf(Anton as FontMod, "normal", ["400"], LAT),
  teko: gf(Teko as FontMod, "normal", ["500", "600", "700"], BOTH),
  fredoka: gf(Fredoka as FontMod, "normal", ["400", "500", "600", "700"], LAT),
  lexend: gf(Lexend as FontMod, "normal", W, LAT),
  baloo: gf(Baloo2 as FontMod, "normal", W, BOTH),
};

const SANS_DEV = F.mukta.fam; // the global Devanagari fallback (loaded by every look)
// Components use these; the real family comes from the active look (CSS variable on the root).
export const display = `var(--f-display, '${f.bricolage}', '${SANS_DEV}', sans-serif)`;
export const accent = `var(--f-accent, '${f.fraunces}', '${SANS_DEV}', serif)`;
export const sans = `var(--f-sans, '${f.inter}', '${SANS_DEV}', sans-serif)`;
export const mono = `var(--f-mono, '${f.jetbrains}', '${SANS_DEV}', monospace)`;
export const captionFont = `var(--f-caption, '${f.inter}', '${SANS_DEV}', sans-serif)`;
export const popFont = `'${f.montserrat}', '${SANS_DEV}', sans-serif`;

type Palette = {
  bg: string; bg2: string; bg3: string; // page background gradient
  ink: string; ink2: string; // ink = text placed ON the accent colour
  text: string; muted: string; dim: string; faint: string;
  amber: string; amber2: string; amberSoft: string; mint: string; lilac: string; coral: string; sky: string;
  panel: string; panelBorder: string; codeBg: string; win: string; winSide: string;
  amberRgb: string; mintRgb: string; coralRgb: string; lineRgb: string; // "r,g,b" for rgba() with custom alpha
};

export type LookId =
  | "night" | "paper" | "neon" | "film" | "pop"
  | "chalk" | "whiteboard" | "blueprint" | "newsroom" | "market" | "hacker" | "retro" | "comic" | "swiss" | "luxe"
  | "earthy" | "mystery" | "desi" | "epic" | "glass" | "space" | "sports" | "kids" | "lab" | "cartoon";
type Slot = "display" | "accent" | "sans" | "mono" | "caption";
type Look = {
  name: string; c: Palette; accentItalic: boolean; glow?: string;
  /** font stacks, first = main font, last = Devanagari-capable fallback; a generic family is appended automatically */
  fonts: Record<Slot, Font[]>;
  /** new looks: never fake bold/italic (single-weight display fonts would smear) */
  noSynth?: boolean;
};

/* palette helper for the new looks: derives the rgb strings and amberSoft from the hex colours */
const rgb = (hex: string) => { const n = parseInt(hex.slice(1), 16); return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`; };
type PalIn = Omit<Palette, "amberSoft" | "amberRgb" | "mintRgb" | "coralRgb" | "ink2"> & { ink2?: string; soft?: number };
const pal = (p: PalIn): Palette => {
  const { soft = 0.14, ...c } = p;
  return { ...c, ink2: p.ink2 ?? p.bg, amberSoft: `rgba(${rgb(p.amber)},${soft})`, amberRgb: rgb(p.amber), mintRgb: rgb(p.mint), coralRgb: rgb(p.coral) };
};
const same = (a: Font[]): Record<Slot, Font[]> => ({ display: a, accent: a, sans: a, mono: a, caption: a });

export const LOOKS: Record<LookId, Look> = {
  night: {
    name: "Night Studio",
    accentItalic: true,
    fonts: { display: [F.bricolage, F.mukta], accent: [F.fraunces, F.mukta], sans: [F.inter, F.mukta], mono: [F.jetbrains, F.mukta], caption: [F.inter, F.mukta] },
    c: {
      bg: "#121b36", bg2: "#0a0f1e", bg3: "#070b17", ink: "#0a0f1e", ink2: "#121b36",
      text: "#eef1ff", muted: "#9aa3c7", dim: "#5d6690", faint: "#2a3358",
      amber: "#ffb84d", amber2: "#ff8a3d", amberSoft: "rgba(255,184,77,0.14)", mint: "#5eead4", lilac: "#a78bfa", coral: "#ff7a6b", sky: "#7cc4ff",
      panel: "rgba(150,165,255,0.055)", panelBorder: "rgba(165,180,255,0.14)", codeBg: "#0b1124", win: "#0f1630", winSide: "#0c1329",
      amberRgb: "255,184,77", mintRgb: "94,234,212", coralRgb: "255,122,107", lineRgb: "165,180,255",
    },
  },
  paper: {
    name: "Clean Paper",
    accentItalic: true,
    fonts: { display: [F.bricolage, F.mukta], accent: [F.fraunces, F.mukta], sans: [F.inter, F.mukta], mono: [F.jetbrains, F.mukta], caption: [F.inter, F.mukta] },
    c: {
      bg: "#fbf8f1", bg2: "#f4efe3", bg3: "#ebe4d3", ink: "#fffdf8", ink2: "#f4efe3",
      text: "#1b1d24", muted: "#4f5566", dim: "#868b99", faint: "#ddd6c6",
      amber: "#d9480f", amber2: "#f08c00", amberSoft: "rgba(217,72,15,0.10)", mint: "#0b8a68", lilac: "#6741d9", coral: "#c92a2a", sky: "#1c6bc4",
      panel: "rgba(255,255,255,0.78)", panelBorder: "rgba(40,40,60,0.13)", codeBg: "#fffdf8", win: "#ffffff", winSide: "#f6f2e9",
      amberRgb: "217,72,15", mintRgb: "11,138,104", coralRgb: "201,42,42", lineRgb: "60,60,90",
    },
  },
  neon: {
    name: "Neon Pulse",
    accentItalic: false,
    glow: "0 0 18px rgba(255,43,214,0.28)",
    fonts: { display: [F.space, F.mukta], accent: [F.space, F.mukta], sans: [F.inter, F.mukta], mono: [F.jetbrains, F.mukta], caption: [F.space, F.mukta] },
    c: {
      bg: "#0d0620", bg2: "#06030f", bg3: "#020106", ink: "#06030f", ink2: "#0d0620",
      text: "#f5f0ff", muted: "#a99cc8", dim: "#6c5f8f", faint: "#2a1f45",
      amber: "#ff2bd6", amber2: "#7b2bff", amberSoft: "rgba(255,43,214,0.14)", mint: "#00f5d4", lilac: "#9d6bff", coral: "#ff5d73", sky: "#4cc9f0",
      panel: "rgba(160,110,255,0.07)", panelBorder: "rgba(190,140,255,0.22)", codeBg: "#0a0518", win: "#0e0822", winSide: "#0b061b",
      amberRgb: "255,43,214", mintRgb: "0,245,212", coralRgb: "255,93,115", lineRgb: "190,140,255",
    },
  },
  film: {
    name: "Documentary Film",
    accentItalic: true,
    fonts: { display: [F.playfair, F.notoSerif], accent: [F.playfairI, F.notoSerif], sans: [F.inter, F.mukta], mono: [F.jetbrains, F.mukta], caption: [F.inter, F.mukta] },
    c: {
      bg: "#1d1813", bg2: "#14110d", bg3: "#0b0907", ink: "#14110d", ink2: "#1d1813",
      text: "#f4ecdc", muted: "#bfb197", dim: "#85785f", faint: "#3b342a",
      amber: "#e0b25a", amber2: "#c9793a", amberSoft: "rgba(224,178,90,0.13)", mint: "#9cc5a1", lilac: "#c3a6e0", coral: "#e08a6e", sky: "#9fc3dd",
      panel: "rgba(244,236,220,0.05)", panelBorder: "rgba(244,236,220,0.13)", codeBg: "#110e0b", win: "#17130f", winSide: "#13100c",
      amberRgb: "224,178,90", mintRgb: "156,197,161", coralRgb: "224,138,110", lineRgb: "244,236,220",
    },
  },
  pop: {
    name: "Bold Pop",
    accentItalic: false,
    fonts: { display: [F.montserrat, F.mukta], accent: [F.montserratI, F.mukta], sans: [F.montserrat, F.mukta], mono: [F.jetbrains, F.mukta], caption: [F.montserrat, F.mukta] },
    c: {
      bg: "#3a0ca3", bg2: "#240a6b", bg3: "#14053f", ink: "#14053f", ink2: "#240a6b",
      text: "#ffffff", muted: "#d4c8ff", dim: "#9d8ee0", faint: "#4b2aa8",
      amber: "#ffd60a", amber2: "#ff9f1c", amberSoft: "rgba(255,214,10,0.16)", mint: "#06d6a0", lilac: "#e0aaff", coral: "#ff4d6d", sky: "#4cc9f0",
      panel: "rgba(255,255,255,0.09)", panelBorder: "rgba(255,255,255,0.22)", codeBg: "#170746", win: "#1c0a52", winSide: "#170746",
      amberRgb: "255,214,10", mintRgb: "6,214,160", coralRgb: "255,77,109", lineRgb: "255,255,255",
    },
  },

  /* ───────────── extra looks (backgrounds in kit.tsx) ───────────── */
  chalk: {
    name: "Chalkboard", accentItalic: false, noSynth: true,
    fonts: { display: [F.kalam], accent: [F.caveat, F.kalam], sans: [F.kalam], mono: [F.plexMono, F.kalam], caption: [F.kalam] },
    c: pal({
      bg: "#2f4a3b", bg2: "#263f31", bg3: "#1b3025", ink: "#1b3025",
      text: "#f4f2e8", muted: "#cbd6c8", dim: "#93a898", faint: "#41604d",
      amber: "#f7e07a", amber2: "#f4b183", mint: "#9fe3b6", lilac: "#cbb9ff", coral: "#ffa192", sky: "#a3d5ff",
      panel: "rgba(255,255,255,0.05)", panelBorder: "rgba(244,242,232,0.24)", codeBg: "#1c3125", win: "#22392c", winSide: "#1e3428",
      lineRgb: "244,242,232",
    }),
  },
  whiteboard: {
    name: "Whiteboard Marker", accentItalic: false, noSynth: true,
    fonts: { display: [F.marker, F.kalam], accent: [F.caveat, F.kalam], sans: [F.nunito, F.mukta], mono: [F.plexMono, F.mukta], caption: [F.nunito, F.mukta] },
    c: pal({
      bg: "#fdfdfb", bg2: "#f6f7f5", bg3: "#eceeeb", ink: "#ffffff", soft: 0.10,
      text: "#16181d", muted: "#464b56", dim: "#7b818c", faint: "#dfe2e6",
      amber: "#1f5fd6", amber2: "#e03131", mint: "#12813f", lilac: "#6f42c1", coral: "#d6336c", sky: "#1971c2",
      panel: "rgba(255,255,255,0.92)", panelBorder: "rgba(22,24,29,0.16)", codeBg: "#fbfbf9", win: "#ffffff", winSide: "#f3f4f2",
      lineRgb: "40,44,56",
    }),
  },
  blueprint: {
    name: "Blueprint", accentItalic: false, noSynth: true,
    fonts: { display: [F.rajdhani], accent: [F.caveat, F.rajdhani], sans: [F.barlow, F.rajdhani], mono: [F.plexMono, F.rajdhani], caption: [F.barlow, F.rajdhani] },
    c: pal({
      bg: "#114283", bg2: "#0c3569", bg3: "#082853", ink: "#0a2a55",
      text: "#f3f8ff", muted: "#bcd0ef", dim: "#85a3d1", faint: "#285895",
      amber: "#ffd166", amber2: "#ff9f43", mint: "#7fe3c6", lilac: "#c9baff", coral: "#ff9a9a", sky: "#a8daff",
      panel: "rgba(255,255,255,0.07)", panelBorder: "rgba(220,235,255,0.34)", codeBg: "#0a2c59", win: "#0e376d", winSide: "#0c3062",
      lineRgb: "220,235,255",
    }),
  },
  newsroom: {
    name: "Newsroom", accentItalic: false, noSynth: true,
    fonts: { display: [F.oswald, F.khand], accent: [F.oswald, F.khand], sans: [F.plexSans, F.notoSans], mono: [F.plexMono, F.notoSans], caption: [F.plexSans, F.notoSans] },
    c: pal({
      bg: "#0d1c3d", bg2: "#081431", bg3: "#040b1e", ink: "#ffffff", soft: 0.16,
      text: "#ffffff", muted: "#b8c4de", dim: "#7b89aa", faint: "#22335c",
      amber: "#e3202e", amber2: "#ffb703", mint: "#1fb866", lilac: "#a5b4fc", coral: "#ff6b6b", sky: "#4fb3ff",
      panel: "rgba(255,255,255,0.06)", panelBorder: "rgba(255,255,255,0.16)", codeBg: "#07112a", win: "#0a1734", winSide: "#08132c",
      lineRgb: "200,215,255",
    }),
  },
  market: {
    name: "Market Terminal", accentItalic: false, noSynth: true,
    fonts: { display: [F.manrope, F.anek], accent: [F.manrope, F.anek], sans: [F.manrope, F.anek], mono: [F.plexMono, F.anek], caption: [F.manrope, F.anek] },
    c: pal({
      bg: "#0b1510", bg2: "#07100c", bg3: "#030806", ink: "#03130a",
      text: "#ecfff5", muted: "#a2c2b2", dim: "#628373", faint: "#1b3128",
      amber: "#22e584", amber2: "#b6f35c", mint: "#5eead4", lilac: "#a78bfa", coral: "#ff5c5c", sky: "#60a5fa",
      panel: "rgba(34,229,132,0.05)", panelBorder: "rgba(120,255,190,0.17)", codeBg: "#06100b", win: "#0a1711", winSide: "#08130e",
      lineRgb: "140,255,200",
    }),
  },
  hacker: {
    name: "Cyber Terminal", accentItalic: false, noSynth: true,
    glow: "0 0 12px rgba(57,255,106,0.30)",
    fonts: { display: [F.chakra, F.rajdhani], accent: [F.chakra, F.rajdhani], sans: [F.chakra, F.rajdhani], mono: [F.shareMono, F.rajdhani], caption: [F.chakra, F.rajdhani] },
    c: pal({
      bg: "#03100a", bg2: "#020905", bg3: "#000301", ink: "#001a08",
      text: "#dcffe4", muted: "#86d69a", dim: "#468f5a", faint: "#0f2c18",
      amber: "#39ff6a", amber2: "#00e0ff", mint: "#00e0ff", lilac: "#b48cff", coral: "#ff4f5e", sky: "#00c8ff",
      panel: "rgba(57,255,106,0.045)", panelBorder: "rgba(57,255,106,0.26)", codeBg: "#010904", win: "#031108", winSide: "#020c06",
      lineRgb: "57,255,106",
    }),
  },
  retro: {
    name: "Retro Sunset", accentItalic: false, noSynth: true,
    glow: "0 0 16px rgba(255,61,127,0.30)",
    fonts: { display: [F.righteous, F.baloo], accent: [F.pacifico, F.baloo], sans: [F.outfit, F.baloo], mono: [F.plexMono, F.baloo], caption: [F.outfit, F.baloo] },
    c: pal({
      bg: "#2d0c4e", bg2: "#1b0736", bg3: "#0e021d", ink: "#1b0736",
      text: "#fff4fb", muted: "#e6bde8", dim: "#a983b8", faint: "#3f1866",
      amber: "#ffa03d", amber2: "#ff3d7f", mint: "#3df5e7", lilac: "#c792ff", coral: "#ff5c8a", sky: "#5ec8ff",
      panel: "rgba(27,7,54,0.55)", panelBorder: "rgba(255,180,230,0.26)", codeBg: "#14052a", win: "#1c0838", winSide: "#170630",
      lineRgb: "255,180,230",
    }),
  },
  comic: {
    name: "Comic Halftone", accentItalic: false, noSynth: true,
    fonts: { display: [F.bangers, F.baloo], accent: [F.bangers, F.baloo], sans: [F.comicNeue, F.baloo], mono: [F.plexMono, F.baloo], caption: [F.comicNeue, F.baloo] },
    c: pal({
      bg: "#fff6d8", bg2: "#ffefb8", bg3: "#ffe390", ink: "#ffffff", soft: 0.12,
      text: "#121212", muted: "#383838", dim: "#6a6a6a", faint: "#ead9a0",
      amber: "#e2303f", amber2: "#1d8fe1", mint: "#0e9450", lilac: "#7b2ff7", coral: "#ef5a1c", sky: "#1d7fd1",
      panel: "#ffffff", panelBorder: "rgba(18,18,18,0.85)", codeBg: "#ffffff", win: "#ffffff", winSide: "#fff8e3",
      lineRgb: "18,18,18",
    }),
  },
  swiss: {
    name: "Swiss Minimal", accentItalic: false, noSynth: true,
    fonts: { display: [F.archivoBlack, F.notoSans], accent: [F.archivoBlack, F.notoSans], sans: [F.inter, F.notoSans], mono: [F.jetbrains, F.notoSans], caption: [F.inter, F.notoSans] },
    c: pal({
      bg: "#f3f1ec", bg2: "#efece6", bg3: "#e7e3db", ink: "#ffffff", soft: 0.09,
      text: "#111111", muted: "#434343", dim: "#7a7a7a", faint: "#dbd7cf",
      amber: "#e4002b", amber2: "#111111", mint: "#00804f", lilac: "#5636c4", coral: "#c2410c", sky: "#0057b8",
      panel: "rgba(255,255,255,0.88)", panelBorder: "rgba(17,17,17,0.18)", codeBg: "#ffffff", win: "#ffffff", winSide: "#f3f1ec",
      lineRgb: "17,17,17",
    }),
  },
  luxe: {
    name: "Black & Gold", accentItalic: true, noSynth: true,
    fonts: { display: [F.cormorant, F.notoSerif], accent: [F.cormorantI, F.notoSerif], sans: [F.manrope, F.notoSans], mono: [F.plexMono, F.notoSans], caption: [F.manrope, F.notoSans] },
    c: pal({
      bg: "#100f0c", bg2: "#090907", bg3: "#030303", ink: "#0e0d0b", soft: 0.12,
      text: "#f7f0e1", muted: "#c4b9a1", dim: "#877c65", faint: "#2b271f",
      amber: "#d9b44a", amber2: "#f3d98a", mint: "#90cba9", lilac: "#cab5e6", coral: "#e49b80", sky: "#9fc5e0",
      panel: "rgba(217,180,74,0.04)", panelBorder: "rgba(217,180,74,0.30)", codeBg: "#0a0908", win: "#12110e", winSide: "#0e0d0a",
      lineRgb: "217,180,74",
    }),
  },
  earthy: {
    name: "Nature Calm", accentItalic: true, noSynth: true,
    fonts: { display: [F.dmSerif, F.notoSerif], accent: [F.loraI, F.notoSerif], sans: [F.nunito, F.mukta], mono: [F.plexMono, F.mukta], caption: [F.nunito, F.mukta] },
    c: pal({
      bg: "#eaf0e1", bg2: "#dfe8d4", bg3: "#d1ddc4", ink: "#fffaf0", soft: 0.11,
      text: "#1f2d1c", muted: "#4a5a43", dim: "#7a8871", faint: "#cfd9c1",
      amber: "#b5532a", amber2: "#d99a3e", mint: "#2f7a45", lilac: "#7a58a6", coral: "#c1402f", sky: "#2f78a1",
      panel: "rgba(255,253,245,0.78)", panelBorder: "rgba(55,80,45,0.18)", codeBg: "#fbf9f1", win: "#fffdf6", winSide: "#f1f0e4",
      lineRgb: "55,80,45",
    }),
  },
  mystery: {
    name: "Case File", accentItalic: false, noSynth: true,
    fonts: { display: [F.specialElite, F.notoSerif], accent: [F.specialElite, F.notoSerif], sans: [F.plexSans, F.notoSans], mono: [F.courier, F.notoSans], caption: [F.plexSans, F.notoSans] },
    c: pal({
      bg: "#121a1c", bg2: "#0b1113", bg3: "#040607", ink: "#ffffff", soft: 0.13,
      text: "#ebeeec", muted: "#a5aeab", dim: "#68736f", faint: "#232d2e",
      amber: "#d92f2f", amber2: "#e8c15a", mint: "#73c29d", lilac: "#9d90cc", coral: "#e07a5f", sky: "#82a9cb",
      panel: "rgba(235,238,236,0.045)", panelBorder: "rgba(235,238,236,0.15)", codeBg: "#080c0d", win: "#0e1416", winSide: "#0b1012",
      lineRgb: "235,238,236",
    }),
  },
  desi: {
    name: "Desi Festive", accentItalic: false, noSynth: true,
    fonts: { display: [F.yatra, F.poppins], accent: [F.rozha, F.poppins], sans: [F.poppins], mono: [F.plexMono, F.poppins], caption: [F.poppins] },
    c: pal({
      bg: "#5c1020", bg2: "#430a17", bg3: "#2a050d", ink: "#3a0612",
      text: "#fff6e8", muted: "#f2d0aa", dim: "#c39270", faint: "#6f2334",
      amber: "#ffb300", amber2: "#ff6f00", mint: "#7fd8a2", lilac: "#e6a8ff", coral: "#ff7f6e", sky: "#8fd3ff",
      panel: "rgba(255,179,0,0.06)", panelBorder: "rgba(255,198,92,0.30)", codeBg: "#35060f", win: "#4a0c1a", winSide: "#3e0915",
      lineRgb: "255,198,92",
    }),
  },
  epic: {
    name: "Epic Legend", accentItalic: true, noSynth: true,
    fonts: { display: [F.cinzel, F.amita], accent: [F.ebGaramondI, F.amita], sans: [F.lora, F.notoSerif], mono: [F.plexMono, F.notoSerif], caption: [F.lora, F.notoSerif] },
    c: pal({
      bg: "#1d1844", bg2: "#130f31", bg3: "#0a071a", ink: "#1b1640",
      text: "#fff8e8", muted: "#dccdb2", dim: "#9f917a", faint: "#2f2a5c",
      amber: "#ffc94a", amber2: "#ff8c42", mint: "#8fe2c2", lilac: "#c8abff", coral: "#ff8c7c", sky: "#8ecaff",
      panel: "rgba(255,201,74,0.05)", panelBorder: "rgba(255,214,140,0.25)", codeBg: "#110d2a", win: "#18133b", winSide: "#140f32",
      lineRgb: "255,214,140",
    }),
  },
  glass: {
    name: "Soft Glass", accentItalic: true, noSynth: true,
    fonts: { display: [F.sora, F.anek], accent: [F.dmSerifI, F.anek], sans: [F.manrope, F.anek], mono: [F.jetbrains, F.anek], caption: [F.sora, F.anek] },
    c: pal({
      bg: "#eef0ff", bg2: "#f5edff", bg3: "#ffeef3", ink: "#ffffff", soft: 0.10,
      text: "#151536", muted: "#4b4d70", dim: "#8487a8", faint: "#dddcf0",
      amber: "#5048e5", amber2: "#e0428c", mint: "#0d8a62", lilac: "#7c4ddb", coral: "#d9204f", sky: "#0278b8",
      panel: "rgba(255,255,255,0.62)", panelBorder: "rgba(90,90,170,0.18)", codeBg: "#fbfbff", win: "#ffffff", winSide: "#f6f5ff",
      lineRgb: "90,90,170",
    }),
  },
  space: {
    name: "Deep Space", accentItalic: false, noSynth: true,
    fonts: { display: [F.exo, F.rajdhani], accent: [F.orbitron, F.rajdhani], sans: [F.exo, F.rajdhani], mono: [F.plexMono, F.rajdhani], caption: [F.exo, F.rajdhani] },
    c: pal({
      bg: "#0c0b26", bg2: "#06051a", bg3: "#01010a", ink: "#04051a",
      text: "#eff1ff", muted: "#abaed8", dim: "#6d70a0", faint: "#202153",
      amber: "#5ee7ff", amber2: "#b26bff", mint: "#6ef0b0", lilac: "#b49cff", coral: "#ff7a90", sky: "#7cb8ff",
      panel: "rgba(140,150,255,0.06)", panelBorder: "rgba(170,180,255,0.19)", codeBg: "#070720", win: "#0c0c2b", winSide: "#090923",
      lineRgb: "170,180,255",
    }),
  },
  sports: {
    name: "Sports Arena", accentItalic: false, noSynth: true,
    fonts: { display: [F.anton, F.teko], accent: [F.teko], sans: [F.barlow, F.teko], mono: [F.plexMono, F.teko], caption: [F.barlow, F.teko] },
    c: pal({
      bg: "#131619", bg2: "#0c0e11", bg3: "#050607", ink: "#0c0e11",
      text: "#ffffff", muted: "#bac2cd", dim: "#7c8695", faint: "#272d36",
      amber: "#c6ff00", amber2: "#ff6a00", mint: "#00e5a0", lilac: "#a08dff", coral: "#ff3d3d", sky: "#3db8ff",
      panel: "rgba(255,255,255,0.05)", panelBorder: "rgba(255,255,255,0.15)", codeBg: "#0a0c0f", win: "#13171c", winSide: "#0f1216",
      lineRgb: "255,255,255",
    }),
  },
  kids: {
    name: "Crayon Kids", accentItalic: false, noSynth: true,
    fonts: { display: [F.fredoka, F.baloo], accent: [F.fredoka, F.baloo], sans: [F.fredoka, F.baloo], mono: [F.plexMono, F.baloo], caption: [F.fredoka, F.baloo] },
    c: pal({
      bg: "#fffaf0", bg2: "#fff3d6", bg3: "#ffe9bd", ink: "#ffffff", soft: 0.12,
      text: "#2a2150", muted: "#594f80", dim: "#8b83ab", faint: "#f0e1c2",
      amber: "#f2542d", amber2: "#ffbe0b", mint: "#1f9a55", lilac: "#8a4fd8", coral: "#e23d4f", sky: "#1f86d6",
      panel: "rgba(255,255,255,0.88)", panelBorder: "rgba(42,33,80,0.16)", codeBg: "#ffffff", win: "#ffffff", winSide: "#fff6e0",
      lineRgb: "42,33,80",
    }),
  },
  lab: {
    name: "Science Lab", accentItalic: false, noSynth: true,
    fonts: same([F.lexend, F.anek]),
    c: pal({
      bg: "#f3f8fc", bg2: "#e8f1f8", bg3: "#dbe8f2", ink: "#ffffff", soft: 0.10,
      text: "#0f2233", muted: "#3e5468", dim: "#7790a5", faint: "#d4e2ee",
      amber: "#0a8586", amber2: "#2563eb", mint: "#15803d", lilac: "#7c3aed", coral: "#dc2626", sky: "#0369a1",
      panel: "rgba(255,255,255,0.84)", panelBorder: "rgba(15,34,51,0.14)", codeBg: "#ffffff", win: "#ffffff", winSide: "#eef5fa",
      lineRgb: "15,60,90",
    }),
  },
  cartoon: {
    name: "Cartoon Sky", accentItalic: false, noSynth: true,
    fonts: { display: [F.baloo], accent: [F.baloo], sans: [F.nunito, F.baloo], mono: [F.plexMono, F.baloo], caption: [F.baloo] },
    c: pal({
      bg: "#8fd0ff", bg2: "#bde5ff", bg3: "#e6f6ff", ink: "#ffffff", soft: 0.14,
      text: "#1b2848", muted: "#384a70", dim: "#5d6f96", faint: "#cbe4f5",
      amber: "#f26a10", amber2: "#ffcf33", mint: "#1c9550", lilac: "#7b4fe0", coral: "#e8394a", sky: "#1e72d0",
      panel: "rgba(255,255,255,0.84)", panelBorder: "rgba(27,40,72,0.16)", codeBg: "#ffffff", win: "#ffffff", winSide: "#f1f8ff",
      lineRgb: "27,40,72",
    }),
  },
};

/** Light looks (dark text on a light page). Components that draw their own light/dark details can check this. */
export const LIGHT_LOOKS = new Set<LookId>(["paper", "whiteboard", "comic", "swiss", "earthy", "glass", "kids", "lab", "cartoon"]);

/** Active palette. Mutated in place by applyLook() so every `C.x` read picks up the current look. */
export const C: Palette = { ...LOOKS.night.c };
export let LOOK: LookId = "night";

export const lookOf = (id?: string): LookId => (id && id in LOOKS ? (id as LookId) : "night");

const GENERIC: Record<Slot, string> = { display: "sans-serif", accent: "serif", sans: "sans-serif", mono: "monospace", caption: "sans-serif" };
const stack = (fs: Font[], slot: Slot) => [...fs.map((x) => `'${x.fam}'`), GENERIC[slot]].join(", ");

/** Fetch the fonts the look needs (each font only once per page). Safe to call on every frame. */
function loadLookFonts(lk: Look) {
  F.mukta.load(); // global Devanagari fallback (popFont + the defaults above)
  (Object.keys(lk.fonts) as Slot[]).forEach((s) => lk.fonts[s].forEach((x) => x.load()));
}

export function applyLook(id?: string) {
  LOOK = lookOf(id);
  Object.assign(C, LOOKS[LOOK].c);
  loadLookFonts(LOOKS[LOOK]);
  return LOOKS[LOOK];
}

/** CSS variables (fonts) + global text glow for the root element of a composition. */
export function lookVars(id?: string): Record<string, string> {
  const lk = LOOKS[lookOf(id)];
  loadLookFonts(lk);
  return {
    "--f-display": stack(lk.fonts.display, "display"), "--f-accent": stack(lk.fonts.accent, "accent"), "--f-sans": stack(lk.fonts.sans, "sans"),
    "--f-mono": stack(lk.fonts.mono, "mono"), "--f-caption": stack(lk.fonts.caption, "caption"),
    ...(lk.glow ? { textShadow: lk.glow } : {}),
    ...(lk.noSynth ? { fontSynthesis: "none" } : {}),
  };
}

export const accentStyle = () => (LOOKS[LOOK].accentItalic ? "italic" : "normal");

/** rgba() helpers that follow the active look. */
export const amberA = (a: number) => `rgba(${C.amberRgb},${a})`;

export const FPS = 30;
export const S = (sec: number) => Math.round(sec * FPS);
