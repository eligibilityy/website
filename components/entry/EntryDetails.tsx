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
          className="h-auto w-full rounded-[18px] shadow-[0_1px_2px_rgb(0_0_0/0.06),0_8px_24px_rgb(0_0_0/0.08)]"
        />
      )}

      <header className="flex flex-col gap-1.5">
        <h1 className="text-[26px] leading-tight font-medium tracking-[-0.02em] text-gray-12">
          {entry.title}
        </h1>
        <p className="text-gray-11 tracking-normal">{entry.summary}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span className="text-gray-9">{entry.year}</span>
          {entry.url !== undefined && (
            <ExternalLink href={entry.url}>Visit site</ExternalLink>
          )}
          {entry.repo !== undefined && (
            <ExternalLink href={entry.repo}>View source</ExternalLink>
          )}
        </div>
        {entry.tags !== undefined && entry.tags.length > 0 && (
          <p className="text-sm text-gray-9">{entry.tags.join(" · ")}</p>
        )}
      </header>

      <div className="flex flex-col gap-4">
        <Content />
      </div>

      {next !== undefined && (
        <Link
          href={`${collection.basePath}/${next.slug}`}
          className="mt-4 flex items-center gap-3.5 rounded-[18px] border border-gray-4 bg-gray-2 p-3 transition-colors duration-150 ease-out hover:bg-gray-3"
        >
          {next.cover !== undefined && (
            <Image
              src={next.cover}
              alt=""
              placeholder="blur"
              sizes="72px"
              className="aspect-4/3 w-18 shrink-0 rounded-[10px] object-cover"
            />
          )}
          <span className="flex flex-col">
            <span className="text-xs text-gray-9">{collection.nextLabel}</span>
            <span className="font-medium text-gray-12">{next.title}</span>
          </span>
          <ChevronRightIcon className="ml-auto size-4 text-gray-9" />
        </Link>
      )}
    </div>
  );
}

export function EntrySkeleton() {
  return (
    <div className="flex flex-col gap-7" aria-hidden="true">
      <div className="aspect-4/3 w-full animate-pulse rounded-[18px] bg-gray-3 motion-reduce:animate-none" />
      <div className="h-6 w-40 animate-pulse rounded-md bg-gray-3 motion-reduce:animate-none" />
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
      className="inline-flex items-center gap-0.5 text-bubble-blue"
    >
      {children}
      <ArrowUpRightIcon className="size-3.5" />
    </a>
  );
}
