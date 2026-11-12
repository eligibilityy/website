import Image from "next/image";
import Link from "next/link";
import type { Collection } from "@/content/types";

export function EntryList({ collection }: { collection: Collection }) {
  const { entries, basePath } = collection;
  // Rows only reserve a thumbnail slot when the collection uses covers at all.
  const hasCovers = entries.some((entry) => entry.cover !== undefined);

  return (
    <ul>
      {entries.map((entry) => (
        <li
          key={entry.slug}
          className="border-t border-gray-4 first:border-t-0"
        >
          <Link
            href={`${basePath}/${entry.slug}`}
            className="-mx-3 flex items-center gap-3 rounded-lg px-3 py-2.5 text-gray-12 transition-colors duration-150 ease-out hover:bg-gray-3"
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
            <div className="flex flex-col max-w-md">
              <span>{entry.title}</span>
              <span className="text-gray-11 text-sm truncate">
                {entry.summary}
              </span>
            </div>
            {entry.year !== undefined && (
              <span className="ml-auto text-xs text-gray-9 tabular-nums">
                {entry.year}
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
