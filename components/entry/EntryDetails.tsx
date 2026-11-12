import { notFound } from "next/navigation";
import type { Collection } from "@/content/types";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRightIcon, ChevronRightIcon } from "@heroicons/react/16/solid";
import type { ReactNode } from "react";

export async function EntryDetails({
  params,
  collection,
}: {
  params: Promise<{ slug: string }>;
  collection: Collection;
}) {
  const { slug } = await params;
  const entry = collection.getEntry(slug);
  const Content = collection.content[slug];
  if (entry === undefined || Content === undefined) notFound();

  const next = collection.getNextEntry(slug);

  return (
    <div className="flex flex-col gap-7">
      {entry.cover !== undefined && (
        <Image
          src={entry.cover}
          alt={`${entry.title} cover`}
          placeholder="blur"
          preload
          quality={90}
          sizes="(min-width: 768px) 640px, 100vw"
          className="h-auto w-full rounded-lg"
        />
      )}

      <header className="flex flex-col gap-1.5">
        <h1 className="font-medium text-gray-12">
          {entry.title}
        </h1>
        <p>{entry.summary}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="text-gray-9">{entry.year}</span>
          {entry.url !== undefined && (
            <ExternalLink href={entry.url}>Visit site</ExternalLink>
          )}
          {entry.repo !== undefined && (
            <ExternalLink href={entry.repo}>View source</ExternalLink>
          )}
        </div>
        {entry.tags !== undefined && entry.tags.length > 0 && (
          <p className="text-gray-9">{entry.tags.join(" · ")}</p>
        )}
      </header>

      <div className="flex flex-col gap-4">
        <Content />
      </div>

      {next !== undefined && (
        <div className="mt-4 border-t border-gray-4">
          <Link
            href={`${collection.basePath}/${next.slug}`}
            className="-mx-3 flex items-center gap-3 rounded-lg px-3 py-2.5 text-gray-12 transition-colors duration-150 ease-out hover:bg-gray-3"
          >
            {next.cover !== undefined && (
              <Image
                src={next.cover}
                alt=""
                sizes="40px"
                className="h-7 w-10 shrink-0 rounded-[5px] object-cover"
              />
            )}
            <span>{next.title}</span>
            <span className="ml-auto flex items-center gap-1 text-gray-9">
              {collection.nextLabel}
              <ChevronRightIcon className="size-4" />
            </span>
          </Link>
        </div>
      )}
    </div>
  );
}

export function EntrySkeleton() {
  return (
    <div className="flex flex-col gap-7" aria-hidden="true">
      <div className="aspect-4/3 w-full animate-pulse rounded-lg bg-gray-3 motion-reduce:animate-none" />
      <div className="h-4 w-40 animate-pulse rounded-md bg-gray-3 motion-reduce:animate-none" />
      <div className="h-4 w-64 animate-pulse rounded-md bg-gray-3 motion-reduce:animate-none" />
    </div>
  );
}

function ExternalLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-0.5 transition-colors duration-150 ease-out hover:text-gray-12"
    >
      {children}
      <ArrowUpRightIcon className="size-3.5" />
    </a>
  );
}
