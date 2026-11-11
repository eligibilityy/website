import type { Metadata } from "next";
import { BackLink } from "@/components/entry/BackLink";
import { collection, getProject, projects } from "@/content/projects";
import { Suspense } from "react";
import {
  EntryDetails,
  EntrySkeleton,
} from "@/components/entry/EntryDetails";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata(
  props: PageProps<"/work/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const project = getProject(slug);
  return project ? { title: project.title, description: project.summary } : {};
}

export default function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  return (
    <article className="flex flex-col gap-8">
      <BackLink />
      <Suspense fallback={<EntrySkeleton />}>
        <EntryDetails params={params} collection={collection} />
      </Suspense>
    </article>
  );
}
