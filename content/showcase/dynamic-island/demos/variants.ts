import type { Transition, Variants } from "motion/react";

export const openSpring = {
  type: "spring",
  visualDuration: 0.25,
  bounce: 0.3,
} satisfies Transition;

export const closeSpring = {
  type: "spring",
  visualDuration: 0.32,
  bounce: 0.15,
  delay: 0.04,
} satisfies Transition;

export const pressSpring = {
  type: "spring",
  visualDuration: 0.2,
  bounce: 0.45,
} satisfies Transition;

export const content = {
  animate: { transition: { delayChildren: 0.05 } },
} satisfies Variants;

export const row = {
  initial: { opacity: 0, scale: 0.96, y: -4, filter: "blur(4px)" },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { type: "spring", visualDuration: 0.3, bounce: 0.25 },
  },
  exit: { opacity: 0, filter: "blur(4px)", transition: { duration: 0.1 } },
} satisfies Variants;

const PANEL_DELAY = 0.24;

export const panel = {
  initial: { y: -12, scale: 0.96 },
  animate: {
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      visualDuration: 0.25,
      bounce: 0.32,
      delay: PANEL_DELAY,
    },
  },
  exit: { y: -8, scale: 0.97, transition: { duration: 0.14 } },
} satisfies Variants;

export const panelFadeIn = {
  duration: 0.2,
  delay: PANEL_DELAY,
} satisfies Transition;

export const panelFadeOut = {
  opacity: 0,
  transition: { duration: 0.14 },
};
