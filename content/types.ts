import type { MDXContent } from "mdx/types";
import type { StaticImageData } from "next/image";

export type Frontmatter = {
  title: string;
  summary: string;
  date?: string;
  url?: string;
  repo?: string;
  tags?: string[];
};

export type Entry = Frontmatter & {
  slug: string;
  cover?: StaticImageData;
};

export type EntryLink = {
  title: string;
  description?: string;
  href: string;
};

export type EntryFile = {
  default: MDXContent;
  frontmatter: Frontmatter;
  cover?: StaticImageData;
};

export type Collection = {
  entries: Entry[];
  content: Record<string, MDXContent | undefined>;
  basePath: "/showcase" | "/writing";
  nextLabel: string;
  getEntry(slug: string): Entry | undefined;
  getNextEntry(slug: string): Entry | undefined;
};
