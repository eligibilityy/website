import type { MDXContent } from "mdx/types";
import type { Collection, Entry, EntryFile } from "@/content/types";

import * as baypy from "./baypy/index.mdx";
import * as crouie from "./crouie/index.mdx";
import * as jukebox from "./jukebox/index.mdx";
import * as wingspan from "./wingspan/index.mdx";

export type { Frontmatter } from "@/content/types";
export type Project = Entry;

const files: Record<string, EntryFile> = {
  baypy,
  wingspan,
  crouie,
  jukebox,
};

export const projects: Project[] = Object.entries(files).map(([slug, file]) => {
  if (!file.frontmatter?.title || !file.frontmatter.summary) {
    throw new Error(`${slug}/index.mdx needs a title and summary`);
  }
  return { ...file.frontmatter, slug, cover: file.cover };
});

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}

export function getNextProject(slug: string) {
  if (projects.length < 2) return undefined;
  const index = projects.findIndex((project) => project.slug === slug);
  return projects[(index + 1) % projects.length];
}

export const projectContent: Record<string, MDXContent | undefined> =
  Object.fromEntries(
    Object.entries(files).map(([slug, file]) => [slug, file.default]),
  );

export const collection: Collection = {
  entries: projects,
  content: projectContent,
  basePath: "/work",
  nextLabel: "Next project",
  getEntry: getProject,
  getNextEntry: getNextProject,
};
