import { EntryList } from "@/components/entry/EntryList";
import { PageTransition } from "@/components/PageTransition";
import { PlayIntroOnce } from "@/components/PlayIntroOnce";
import { StatusLine } from "@/components/presence/StatusLine";
import { TextLink } from "@/components/TextLink";
import { collection as work } from "@/content/projects";
import { collection as writing } from "@/content/writing";
import { discordID } from "@/util/constants";

const links = [
  { label: "GitHub", href: "https://github.com/eligibilityy" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/yiliya" },
  { label: "Twitter", href: "https://twitter.com/yiliya_iya" },
];

export default function Home() {
  const workFrom = 2;
  const writingHeading = workFrom + work.entries.length;
  const writingFrom = writingHeading + 1;
  const navIndex = writingFrom + writing.entries.length;

  return (
    <PageTransition>
      <div className="flex flex-col gap-12">
        <PlayIntroOnce />
        <header
          className="stagger flex flex-col gap-3"
          style={{ "--stagger": 0 }}
        >
          <h1 className="font-medium text-gray-12">Elijah Panique</h1>
          <p>
            I&apos;m a first-year CS student at{" "}
            <TextLink href="https://www.dlsl.edu.ph/">
              De La Salle Lipa
            </TextLink>{" "}
            and the first-year representative for the Junior Philippine Computer
            Society chapter there. I build things I hope other people enjoy.
          </p>
          <StatusLine discordID={discordID} />
        </header>

        <section aria-labelledby="work" className="flex flex-col gap-2">
          <h2
            id="work"
            className="stagger font-medium text-gray-12"
            style={{ "--stagger": 1 }}
          >
            Work
          </h2>
          <EntryList collection={work} staggerFrom={workFrom} />
        </section>

        <section aria-labelledby="writing" className="flex flex-col gap-2">
          <h2
            id="writing"
            className="stagger font-medium text-gray-12"
            style={{ "--stagger": writingHeading }}
          >
            Writing
          </h2>
          <EntryList collection={writing} staggerFrom={writingFrom} />
        </section>

        <nav
          aria-label="Elsewhere"
          className="stagger flex gap-4"
          style={{ "--stagger": navIndex }}
        >
          {links.map((link) => (
            <TextLink key={link.href} href={link.href}>
              {link.label}
            </TextLink>
          ))}
        </nav>
      </div>
    </PageTransition>
  );
}
