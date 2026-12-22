"use client";

import { motion, useReducedMotion } from "motion/react";
import { iconMorph } from "./variants";

type Point = readonly [x: number, y: number];
type Corner = { from: Point; bend: Point; to: Point };

type Body = {
  topRight: Corner;
  bottomRight: Corner;
  bottomLeft: Corner;
  topLeft: Corner;
};

const bodyPath = (body: Body) => {
  const corners = [
    body.topRight,
    body.bottomRight,
    body.bottomLeft,
    body.topLeft,
  ].map(({ from, bend, to }) => `${from} Q ${bend} ${to}`);
  return `M ${corners.join(" L ")} Z`;
};
const barPath = (from: Point, to: Point) => `M ${from} L ${to}`;

const squeezedTo = (point: Point): Corner => ({
  from: point,
  bend: point,
  to: point,
});

const START: Point = [5, 12.5];
const ELBOW: Point = [10, 17.5];
const TIP: Point = [19, 7];

const BODY = {
  phone: bodyPath({
    topRight: { from: [14.5, 2], bend: [18, 2], to: [18, 5.5] },
    bottomRight: { from: [18, 18.5], bend: [18, 22], to: [14.5, 22] },
    bottomLeft: { from: [9.5, 22], bend: [6, 22], to: [6, 18.5] },
    topLeft: { from: [6, 5.5], bend: [6, 2], to: [9.5, 2] },
  }),
  check: bodyPath({
    topRight: squeezedTo(TIP),
    bottomRight: squeezedTo(ELBOW),
    bottomLeft: squeezedTo(ELBOW),
    topLeft: squeezedTo(TIP),
  }),
};

const BAR = {
  phone: barPath([11, 18], [13, 18]),
  check: barPath(START, ELBOW),
};

export function PhoneCheckIcon({
  checked,
  className,
}: {
  checked: boolean;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const shape = checked ? "check" : "phone";
  const timing = iconMorph[shape];
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <motion.path
        initial={false}
        animate={{ d: BODY[shape] }}
        transition={reduceMotion ? { duration: 0 } : timing.body}
      />
      <motion.path
        initial={false}
        animate={{ d: BAR[shape] }}
        transition={reduceMotion ? { duration: 0 } : timing.bar}
      />
    </svg>
  );
}
