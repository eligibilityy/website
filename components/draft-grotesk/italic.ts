import localFont from "next/font/local";

export const italicFont = localFont({
  src: "../../app/fonts/draft-grotesk/DraftGrotesk-Italic-Variable.woff2",
  weight: "300 900",
  style: "italic",
  variable: "--font-draft-grotesk-italic",
  preload: false,
  adjustFontFallback: false,
});
