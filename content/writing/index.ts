import type { MDXContent } from "mdx/types";
import type { Collection, Entry, EntryFile } from "@/content/types";

import * as graphsAndTrees from "./graphs-and-trees/index.mdx";

export type { Frontmatter } from "@/content/types";
export type Writing = Entry;

const files: Record<string, EntryFile> = {
  "graphs-and-trees": graphsAndTrees,
};

export const writing: Writing[] = Object.entries(files).map(
  ([slug, file]) => {
    if (!file.frontmatter?.title || !file.frontmatter.summary) {
      throw new Error(`${slug}/index.mdx needs a title and summary`);
    }
    return { ...file.frontmatter, slug, cover: file.cover };
  },
);

export function getWriting(slug: string) {
  return writing.find((entry) => entry.slug === slug);
}

export function getNextWriting(slug: string) {
  if (writing.length < 2) return undefined;
  const index = writing.findIndex((entry) => entry.slug === slug);
  return writing[(index + 1) % writing.length];
}

export const writingContent: Record<string, MDXContent | undefined> =
  Object.fromEntries(
    Object.entries(files).map(([slug, file]) => [slug, file.default]),
  );

export const collection: Collection = {
  entries: writing,
  content: writingContent,
  basePath: "/writing",
  nextLabel: "Next write-up",
  getEntry: getWriting,
  getNextEntry: getNextWriting,
};
