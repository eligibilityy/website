import { EntryList } from "@/components/entry/EntryList";
import { Aquarium } from "@/components/Aquarium";
import { StaggerItem, StaggerRoot } from "@/components/Stagger";
import { StatusLine } from "@/components/presence/StatusLine";
import { TextLink } from "@/components/TextLink";
import { collection as showcase } from "@/content/showcase";
import { collection as writing } from "@/content/writing";
import { work } from "@/content/work";
import type { Collection, EntryLink } from "@/content/types";
import { discordID } from "@/util/constants";
import { LastUpdated } from "@/components/LastUpdated";
import { LocalTime } from "@/components/LocalTime";

function toLinks({ entries, basePath }: Collection): EntryLink[] {
  return entries.map(({ title, slug }) => ({
    title,
    href: `${basePath}/${slug}`,
  }));
}

const sections: { id: string; title: string; links: EntryLink[] }[] = [
  { id: "work", title: "Work", links: work },
  { id: "showcase", title: "Showcase", links: toLinks(showcase) },
  { id: "writing", title: "Writing", links: toLinks(writing) },
];

const socials: EntryLink[] = [
  { title: "GitHub", href: "https://github.com/eligibilityy" },
  { title: "LinkedIn", href: "https://www.linkedin.com/in/yiliya" },
  { title: "Email", href: "mailto:yiliyaliya@gmail.com" },
];

export default function Home() {
  return (
    <div className="flex flex-col gap-12">
      <StaggerRoot>
        <StaggerItem as="header" className="flex flex-col gap-3">
          <div>
            <h1 className="font-medium text-gray-12">Elijah Panique</h1>
            <LocalTime />
          </div>
          <p className="text-pretty text-prose">
            I&apos;m a first-year CS student at De La Salle Lipa and the
            first-year representative for the Junior Philippine Computer Society
            chapter there. I build things I hope other people enjoy.
          </p>
          <ul className="flex flex-wrap gap-x-4 gap-y-1">
            {socials.map(({ title, href }) => (
              <li key={href}>
                <TextLink href={href}>{title}</TextLink>
              </li>
            ))}
          </ul>
        </StaggerItem>

        {sections.map(({ id, title, links }) => (
          <section
            key={id}
            aria-labelledby={id}
            className="flex flex-col gap-2"
          >
            <StaggerItem
              as="h2"
              id={id}
              className="flex items-center gap-3 font-medium text-xs text-gray-9"
            >
              {title}
              <span
                aria-hidden
                className="flex-1 border-t-[1px] border-gray-4"
              />
            </StaggerItem>
            <EntryList links={links} />
          </section>
        ))}

        <StaggerItem>
          <Aquarium />
        </StaggerItem>

        <StaggerItem as="footer">
          <LastUpdated />
        </StaggerItem>
      </StaggerRoot>
    </div>
  );
}
