import { EntryList } from "@/components/entry/EntryList";
import { Aquarium } from "@/components/Aquarium";
import { StaggerItem, StaggerRoot } from "@/components/Stagger";
import { StatusLine } from "@/components/presence/StatusLine";
import { TextLink } from "@/components/TextLink";
import { collection as work } from "@/content/projects";
import { collection as showcase } from "@/content/showcase";
import { collection as writing } from "@/content/writing";
import type { Collection } from "@/content/types";
import { discordID } from "@/util/constants";
import { LastUpdated } from "@/components/LastUpdated";
import { LocalTime } from "@/components/LocalTime";

import jukeboxCover from "@/content/projects/jukebox/cover.jpg";
import habiCover from "@/content/projects/habi/cover.jpg";

const sections: { id: string; title: string; collection: Collection }[] = [
  { id: "work", title: "Work", collection: work },
  { id: "showcase", title: "Showcase", collection: showcase },
  { id: "writing", title: "Writing", collection: writing },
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
          <p>
            I&apos;m a first-year CS student at De La Salle Lipa and the
            first-year representative for the Junior Philippine Computer Society
            chapter there. I build things I hope other people enjoy.
          </p>

          <p>
            As of now, I&apos;m mostly working on{" "}
            <TextLink
              href="/work/jukebox"
              preview={{
                image: jukeboxCover,
                title: "Jukebox",
                description: "A new tab extension for Spotify.",
              }}
            >
              Jukebox
            </TextLink>{" "}
            and{" "}
            <TextLink
              href="https://habi.yiliya.studio"
              preview={{
                image: habiCover,
                title: "Habi",
                description: "A consistent design system.",
              }}
            >
              Habi
            </TextLink>{" "}
            on top of studying. Glad to meet you : )
          </p>

          <p>
            You can find my code on{" "}
            <TextLink href="https://github.com/eligibilityy">GitHub</TextLink>,
            what I&apos;m up to on{" "}
            <TextLink href="https://www.linkedin.com/in/yiliya">
              LinkedIn
            </TextLink>
            , or reach out to me via{" "}
            <TextLink href="mailto:yiliyaliya@gmail.com">email</TextLink>.
          </p>
          <StatusLine discordID={discordID} />
        </StaggerItem>

        {sections.map(({ id, title, collection }) => (
          <section
            key={id}
            aria-labelledby={id}
            className="flex flex-col gap-2"
          >
            <StaggerItem as="h2" id={id} className="font-medium text-gray-12">
              {title}
            </StaggerItem>
            <EntryList collection={collection} />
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
