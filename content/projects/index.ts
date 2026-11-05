import type { MDXContent } from "mdx/types";
import type { StaticImageData } from "next/image";

import * as baypy from "./baypy.mdx";
import * as crouie from "./crouie.mdx";
import * as jukebox from "./jukebox.mdx";
import * as wingspan from "./wingspan.mdx";

export type Frontmatter = {
  title: string;
  summary: string;
  year: number;
  url?: string;
  repo?: string;
};

type ProjectFile = {
  default: MDXContent;
  frontmatter: Frontmatter;
  cover?: StaticImageData;
};

const files: Record<string, ProjectFile> = {
  baypy,
  wingspan,
  crouie,
  jukebox,
};

export type Project = Frontmatter & { slug: string; cover?: StaticImageData };

export const projects: Project[] = Object.entries(files).map(([slug, file]) => {
  // TypeScript can't read .mdx files, so check what the types only promise.
  if (!file.frontmatter?.title || !file.frontmatter.summary) {
    throw new Error(`${slug}.mdx needs a title and summary`);
  }
  return { ...file.frontmatter, slug, cover: file.cover };
});

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}

export function getNextProject(slug: string) {
  const index = projects.findIndex((project) => project.slug === slug);
  return projects[(index + 1) % projects.length];
}

export const projectContent: Record<string, MDXContent | undefined> =
  Object.fromEntries(
    Object.entries(files).map(([slug, file]) => [slug, file.default]),
  );
