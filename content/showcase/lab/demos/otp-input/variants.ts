import type { HTMLMotionProps, Transition, Variants } from "motion/react";
import { EASE_OUT } from "@/lib/motion";

export const ringSpring = {
  type: "spring",
  visualDuration: 0.18,
  bounce: 0.15,
} satisfies Transition;

const SWEEP = 0.24;

export const ringSweep = {
  duration: SWEEP,
  ease: "easeInOut",
} satisfies Transition;

export const sweepDelay = (index: number, length: number) =>
  ((length - 1 - index) / length) * SWEEP;

export const row = {
  rest: { x: 0 },
  shake: {
    x: [0, -5, 4, -3, 2, 0],
    transition: { duration: 0.32, delay: SWEEP, ease: "easeOut" },
  },
} satisfies Variants;

const morphEase = { duration: 0.4, ease: EASE_OUT } satisfies Transition;

export const iconMorph = {
  check: {
    body: morphEase,
    bar: { ...morphEase, duration: 0.25, delay: 0.06 },
  },
  phone: {
    body: morphEase,
    bar: { ...morphEase, duration: 0.3 },
  },
} satisfies Record<string, Record<"body" | "bar", Transition>>;

export const swap = {
  initial: { opacity: 0, filter: "blur(4px)" },
  animate: {
    opacity: 1,
    filter: "blur(0px)",
    transition: { duration: 0.25, ease: EASE_OUT },
  },
  exit: { opacity: 0, filter: "blur(4px)", transition: { duration: 0.12 } },
} satisfies HTMLMotionProps<"div">;

export const slot = {
  initial: { height: 0 },
  animate: { height: "auto" },
  exit: { height: 0 },
  transition: { duration: 0.3, ease: EASE_OUT },
} satisfies HTMLMotionProps<"div">;
