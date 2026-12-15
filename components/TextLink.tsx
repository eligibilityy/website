"use client";

import { LinkPreview, type LinkPreviewContent } from "@/components/LinkPreview";
import { TransitionLink } from "@/components/PageTransition";
import type { ReactNode } from "react";

type TextLinkProps = {
  href: string;
  className?: string;
  preview?: LinkPreviewContent;
  children: ReactNode;
};

const styles =
  "text-gray-12 underline decoration-gray-6 underline-offset-[3px] transition-colors duration-150 ease-out hover:decoration-gray-12";

export function TextLink({
  href,
  className = styles,
  preview,
  children,
}: TextLinkProps) {
  const link = href.startsWith("/") ? (
    <TransitionLink href={href} className={className}>
      {children}
    </TransitionLink>
  ) : (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
    </a>
  );

  if (preview === undefined) return link;

  return <LinkPreview preview={preview}>{link}</LinkPreview>;
}
