import { TransitionLink } from "@/components/PageTransition";
import { StaggerItem } from "@/components/Stagger";
import type { Collection } from "@/content/types";

export function EntryList({ collection }: { collection: Collection }) {
  const { entries, basePath } = collection;

  return (
    <ul className="w-full">
      {entries.map((entry) => (
        <StaggerItem as="li" key={entry.slug} className="border-gray-4">
          <TransitionLink
            href={`${basePath}/${entry.slug}`}
            className="-mx-3 flex items-center gap-3 rounded-lg px-3 py-2.5 text-gray-11 transition-colors duration-260 ease-out hover:bg-gray-3"
          >
            <div className="flex flex-col max-w-full">
              <span className="text-gray-12">{entry.title}</span>
              <span>{entry.summary}</span>
            </div>
          </TransitionLink>
        </StaggerItem>
      ))}
    </ul>
  );
}
