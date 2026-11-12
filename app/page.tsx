import { Suspense } from "react";
import { EntryList } from "@/components/entry/EntryList";
import { PresenceLoader } from "@/components/presence/PresenceLoader";
import { StatusText } from "@/components/presence/StatusLine";
import { TextLink } from "@/components/TextLink";
import { collection as work } from "@/content/projects";
import { collection as writing } from "@/content/writing";
import { statusDot } from "@/lib/presence";
import { discordID } from "@/util/constants";

const links = [
  { label: "GitHub", href: "https://github.com/eligibilityy" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/yiliya" },
  { label: "Twitter", href: "https://twitter.com/yiliya_iya" },
];

export default function Home() {
  return (
    <div className="dark flex flex-col gap-12 text-sm leading-relaxed text-gray-11">
      <div aria-hidden="true" className="fixed inset-0 -z-10 bg-gray-1" />

      <header className="flex flex-col gap-3">
        <h1 className="font-medium text-gray-12">Elijah Panique</h1>
        <p>
          I&apos;m a first-year CS student at{" "}
          <TextLink href="https://www.dlsl.edu.ph/">De La Salle Lipa</TextLink>{" "}
          and the first-year representative for the Junior Philippine Computer
          Society chapter there. I build things I hope other people enjoy.
        </p>
        <Suspense
          fallback={<StatusText dot={statusDot.offline}>…</StatusText>}
        >
          <PresenceLoader discordID={discordID} />
        </Suspense>
      </header>

      <section aria-labelledby="work" className="flex flex-col gap-2">
        <h2 id="work" className="font-medium text-gray-12">
          Work
        </h2>
        <EntryList collection={work} />
      </section>

      <section aria-labelledby="writing" className="flex flex-col gap-2">
        <h2 id="writing" className="font-medium text-gray-12">
          Writing
        </h2>
        <EntryList collection={writing} />
      </section>

      <nav aria-label="Elsewhere" className="flex gap-4">
        {links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors duration-150 ease-out hover:text-gray-12"
          >
            {link.label}
          </a>
        ))}
      </nav>
    </div>
  );
}
