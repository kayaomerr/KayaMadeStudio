import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Nunito (variable) is bundled locally in public/fonts so Turkish letters
// (ç ğ ı İ ö ş ü) always render, even offline.
const LATIN =
  "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
const LATIN_EXT =
  "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF";

export const FONT = "Nunito";

export const fontsLoaded = Promise.all([
  loadFont({
    family: FONT,
    url: staticFile("fonts/nunito-latin-wght-normal.woff2"),
    weight: "200 1000",
    unicodeRange: LATIN,
  }),
  loadFont({
    family: FONT,
    url: staticFile("fonts/nunito-latin-ext-wght-normal.woff2"),
    weight: "200 1000",
    unicodeRange: LATIN_EXT,
  }),
]);

// Etsy tanıtım görselleri için editoryal yazı tipleri (hepsi OFL lisanslı, public/fonts içinde).
export const SERIF = "Playfair Display";
export const SANS = "Inter";
export const HAND = "Caveat";

const face = (
  family: string,
  file: string,
  weight: string,
  style: "normal" | "italic" = "normal",
) =>
  [
    ["latin", LATIN],
    ["latin-ext", LATIN_EXT],
  ].map(([sub, range]) =>
    loadFont({
      family,
      url: staticFile(`fonts/${file}-${sub}-${weight}-${style}.woff2`),
      weight,
      style,
      unicodeRange: range,
    }),
  );

export const editorialFontsLoaded = Promise.all([
  ...face(SERIF, "playfair-display", "400"),
  ...face(SERIF, "playfair-display", "500"),
  ...face(SERIF, "playfair-display", "600"),
  ...face(SERIF, "playfair-display", "400", "italic"),
  ...face(SERIF, "playfair-display", "500", "italic"),
  ...face(SANS, "inter", "400"),
  ...face(SANS, "inter", "500"),
  ...face(SANS, "inter", "600"),
  ...face(SANS, "inter", "700"),
  ...face(HAND, "caveat", "500"),
]);

// Premium ("Old Money") bebek videoları için: Cormorant Garamond (ince serif) ve Pinyon Script
// (davetiye el yazısı). İkisi de OFL lisanslı, Google Fonts deposundan; lisanslar public/fonts/OFL-*.txt.
export const LUXE = "Cormorant Garamond";
export const SCRIPT = "Pinyon Script";
export const luxeFontsLoaded = Promise.all([
  loadFont({
    family: LUXE,
    url: staticFile("fonts/cormorant-garamond-wght-normal.ttf"),
    weight: "300 700",
    format: "truetype",
  }),
  loadFont({
    family: LUXE,
    url: staticFile("fonts/cormorant-garamond-wght-italic.ttf"),
    weight: "300 700",
    style: "italic",
    format: "truetype",
  }),
  loadFont({
    family: SCRIPT,
    url: staticFile("fonts/pinyon-script-400-normal.ttf"),
    weight: "400",
    format: "truetype",
  }),
]);
