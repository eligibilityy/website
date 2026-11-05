import type { Metadata } from "next";
import "./globals.css";
import { LanyardKeepAlive } from "@/components/chat/LanyardKeepAlive";
import { discordID } from "@/util/constants";

import localFont from "next/font/local";
import { Iosevka_Charon_Mono, Noto_Sans_Tagalog } from "next/font/google";

const helvetica = localFont({
  src: [
    {
      path: "./fonts/helvetica/HelveticaNeue-Bold.woff2",
      weight: "700",
      style: "normal",
    },
    {
      path: "./fonts/helvetica/HelveticaNeue-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/helvetica/HelveticaNeue.woff2",
      weight: "400",
      style: "normal",
    },
  ],
  variable: "--font-helvetica",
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
      className={`${helvetica.variable} ${iosevka.variable} ${baybayin.variable} h-full antialiased`}
    >
      <body className="bg-background text-foreground text-body min-h-full flex flex-col">
        <LanyardKeepAlive discordID={discordID} />
        <main className="mx-auto flex w-full max-w-content flex-col gap-12 px-6 pt-16 pb-24 md:px-0 md:pt-24">
          {children}
        </main>
      </body>
    </html>
  );
}
