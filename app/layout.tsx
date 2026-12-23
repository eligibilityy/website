import type { Metadata } from "next";
import "./globals.css";
import { LanyardKeepAlive } from "@/components/presence/LanyardKeepAlive";
import { PageTransitions } from "@/components/PageTransition";
import { discordID } from "@/util/constants";

import localFont from "next/font/local";
import { Noto_Sans_Tagalog } from "next/font/google";

const draftGrotesk = localFont({
  src: "./fonts/draft-grotesk/DraftGrotesk-Variable.woff2",
  weight: "400 700",
  variable: "--font-draft-grotesk",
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
      className={`${draftGrotesk.variable} ${commitMono.variable} ${baybayin.variable} dark h-full antialiased`}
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
