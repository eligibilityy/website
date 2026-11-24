import type { Entry, EntryFile } from "@/content/types";
import { createCollection } from "@/content/createCollection";

import * as graphsAndTrees from "./graphs-and-trees/index.mdx";
import * as aquarium from "./aquarium/index.mdx";

export type { Frontmatter } from "@/content/types";
export type Writing = Entry;

const files: Record<string, EntryFile> = {
  "graphs-and-trees": graphsAndTrees,
  aquarium: aquarium,
};

export const collection = createCollection(files, {
  basePath: "/writing",
  nextLabel: "Next write-up",
});

export const writing: Writing[] = collection.entries;
export const getWriting = collection.getEntry;
