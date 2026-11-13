import type { Metadata } from "next";
import { BackLink } from "@/components/entry/BackLink";
import { collection, getWriting, writing } from "@/content/writing";
import { EntryDetails } from "@/components/entry/EntryDetails";
import { PageTransition } from "@/components/PageTransition";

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

export default async function WritingPage({
  params,
}: PageProps<"/writing/[slug]">) {
  const { slug } = await params;

  return (
    <PageTransition key={slug}>
      <article className="flex flex-col gap-8">
        <BackLink />
        <EntryDetails slug={slug} collection={collection} />
      </article>
    </PageTransition>
  );
}
