import Image from "next/image";
import Link from "next/link";
import type { Collection } from "@/content/types";
import { ViewTransition } from "react";

export function EntryList({
  collection,
  staggerFrom = 0,
}: {
  collection: Collection;
  staggerFrom?: number;
}) {
  const { entries, basePath } = collection;
  const hasCovers = entries.some((entry) => entry.cover !== undefined);

  return (
    <ul>
      {entries.map((entry, i) => (
        <li
          key={entry.slug}
          className="stagger border-t border-gray-4 first:border-t-0"
          style={{ "--stagger": staggerFrom + i }}
        >
          <Link
            href={`${basePath}/${entry.slug}`}
            className="-mx-3 flex items-center gap-3 rounded-lg px-3 py-2.5 text-gray-12 transition-colors duration-150 ease-out hover:bg-gray-3"
          >
            {entry.cover !== undefined ? (
              <ViewTransition
                name={`cover-${entry.slug}`}
                share="morph"
                default="none"
              >
                <Image
                  src={entry.cover}
                  alt=""
                  sizes="40px"
                  className="h-7 w-10 shrink-0 rounded-[5px] object-cover"
                />
              </ViewTransition>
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
