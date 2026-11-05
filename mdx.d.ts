declare module "*.mdx" {
  import type { StaticImageData } from "next/image";
  import type { Frontmatter } from "@/content/projects";

  export const frontmatter: Frontmatter;
  export const cover: StaticImageData | undefined;
}
