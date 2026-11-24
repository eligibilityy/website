import type { Entry, EntryFile } from "@/content/types";
import { createCollection } from "@/content/createCollection";

import * as baypy from "./baypy/index.mdx";
import * as jukebox from "./jukebox/index.mdx";
import * as habi from "./habi/index.mdx";

export type { Frontmatter } from "@/content/types";
export type Project = Entry;

const files: Record<string, EntryFile> = {
  baypy,
  jukebox,
  habi,
};

export const collection = createCollection(files, {
  basePath: "/work",
  nextLabel: "Next project",
});

export const projects: Project[] = collection.entries;
export const getProject = collection.getEntry;
