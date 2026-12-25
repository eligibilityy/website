import { ArrowDownTrayIcon } from "@heroicons/react/16/solid";
import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ColorScheme } from "@/components/draft-grotesk/ColorScheme";
import {
  DownloadDialog,
  DownloadLink,
} from "@/components/draft-grotesk/Download";
import { Features } from "@/components/draft-grotesk/Features";
import { GlyphInspector } from "@/components/draft-grotesk/GlyphInspector";
import { Hero } from "@/components/draft-grotesk/Hero";
import { Island } from "@/components/draft-grotesk/Island";
import {
  SizeSamples,
  SpacingComparison,
} from "@/components/draft-grotesk/OpticalSize";
import { ReadingSample } from "@/components/draft-grotesk/ReadingSample";
import { Prose, Section } from "@/components/draft-grotesk/Section";
import { Ruled } from "@/components/draft-grotesk/Ruled";
import { Specimens } from "@/components/draft-grotesk/Specimens";
import { italicSize, size, version } from "@/components/draft-grotesk/font";
import { ItalicScope } from "@/components/draft-grotesk/ItalicScope";
import { passage } from "@/components/draft-grotesk/passage";
import { buttonStyles } from "@/components/draft-grotesk/styles";
import { TransitionLink } from "@/components/PageTransition";

const description =
  "Draft Grotesk is a free, open source sans serif for interfaces and headlines. It has seven weights, each with an italic.";

export const metadata: Metadata = {
  title: { absolute: "Draft Grotesk" },
  description,
  openGraph: { title: "Draft Grotesk", description },
};

const alphabet = [
  "ABCDEFGHIJKLM",
  "NOPQRSTUVWXYZ",
  "abcdefghijklm",
  "nopqrstuvwxyz",
  "0123456789",
];

const italicLines = ["abcdefghijklm", "nopqrstuvwxyz"];

const styles = [
  { name: "Light", weight: 300 },
  { name: "Regular", weight: 400 },
  { name: "Medium", weight: 500 },
  { name: "SemiBold", weight: 600 },
  { name: "Bold", weight: 700 },
  { name: "ExtraBold", weight: 800 },
  { name: "Black", weight: 900 },
];

const details = [
  { term: "Weights", text: "Any weight from 300 to 900, upright and italic" },
  { term: "Optical size", text: "14pt to 32pt" },
  {
    term: "File",
    text: `Two variable fonts, ${size} KB upright and ${italicSize} KB italic, or separate files for each style`,
  },
  {
    term: "Symbols",
    text: "Arrows, circled numbers, maths signs, currencies and pictograms",
  },
  {
    term: "Languages",
    text: "Albanian, Bashkir, Basque, Belarusian, Bulgarian, Catalan, Croatian, Czech, Danish, Dutch, English, Esperanto, Estonian, Faroese, Filipino, Finnish, French, German, Hungarian, Icelandic, Indonesian, Irish, Italian, Kazakh, Kyrgyz, Latvian, Lithuanian, Macedonian, Malay, Maltese, Mongolian, Northern Sami, Norwegian, Polish, Portuguese, Romanian, Russian, Serbian, Slovak, Slovenian, Spanish, Swahili, Swedish, Tajik, Tatar, Turkish, Ukrainian, Uzbek in Cyrillic, Vietnamese and Welsh",
  },
];

const fontFace = `@font-face {
  font-family: "Draft Grotesk";
  src: url("DraftGrotesk-Variable.woff2") format("woff2");
  font-weight: 300 900;
}

@font-face {
  font-family: "Draft Grotesk";
  src: url("DraftGrotesk-Italic-Variable.woff2") format("woff2");
  font-weight: 300 900;
  font-style: italic;
}`;

export default function DraftGroteskPage() {
  return (
    <div
      data-specimen
      className="overflow-x-clip bg-(--paper) text-[17px] leading-[1.45] text-(--ink) subpixel-antialiased"
    >
      <ColorScheme />
      <a
        href="#information"
        className="sr-only bg-(--ink) p-2.5 text-(--fill) focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10"
      >
        Skip to content
      </a>
      <Hero />

      <Section id="information" title="Information">
        <div>
          <Prose size="normal">
            <p>
              Draft Grotesk is a typeface for apps, websites and headlines. It
              comes in seven weights, Light to Black, each with an italic, and the
              variable fonts cover every weight in between.
            </p>
            <p>
              Draft Grotesk takes Inter as its foundation. Now, I try to redraw
              every character along with adjusting spacing, kerning, features,
              axes, and what have you to fit my own personal taste. Super huge
              respects to Rasmus Andersson. Draft Grotesk is free to use,
              including in commercial work.
            </p>
          </Prose>
          <DownloadLink
            className={`${buttonStyles} mt-[clamp(24px,2.4vw,40px)]`}
          >
            <ArrowDownTrayIcon className="size-4" />
            Download
          </DownloadLink>
          <p className="my-[clamp(48px,7vw,110px)] -ml-[0.04em] flex flex-wrap gap-x-[0.5em] text-[clamp(30px,4.4vw,72px)] leading-[1.12]">
            {styles.map(({ name, weight }) => (
              <span key={name} style={{ fontWeight: weight }}>
                {name}
                <sup className="top-[0.7em] ml-[5px] align-top text-[13px] leading-[1.12] font-normal text-(--soft)">
                  {weight}
                </sup>
              </span>
            ))}
          </p>
          <dl className="border-b border-(--line)">
            {details.map(({ term, text }) => (
              <div
                key={term}
                className="grid grid-cols-[104px_minmax(0,1fr)] gap-3 border-t border-(--line) py-[9px] min-[861px]:grid-cols-[160px_minmax(0,1fr)]"
              >
                <dt className="font-medium">{term}</dt>
                <dd className="max-w-[38em]">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      <section
        id="alphabet"
        aria-label="Letters and numbers"
        className="mb-[clamp(96px,15vw,230px)] px-(--pad)"
      >
        <p className="-ml-[0.05em] text-[10.6vw] leading-[1.04] whitespace-nowrap min-[861px]:text-[11.2vw]">
          {alphabet.map((line) => (
            <Ruled key={line} leading={1.04} hasLowercase={/[a-z]/.test(line)}>
              {line}
            </Ruled>
          ))}
        </p>
      </section>

      <ItalicScope>
        <Section id="italic" title="Italic" italic>
          <Prose>
            <p>
              The italic is more than the upright letters leaning over. It leans
              10 degrees, and letters like a, f and y have their own handwritten
              shapes.
            </p>
          </Prose>
          <p className="mt-[clamp(48px,6vw,96px)] -ml-[0.05em] text-[10.6vw] leading-[1.04] whitespace-nowrap italic min-[861px]:text-[11.2vw]">
            {italicLines.map((line) => (
              <Ruled key={line} leading={1.04}>
                {line}
              </Ruled>
            ))}
          </p>
        </Section>

        <Section id="features" title="Features">
          <Features />
        </Section>

        <Section id="specimens" title="Specimens">
          <p className="text-(--soft)">Click any sample to type your own.</p>
          <Specimens />
        </Section>

        <Section id="text" title="Text">
          <ReadingSample>
            {passage.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </ReadingSample>
          <p className="mt-2.5 text-(--soft)">
            From{" "}
            <InlineLink href="https://www.gutenberg.org/ebooks/57900">
              Lighthouses and Lightships
            </InlineLink>{" "}
            by W. H. Davenport Adams, 1870.
          </p>
        </Section>

        <Section id="optical" title="Optical size">
          <div>
            <Prose>
              <p>
                Between sizes 14 and 32, the letters move closer together and the
                strokes get slightly thinner. The browser does this for you.
              </p>
            </Prose>
            <SpacingComparison />
            <SizeSamples />
          </div>
        </Section>

        <Section id="glyphs" title="Glyphs">
          <GlyphInspector />
        </Section>
      </ItalicScope>

      <Section id="use" title="Use">
        <div>
          <Prose>
            <p>
              Install the files from the download, or add the web font to your
              site:
            </p>
          </Prose>
          <pre className="mt-7 overflow-x-auto text-sm leading-[1.55]">
            <code className="font-mono">{fontFace}</code>
          </pre>
        </div>
      </Section>

      <Section id="license" title="License">
        <Prose>
          <p>
            Draft Grotesk is licensed under the{" "}
            <InlineLink href="/draft-grotesk/OFL.txt">
              SIL Open Font License 1.1
            </InlineLink>
            .
          </p>
        </Prose>
      </Section>

      <footer className="px-(--pad) pb-[84px]">
        <DownloadLink
          className="mb-6 -ml-[0.04em] block text-[clamp(40px,17.6vw,420px)] leading-[1.1] font-medium whitespace-nowrap hover:text-(--mark)"
        >
          Download →
        </DownloadLink>
        <p>
          Designed by{" "}
          <TransitionLink href="/" className={linkStyles}>
            Elijah Panique
          </TransitionLink>{" "}
          (yiliya). Version {version}
        </p>
      </footer>
      <Island />
      <DownloadDialog />
      <ReactLenis
        root
        options={{
          anchors: true,
          allowNestedScroll: true,
          stopInertiaOnNavigate: true,
        }}
      />
    </div>
  );
}

const linkStyles = "underline decoration-1 underline-offset-[0.18em]";

function InlineLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className={linkStyles}>
      {children}
    </a>
  );
}
