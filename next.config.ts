import createMDX from "@next/mdx";
import type { NextConfig } from "next";
import { xcodeDark } from "./lib/codeTheme";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    agentUpgrade: "security",
  },
  images: {
    qualities: [75, 90],
    remotePatterns: [
      { protocol: "https", hostname: "i.scdn.co", pathname: "/image/**" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const withMDX = createMDX({
  options: {
    remarkPlugins: [
      ["remark-frontmatter", ["yaml"]],
      "remark-mdx-frontmatter",
      "remark-gfm",
    ],
    remarkRehypeOptions: { footnoteLabel: "Sources" },
    rehypePlugins: [
      ["rehype-pretty-code", { theme: xcodeDark, keepBackground: false }],
    ],
  },
});

export default withMDX(nextConfig);
