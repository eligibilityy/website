import type { Entry, EntryFile } from "@/content/types";
import { createCollection } from "@/content/createCollection";

import * as dynamicIsland from "./dynamic-island/index.mdx";

export type { Frontmatter } from "@/content/types";
export type ShowcaseItem = Entry;

const files: Record<string, EntryFile> = {
  "dynamic-island": dynamicIsland,
};

export const collection = createCollection(files, {
  basePath: "/showcase",
  nextLabel: "Next piece",
});

export const showcase: ShowcaseItem[] = collection.entries;
export const getShowcaseItem = collection.getEntry;
