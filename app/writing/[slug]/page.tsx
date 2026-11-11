import type { Metadata } from "next";
import { BackLink } from "@/components/entry/BackLink";
import { collection, getWriting, writing } from "@/content/writing";
import { Suspense } from "react";
import {
  EntryDetails,
  EntrySkeleton,
} from "@/components/entry/EntryDetails";

export function generateStaticParams() {
  return writing.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata(
  props: PageProps<"/writing/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const entry = getWriting(slug);
  return entry ? { title: entry.title, description: entry.summary } : {};
}

export default function WritingPage({ params }: PageProps<"/writing/[slug]">) {
  return (
    <article className="flex flex-col gap-8">
      <BackLink />
      <Suspense fallback={<EntrySkeleton />}>
        <EntryDetails params={params} collection={collection} />
      </Suspense>
    </article>
  );
}
