import createMDX from "@next/mdx";
import type { NextConfig } from "next";
import vercodeDark from "./lib/vercode-dark.json";
import { execSync } from "node:child_process";

function lastCommitDate() {
  try {
    return execSync("git log -1 --format=%cI").toString().trim();
  } catch {
    return new Date().toISOString();
  }
}

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
    agentUpgrade: "security",
  },
  env: {
    LAST_UPDATED: lastCommitDate(),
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
      [
        "rehype-pretty-code",
        {
          theme: { light: "github-light", dark: vercodeDark },
          keepBackground: false,
        },
      ],
    ],
  },
});

export default withMDX(nextConfig);
