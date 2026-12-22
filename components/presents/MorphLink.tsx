"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useMorph } from "@/components/PageTransition";
import { textLinkStyles } from "@/components/TextLink";

export function MorphLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  const morph = useMorph();
  return (
    <Link
      href={href}
      className={textLinkStyles}
      onNavigate={(event) => {
        event.preventDefault();
        morph(href);
      }}
    >
      {children}
    </Link>
  );
}
