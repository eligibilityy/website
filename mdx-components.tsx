import type { MDXComponents } from "mdx/types";
import Image from "next/image";
import { TextLink } from "@/components/TextLink";

const components: MDXComponents = {
  h2: (props) => (
    <h2 {...props} className="mt-6 text-lg font-medium text-gray-12" />
  ),
  h3: (props) => <h3 {...props} className="mt-4 font-medium text-gray-12" />,
  p: (props) => <p {...props} className="tracking-normal text-prose in-[sub,figcaption]:text-inherit" />,
  code: (props) => (
    <code
      {...props}
      className="rounded-md bg-gray-3 px-1.5 py-0.5 font-mono text-[0.93em] text-gray-12"
    />
  ),
  pre: (props) => (
    <pre
      {...props}
      className="overflow-x-auto rounded-lg bg-(--code-background) px-4 py-3 font-mono text-[13px] leading-relaxed text-(--code-plain) [&>code]:rounded-none [&>code]:bg-transparent [&>code]:p-0 [&>code]:text-[1em]"
    />
  ),
  ul: (props) => (
    <ul {...props} className="list-disc space-y-1 pl-5 text-prose" />
  ),
  ol: (props) => (
    <ol {...props} className="list-decimal space-y-1 pl-5 text-prose" />
  ),
  a: ({ href = "", children, ...props }) =>
    href.startsWith("#") ? (
      <a
        {...props}
        href={href}
        className="text-gray-12 transition-colors duration-150 ease-out hover:text-gray-11"
      >
        {children}
      </a>
    ) : (
      <TextLink href={href}>{children}</TextLink>
    ),
  sup: (props) => (
    <sup {...props} className="ml-0.5 text-[0.7em] font-medium tabular-nums" />
  ),
  section: (props) => (
    <section
      {...props}
      className="mt-6 flex flex-col gap-2 border-t border-gray-4 pt-6 text-xs text-gray-9 [&_li]:scroll-mt-24 [&_li:target]:text-gray-12 [&_ol]:text-gray-9 [&_p]:text-inherit [&>h2]:mt-0 [&>h2]:text-gray-11"
    />
  ),
  Image,
  TextLink,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
