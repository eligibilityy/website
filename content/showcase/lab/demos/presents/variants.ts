import type {
  HTMLMotionProps,
  TargetAndTransition,
  Transition,
} from "motion/react";
import { EASE_OUT } from "@/lib/motion";

export const glide = {
  type: "spring",
  visualDuration: 0.2,
  bounce: 0.1,
} satisfies Transition;

export const resize = { duration: 0.25, ease: EASE_OUT } satisfies Transition;

export const card = {
  initial: { opacity: 0, scale: 0.94 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.97, transition: { duration: 0.1 } },
  transition: { duration: 0.18, ease: EASE_OUT },
};

export const shake = {
  scale: 1.3,
  rotate: [0, -14, 12, -8, 5, 0],
  transition: {
    scale: { duration: 0.15, ease: EASE_OUT },
    rotate: { duration: 0.4, ease: "easeOut" },
  },
} satisfies TargetAndTransition;

export const PITCH = -24;
const REST_YAW = 28;

export const swaySpring = { stiffness: 160, damping: 14 };

export const present = {
  initial: { x: 0, rotateY: REST_YAW - 230, scale: 0.35 },
  animate: { rotateY: REST_YAW, scale: 1 },
  exit: { rotateY: REST_YAW + 90, scale: 0, transition: { duration: 0.14 } },
  transition: { type: "spring", visualDuration: 0.45, bounce: 0.22 },
} satisfies HTMLMotionProps<"div">;

export const lidSpring = {
  type: "spring",
  visualDuration: 0.4,
  bounce: 0.3,
  delay: 0.3,
} satisfies Transition;

const LEAN = { x: 36, y: -23.5, rotate: 46, rotateY: 10 };

export const lidLean = {
  initial: { x: 0, y: -32, rotate: 0, rotateY: 0 },
  animate: {
    x: [0, 22, LEAN.x, LEAN.x, LEAN.x],
    y: [-32, -60, LEAN.y, LEAN.y - 2, LEAN.y],
    rotate: [0, 16, LEAN.rotate, LEAN.rotate + 4, LEAN.rotate],
    rotateY: [0, 6, LEAN.rotateY, LEAN.rotateY, LEAN.rotateY],
  },
  transition: {
    duration: 0.65,
    delay: lidSpring.delay,
    times: [0, 0.38, 0.72, 0.85, 1],
    ease: ["easeOut", "easeIn", "easeOut", "easeIn"],
  },
} satisfies HTMLMotionProps<"div">;

export const makeRoom = {
  duration: 0.4,
  delay: lidSpring.delay + 0.25,
  ease: EASE_OUT,
} satisfies Transition;

export const lidShadow = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  transition: { duration: 0.2, delay: lidSpring.delay + 0.3 },
} satisfies HTMLMotionProps<"div">;

export const flapSpring = {
  type: "spring",
  visualDuration: 0.35,
  bounce: 0.4,
  delay: 0.28,
} satisfies Transition;

export const countRise = {
  initial: { opacity: 0, y: 0, z: 0, scale: 0.5 },
  animate: { opacity: 1, y: -78, z: -40, scale: 1.1 },
  transition: {
    ...lidSpring,
    delay: 0.36,
    opacity: { duration: 0.1, delay: 0.36 },
    z: { duration: 0.2, delay: 0.6, ease: "easeOut" },
  },
} satisfies HTMLMotionProps<"div">;
