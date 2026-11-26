import type { Metadata } from "next";
import "./globals.css";
import { LanyardKeepAlive } from "@/components/presence/LanyardKeepAlive";
import { PageTransitions } from "@/components/PageTransition";
import { discordID } from "@/util/constants";

import localFont from "next/font/local";
import { Iosevka_Charon_Mono, Noto_Sans_Tagalog } from "next/font/google";

const intern = localFont({
  src: "./fonts/intern/Intern.woff2",
  variable: "--font-intern",
});

const abc = localFont({
  src: [
    {
      path: "./fonts/abc/ABCArealMono-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/abc/ABCArealMono-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/abc/ABCArealMono-Bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-abc",
});

const iosevka = Iosevka_Charon_Mono({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-iosevka",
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
      className={`${intern.variable} ${abc.variable} ${iosevka.variable} ${baybayin.variable} dark h-full antialiased`}
    >
      <body className="bg-background text-sm leading-relaxed text-gray-11 min-h-full flex flex-col">
        <LanyardKeepAlive discordID={discordID} />
        <main className="mx-auto flex w-full max-w-content flex-col gap-12 px-6 pt-16 pb-24 md:px-0 md:pt-24">
          <PageTransitions>{children}</PageTransitions>
        </main>
      </body>
    </html>
  );
}
