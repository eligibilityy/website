import localFont from "next/font/local";

export const smallCapsFont = localFont({
  src: "../../app/fonts/draft-grotesk/DraftGrotesk-SmallCaps.woff2",
  weight: "300 900",
  variable: "--font-draft-grotesk-small-caps",
  preload: false,
  adjustFontFallback: false,
});
