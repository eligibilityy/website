import type { Metadata } from "next";
import "./globals.css";
import { LanyardKeepAlive } from "@/components/presence/LanyardKeepAlive";
import { liyaSoft } from "@/components/liya-soft/typeface";
import { PageTransitions } from "@/components/PageTransition";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { themeScript } from "@/lib/theme";
import { discordID } from "@/util/constants";

import localFont from "next/font/local";
import { Noto_Sans_Tagalog } from "next/font/google";

const draftGrotesk = localFont({
  src: "./fonts/draft-grotesk/DraftGrotesk-Variable.woff2",
  weight: "300 900",
  variable: "--font-draft-grotesk",
  preload: false,
});

const draftGroteskExtended = localFont({
  src: "./fonts/draft-grotesk/DraftGrotesk-Extended.woff2",
  weight: "300 900",
  variable: "--font-draft-grotesk-extended",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0100-0130, U+0132-0137, U+0139-0148, U+014A-0151, U+0154-015F, U+0162-0177, U+0179-017C, U+01A0-01A1, U+01AF-01B0, U+01E6-01E7, U+0218-021B, U+02C7, U+02D8-02D9, U+02DB, U+02DD, U+0394, U+03A9, U+03C0, U+1E80-1E85, U+1E9E, U+1EA0-1EF9, U+2032-2033, U+2070, U+2074-207E, U+2080-208E, U+20A9, U+20AB, U+20B9-20BA, U+20BF, U+20DD, U+2103, U+2109, U+2116-2117, U+2120, U+2126, U+2153-215E, U+21A9-21AA, U+21B0-21B1, U+21B3-21B7, U+21BA-21BB, U+21C4-21C6, U+21D0-21D4, U+21E4-21E5, U+2202, U+2206, U+220F, U+2211, U+221A, U+221E, U+222B, U+2248, U+2260, U+2264-2265, U+22EE-22EF, U+2300, U+2302, U+2315, U+232B, U+238B, U+23CE-23CF, U+23ED-23EE, U+23F4-23FA, U+2423, U+2460-2469, U+24D8, U+24EA, U+24FF, U+25A0-25A1, U+25B2-25B3, U+25B6-25B7, U+25BC-25BD, U+25C0-25C1, U+25C6-25C7, U+25C9-25CB, U+25CF, U+25E6, U+2600-2601, U+2605-2606, U+260E, U+2610-2612, U+2630, U+263D-263E, U+2660-2661, U+2663, U+2665-2666, U+266A-266B, U+2691, U+2699, U+26A0-26A1, U+2709, U+270E, U+2713-2718, U+271A, U+2726, U+2731, U+2776-277F, U+2912-2913, U+2921-2922",
    },
  ],
});

const draftGroteskCyrillic = localFont({
  src: "./fonts/draft-grotesk/DraftGrotesk-Cyrillic.woff2",
  weight: "300 900",
  variable: "--font-draft-grotesk-cyrillic",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0400-045F, U+0490-0493, U+0496-049B, U+04A0-04A3, U+04AA-04AB, U+04AE-04B3, U+04B6-04B7, U+04BA-04BB, U+04D8-04D9, U+04E2-04E3, U+04E8-04E9, U+04EE-04EF",
    },
  ],
});

const liyaGroteskCyrillic = localFont({
  src: "./fonts/liya-grotesk/LiyaGrotesk-Cyrillic.woff2",
  weight: "300 900",
  variable: "--font-liya-grotesk-cyrillic",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0400-045F, U+0490-0493, U+0496-049B, U+04A0-04A3, U+04AA-04AB, U+04AE-04B3, U+04B6-04B7, U+04BA-04BB, U+04D8-04D9, U+04E2-04E3, U+04E8-04E9, U+04EE-04EF",
    },
  ],
});

const liyaMono = localFont({
  src: [
    {
      path: "./fonts/liya-mono/LiyaMonoSoft-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/liya-mono/LiyaMonoSoft-Italic.woff2",
      weight: "400",
      style: "italic",
    },
    {
      path: "./fonts/liya-mono/LiyaMonoSoft-Bold.woff2",
      weight: "700",
      style: "normal",
    },
    {
      path: "./fonts/liya-mono/LiyaMonoSoft-BoldItalic.woff2",
      weight: "700",
      style: "italic",
    },
  ],
  variable: "--font-liya-mono",
});

const baybayin = Noto_Sans_Tagalog({
  weight: "400",
  subsets: ["tagalog"],
  variable: "--font-baybayin",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.yiliya.studio"),
  title: { default: "Elijah Panique", template: "%s · Elijah Panique" },
  description: "Aspiring Design Engineer/Full-stack Developer",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${liyaSoft} ${liyaGroteskCyrillic.variable} ${draftGrotesk.variable} ${draftGroteskExtended.variable} ${draftGroteskCyrillic.variable} ${liyaMono.variable} ${baybayin.variable} dark h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="bg-background text-sm leading-relaxed text-gray-11 min-h-full flex flex-col">
        <LanyardKeepAlive discordID={discordID} />
        <main className="relative mx-auto flex w-full max-w-content flex-col gap-12 px-6 pt-16 pb-24 has-data-specimen:max-w-none has-data-specimen:p-0 md:px-0 md:pt-24">
          <ThemeToggle />
          <PageTransitions>{children}</PageTransitions>
        </main>
      </body>
    </html>
  );
}
