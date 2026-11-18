import Image from "next/image";
import { TransitionLink } from "@/components/PageTransition";
import { StaggerItem } from "@/components/Stagger";
import type { Collection } from "@/content/types";

export function EntryList({ collection }: { collection: Collection }) {
  const { entries, basePath } = collection;
  const hasCovers = entries.some((entry) => entry.cover !== undefined);

  return (
    <ul className="w-full">
      {entries.map((entry) => (
        <StaggerItem
          as="li"
          key={entry.slug}
          className="border-t border-gray-4 first:border-t-0"
        >
          <TransitionLink
            href={`${basePath}/${entry.slug}`}
            className="-mx-3 flex items-center gap-3 rounded-lg px-3 py-2.5 text-gray-11 transition-colors duration-150 ease-out hover:bg-gray-3"
          >
            {entry.cover !== undefined ? (
              <Image
                src={entry.cover}
                alt=""
                sizes="40px"
                className="h-7 w-10 shrink-0 rounded-[5px] object-cover"
              />
            ) : (
              hasCovers && (
                <span className="h-7 w-10 shrink-0 rounded-[5px] border border-gray-4 bg-gray-2" />
              )
            )}
            <span>{entry.title}</span>
            {entry.date !== undefined && (
              <span className="ml-auto text-gray-9 tabular-nums">
                {entry.date}
              </span>
            )}
          </TransitionLink>
        </StaggerItem>
      ))}
    </ul>
  );
}
