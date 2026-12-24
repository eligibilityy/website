import type { Metadata } from "next";
import "./globals.css";
import { LanyardKeepAlive } from "@/components/presence/LanyardKeepAlive";
import { PageTransitions } from "@/components/PageTransition";
import { discordID } from "@/util/constants";

import localFont from "next/font/local";
import { Noto_Sans_Tagalog } from "next/font/google";

const draftGrotesk = localFont({
  src: "./fonts/draft-grotesk/DraftGrotesk-Variable.woff2",
  weight: "300 900",
  variable: "--font-draft-grotesk",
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
        "U+0100-0130, U+0132-0137, U+0139-0148, U+014A-0151, U+0154-015F, U+0162-0177, U+0179-017C, U+01E6-01E7, U+0218-021B, U+02C7, U+02D8-02D9, U+02DB, U+02DD, U+1E80-1E85, U+1E9E, U+1EF2-1EF3, U+2070, U+2074-207E, U+2080-208E, U+20A9, U+20B9-20BA, U+20BF, U+2153-215E, U+2248, U+2260, U+2264-2265, U+2713, U+2715",
    },
  ],
});

const commitMono = localFont({
  src: [
    {
      path: "./fonts/commit-mono-yiliya/CommitMonoYiliya-400-Regular.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/commit-mono-yiliya/CommitMonoYiliya-400-Italic.otf",
      weight: "400",
      style: "italic",
    },
    {
      path: "./fonts/commit-mono-yiliya/CommitMonoYiliya-700-Regular.otf",
      weight: "700",
      style: "normal",
    },
    {
      path: "./fonts/commit-mono-yiliya/CommitMonoYiliya-700-Italic.otf",
      weight: "700",
      style: "italic",
    },
  ],
  variable: "--font-commit-mono",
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
      className={`${draftGrotesk.variable} ${draftGroteskExtended.variable} ${commitMono.variable} ${baybayin.variable} dark h-full antialiased`}
    >
      <body className="bg-background text-sm leading-relaxed text-gray-11 min-h-full flex flex-col">
        <LanyardKeepAlive discordID={discordID} />
        <main className="mx-auto flex w-full max-w-content flex-col gap-12 px-6 pt-16 pb-24 has-data-specimen:max-w-none has-data-specimen:p-0 md:px-0 md:pt-24">
          <PageTransitions>{children}</PageTransitions>
        </main>
      </body>
    </html>
  );
}
