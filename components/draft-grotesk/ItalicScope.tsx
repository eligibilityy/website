"use client";

import { useRef, type ReactNode } from "react";
import { italicFont } from "./italic";
import { useNear } from "./useNear";

export function ItalicScope({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const near = useNear(ref);

  return (
    <div ref={ref} className={near ? italicFont.variable : undefined}>
      {children}
    </div>
  );
}
