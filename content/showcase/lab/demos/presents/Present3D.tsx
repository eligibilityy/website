"use client";

import type { CSSProperties, ReactNode } from "react";
import { motion, useReducedMotion, type MotionValue } from "motion/react";
import { palette, type PresentLevel } from "./art";
import {
  countRise,
  flapSpring,
  lidLean,
  lidShadow,
  lidSpring,
  makeRoom,
  PITCH,
  present,
} from "./variants";

const BOX = { size: 42, height: 32 };
const LID = { size: 48, height: 11, overlap: 5 };
const RIBBON = 8;

const SOLID: CSSProperties = { transformStyle: "preserve-3d" };
const SIDES = [0, 90, 180, 270];

const darken = (color: string, amount: number) =>
  `color-mix(in oklab, ${color}, black ${amount}%)`;
const lighten = (color: string, amount: number) =>
  `color-mix(in oklab, ${color}, white ${amount}%)`;
const sideShade = (angle: number) => (angle % 180 === 0 ? 0 : 22);

function stripe(color: string, width = RIBBON, direction = "90deg") {
  const from = `calc(50% - ${width / 2}px)`;
  const to = `calc(50% + ${width / 2}px)`;
  return `linear-gradient(${direction}, transparent ${from}, ${color} ${from} ${to}, transparent ${to})`;
}

function Face({
  width,
  height,
  transform,
  background,
}: {
  width: number;
  height: number;
  transform: string;
  background: string;
}) {
  return (
    <div
      className="absolute backface-hidden"
      style={{
        width,
        height,
        left: -width / 2,
        top: -height / 2,
        transform,
        background,
      }}
    />
  );
}

function Box({ level }: { level: PresentLevel }) {
  const { box, ribbon } = palette[level];
  const { size, height } = BOX;

  return (
    <div
      className="absolute"
      style={{ ...SOLID, transform: `translateY(${-height / 2}px)` }}
    >
      {SIDES.map((angle) => {
        const shade = sideShade(angle);
        const band = stripe(darken(ribbon, shade));
        const decoration =
          level === 1
            ? angle % 180 === 0
              ? `${band} top / 100% 12px no-repeat, `
              : ""
            : `${band}, `;
        return (
          <Face
            key={angle}
            width={size}
            height={height}
            transform={`rotateY(${angle}deg) translateZ(${size / 2}px)`}
            background={`${decoration}${darken(box, shade)}`}
          />
        );
      })}
      {SIDES.map((angle) => (
        <Face
          key={angle}
          width={size}
          height={height}
          transform={`rotateY(${angle}deg) translateZ(${size / 2 - 0.5}px) rotateY(180deg)`}
          background={`linear-gradient(${darken(box, 35 + sideShade(angle) / 2)}, ${darken(box, 70)})`}
        />
      ))}
      <Face
        width={size}
        height={size}
        transform={`rotateX(90deg) translateZ(${-height / 2 + 0.5}px)`}
        background={darken(box, 75)}
      />
    </div>
  );
}

function BowPlane({ angle, level }: { angle: number; level: 3 | 4 }) {
  const { ribbon, knot } = palette[level];
  const shade = angle === 0 ? 0 : 18;

  return (
    <svg
      viewBox="0 0 12 5"
      className="absolute overflow-visible"
      style={{
        width: 40,
        left: -20,
        bottom: 0,
        transform: `rotateY(${angle}deg)`,
      }}
    >
      <path
        d="M6 5C5.4 1.8 3.2 -0.3 1.6 0.6C0 1.7 1.6 4.9 6 5Z"
        fill={darken(ribbon, shade)}
      />
      <path
        d="M6 5C6.6 1.8 8.8 -0.3 10.4 0.6C12 1.7 10.4 4.9 6 5Z"
        fill={darken(ribbon, shade)}
      />
      <path
        d="M5.2 4.6C4.3 2.9 3.1 1.6 2.4 1.9C1.7 2.4 2.9 4.1 5.2 4.6ZM6.8 4.6C7.7 2.9 8.9 1.6 9.6 1.9C10.3 2.4 9.1 4.1 6.8 4.6Z"
        fill={darken(knot, shade + 12)}
      />
      <rect
        x="5"
        y="3.2"
        width="2"
        height="1.8"
        rx="0.6"
        fill={darken(knot, shade)}
      />
    </svg>
  );
}

function Lid({ level }: { level: 2 | 3 | 4 }) {
  const { lid, ribbon } = palette[level];
  const { size, height, overlap } = LID;

  return (
    <motion.div
      className="absolute"
      style={SOLID}
      {...lidLean}
    >
      <div style={{ ...SOLID, transform: `translateY(${overlap}px)` }}>
        <div
          style={{ ...SOLID, transform: `translateY(${-height / 2}px)` }}
          className="absolute"
        >
          {SIDES.map((angle) => {
            const shade = sideShade(angle);
            return (
              <Face
                key={angle}
                width={size}
                height={height}
                transform={`rotateY(${angle}deg) translateZ(${size / 2}px)`}
                background={`${stripe(darken(ribbon, shade))}, ${darken(lid, shade)}`}
              />
            );
          })}
          <Face
            width={size}
            height={size}
            transform={`rotateX(90deg) translateZ(${height / 2}px)`}
            background={`${stripe(ribbon)}, ${stripe(ribbon, RIBBON, "0deg")}, ${lighten(lid, 14)}`}
          />
          <Face
            width={size}
            height={size}
            transform={`rotateX(-90deg) translateZ(${height / 2}px)`}
            background={darken(lid, 50)}
          />
        </div>
        {level !== 2 && (
          <div
            className="absolute"
            style={{ ...SOLID, transform: `translateY(${-height}px)` }}
          >
            <BowPlane angle={90} level={level} />
            <BowPlane angle={0} level={level} />
          </div>
        )}
      </div>
    </motion.div>
  );
}

function Flap({ side }: { side: -1 | 1 }) {
  const { lid, ribbon } = palette[1];
  const width = BOX.size / 2;
  const tapeEdge = side === -1 ? "right" : "left";

  return (
    <motion.div
      className="absolute"
      style={{ ...SOLID, x: (side * BOX.size) / 2, y: -BOX.height }}
      initial={{ rotate: 0 }}
      animate={{ rotate: side * 138 }}
      transition={{
        ...flapSpring,
        delay: flapSpring.delay + (side === 1 ? 0 : 0.06),
      }}
    >
      <div
        className="absolute"
        style={{
          width,
          height: BOX.size,
          left: side === -1 ? 0 : -width,
          top: -BOX.size / 2,
          transform: "rotateX(90deg)",
          background: `linear-gradient(${ribbon}, ${ribbon}) ${tapeEdge} / ${RIBBON / 2}px 100% no-repeat, ${lid}`,
        }}
      />
    </motion.div>
  );
}

function Shadow() {
  return (
    <div
      className="absolute"
      style={{
        width: 90,
        height: 90,
        left: -45,
        top: -45,
        transform: "rotateX(90deg) translateZ(-1px)",
        background:
          "radial-gradient(closest-side, rgb(0 0 0 / 0.55) 35%, transparent)",
      }}
    />
  );
}

export function Present3D({ level }: { level: PresentLevel }) {
  return (
    <motion.div
      className="absolute"
      style={SOLID}
      {...present}
      animate={{ ...present.animate, x: level === 1 ? 0 : -14 }}
      transition={{ ...present.transition, x: makeRoom }}
    >
      <Shadow />
      <Box level={level} />
      {level === 1 ? (
        <>
          <Flap side={-1} />
          <Flap side={1} />
        </>
      ) : (
        <>
          <motion.div
            className="absolute"
            style={{ ...SOLID, x: 34 }}
            {...lidShadow}
          >
            <Shadow />
          </motion.div>
          <Lid level={level} />
        </>
      )}
    </motion.div>
  );
}

export function Scene({
  sway,
  count,
  children,
  extras,
}: {
  sway: MotionValue<number>;
  count: ReactNode;
  children: ReactNode;
  extras?: ReactNode;
}) {
  return (
    <div className="absolute inset-0 perspective-[420px]">
      <div className="absolute bottom-5 left-1/2" style={SOLID}>
        <motion.div
          className="absolute"
          style={{ ...SOLID, rotateX: PITCH, rotateY: sway }}
        >
          {children}
        </motion.div>
        <motion.div
          {...countRise}
          className="absolute flex w-8 justify-center text-xl leading-none font-semibold text-gray-12 tabular-nums"
          style={{ left: -16, top: -10 }}
        >
          {count}
        </motion.div>
        {extras}
      </div>
    </div>
  );
}

const CONFETTI = [
  { x: -46, y: -78, z: 20, spin: 540, color: palette[3].lid },
  { x: -32, y: -96, z: -30, spin: -420, color: palette[4].lid },
  { x: -22, y: -84, z: 44, spin: 620, color: palette[2].lid },
  { x: -12, y: -104, z: 10, spin: -560, color: palette[3].ribbon },
  { x: 2, y: -92, z: -40, spin: 480, color: palette[3].lid },
  { x: 12, y: -106, z: 34, spin: -640, color: palette[2].lid },
  { x: 24, y: -88, z: -16, spin: 520, color: palette[3].ribbon },
  { x: 36, y: -98, z: 26, spin: -460, color: palette[4].lid },
  { x: 50, y: -76, z: -8, spin: 580, color: palette[3].lid },
];

export function Confetti() {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return null;

  return CONFETTI.map(({ x, y, z, spin, color }, i) => (
    <motion.span
      key={i}
      className="absolute h-1 w-1.5"
      style={{ background: color }}
      initial={{ x: 0, y: -16, z: 0, opacity: 0 }}
      animate={{
        x: [0, x * 0.8, x],
        y: [-16, y, y + 44],
        z: [0, z, z],
        rotateX: [0, spin * 0.6, spin],
        rotateY: [0, spin * 0.4, spin * 0.7],
        opacity: [1, 1, 0],
      }}
      transition={{
        duration: 1.1,
        delay: lidSpring.delay + 0.06,
        times: [0, 0.4, 1],
        ease: ["easeOut", "easeIn"],
      }}
    />
  ));
}
