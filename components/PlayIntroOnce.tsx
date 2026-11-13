"use client";

import { useEffect } from "react";

export function PlayIntroOnce() {
  useEffect(() => {
    const intro = document
      .getAnimations()
      .filter(
        (a) => a instanceof CSSAnimation && a.animationName === "stagger-in",
      );

    Promise.all(intro.map((a) => a.finished))
      .then(() => {
        document.documentElement.dataset.introPlayed = "";
      })
      .catch(() => {});
  }, []);

  return null;
}
