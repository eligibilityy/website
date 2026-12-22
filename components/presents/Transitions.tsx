import { ViewTransition, type ReactNode } from "react";

export function GraphTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      name="presents-graph"
      share={{ morph: "presents-graph", default: "none" }}
      enter={{ morph: "presents-content", default: "none" }}
      exit={{ morph: "presents-content", default: "none" }}
      default="none"
    >
      {children}
    </ViewTransition>
  );
}

export function ContentTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      enter={{ morph: "presents-content", default: "none" }}
      exit={{ morph: "presents-content", default: "none" }}
      default="none"
    >
      {children}
    </ViewTransition>
  );
}
