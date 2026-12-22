import { ArrowUpRightIcon } from "@heroicons/react/16/solid";
import { TransitionLink } from "@/components/PageTransition";
import type { ReactNode } from "react";

type TextLinkProps = {
  href: string;
  className?: string;
  children: ReactNode;
};

export const textLinkStyles =
  "text-gray-12 underline decoration-gray-6 underline-offset-[3px] transition-colors duration-150 ease-out hover:decoration-gray-12";

export function TextLink({
  href,
  className = textLinkStyles,
  children,
}: TextLinkProps) {
  if (href.startsWith("/")) {
    return (
      <TransitionLink href={href} className={className}>
        {children}
      </TransitionLink>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
      {href.startsWith("http") && (
        <span className="whitespace-nowrap">
          {"\u2060"}
          <ArrowUpRightIcon className="ml-0.5 inline size-3.5 align-[-0.15em] text-gray-9" />
        </span>
      )}
    </a>
  );
}
