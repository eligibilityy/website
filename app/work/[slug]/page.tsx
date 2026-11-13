import type { Metadata } from "next";
import { BackLink } from "@/components/entry/BackLink";
import { collection, getProject, projects } from "@/content/projects";
import { EntryDetails } from "@/components/entry/EntryDetails";
import { PageTransition } from "@/components/PageTransition";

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

export default async function ProjectPage({
  params,
}: PageProps<"/work/[slug]">) {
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
