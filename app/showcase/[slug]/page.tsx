import type { Metadata } from "next";
import { BackLink } from "@/components/entry/BackLink";
import { collection, getShowcaseItem, showcase } from "@/content/showcase";
import { EntryDetails } from "@/components/entry/EntryDetails";

export function generateStaticParams() {
  return showcase.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata(
  props: PageProps<"/showcase/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const item = getShowcaseItem(slug);
  return item ? { title: item.title, description: item.summary } : {};
}

export default async function ShowcasePage({
  params,
}: PageProps<"/showcase/[slug]">) {
  const { slug } = await params;
  return (
    <article className="flex flex-col gap-8">
      <BackLink />
      <EntryDetails slug={slug} collection={collection} />
    </article>
  );
}
