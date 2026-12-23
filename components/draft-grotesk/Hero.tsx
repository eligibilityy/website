"use client";

import { useState, type PointerEvent } from "react";
import { Dial, dialsStyles } from "./Dial";
import {
  CAP_HEIGHT,
  OPTICAL_SIZE,
  WEIGHT,
  drawWord,
  mix,
  wordWidth,
  xHeight,
} from "./font";
import { Guide, Outline } from "./Outline";

const BASELINES = [1500, 3230];
const HEIGHT = 3290;

/** Wide enough for the second word at every weight and size. */
const WIDTH =
  Math.max(
    ...[WEIGHT.min, WEIGHT.max].flatMap((weight) =>
      [OPTICAL_SIZE.min, OPTICAL_SIZE.max].map((opticalSize) =>
        wordWidth("Grotesk", mix(weight, opticalSize)),
      ),
    ),
  ) - 160;

/** Where a position falls between two edges, from 0 to 1. */
const share = (position: number, start: number, end: number) =>
  Math.max(0, Math.min(1, (position - start) / (end - start)));

export function Hero() {
  const [weight, setWeight] = useState(500);
  const [opticalSize, setOpticalSize] = useState(OPTICAL_SIZE.max);
  const amounts = mix(weight, opticalSize);

  function followPointer(event: PointerEvent<SVGSVGElement>) {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const across = share(event.clientX, box.left, box.right);
    const down = share(event.clientY, box.top, box.bottom);
    setWeight(Math.round(WEIGHT.min + 200 * across));
    setOpticalSize(Math.round(OPTICAL_SIZE.min + 18 * down));
  }

  return (
    <section
      id="top"
      className="mb-[clamp(96px,15vw,230px)] flex flex-col justify-between gap-6 overflow-hidden px-(--pad) pt-1 pb-[22px] min-[861px]:min-h-[calc(100svh-var(--bar))]"
    >
      <h1 className="sr-only">Draft Grotesk</h1>
      <svg
        aria-hidden
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="xMinYMid meet"
        onPointerMove={followPointer}
        className="w-full touch-pan-y overflow-visible [--point:clamp(3px,0.77vw,9px)] min-[861px]:max-h-[calc(100svh-150px)]"
      >
        {BASELINES.flatMap((y) =>
          [CAP_HEIGHT, xHeight(opticalSize), 0].map((height, i) => (
            <Guide key={`${y}-${i}`} y={y - height} />
          )),
        )}
        <Outline {...drawWord("Draft", amounts, BASELINES[0])} />
        <path
          d={drawWord("Grotesk", amounts, BASELINES[1]).edge}
          className="fill-(--ink)"
        />
      </svg>
      <div className={dialsStyles}>
        <Dial
          label="Weight"
          value={weight}
          {...WEIGHT}
          onValueChange={setWeight}
        />
        <Dial
          label="Optical size"
          value={opticalSize}
          {...OPTICAL_SIZE}
          onValueChange={setOpticalSize}
        />
      </div>
    </section>
  );
}
