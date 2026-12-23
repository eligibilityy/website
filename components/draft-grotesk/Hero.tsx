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
import { ColorButton } from "./ColorScheme";
import { Guide, Outline } from "./Outline";
import { DownloadLink } from "./Download";
import { REPO, sections } from "./sections";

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

/** The value a share of the way through a range. */
const between = ({ min, max }: { min: number; max: number }, amount: number) =>
  min + (max - min) * amount;

const topLinkStyles = "underline decoration-1 underline-offset-[0.18em]";

export function Hero() {
  const [weight, setWeight] = useState(500);
  const [opticalSize, setOpticalSize] = useState(OPTICAL_SIZE.max);
  const amounts = mix(weight, opticalSize);

  function followPointer(event: PointerEvent<SVGSVGElement>) {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const across = share(event.clientX, box.left, box.right);
    const down = share(event.clientY, box.top, box.bottom);
    setWeight(Math.round(between(WEIGHT, across)));
    setOpticalSize(Math.round(between(OPTICAL_SIZE, down)));
  }

  return (
    <section
      id="top"
      className="relative mb-[clamp(96px,15vw,230px)] flex flex-col justify-between gap-6 overflow-hidden px-(--pad) pt-11 pb-[22px] min-[861px]:min-h-svh min-[861px]:pt-[52px]"
    >
      <h1 className="sr-only">Draft Grotesk</h1>
      <ColorButton className="absolute top-3.5 left-(--pad) text-[15px] font-medium" />
      <div className="absolute top-3.5 right-(--pad) flex gap-5 text-[15px] font-medium">
        <a href={REPO} className={topLinkStyles}>
          GitHub
        </a>
        <DownloadLink className={topLinkStyles}>Download</DownloadLink>
      </div>
      <svg
        aria-hidden
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="xMinYMid meet"
        onPointerMove={followPointer}
        className="w-full touch-pan-y overflow-visible [--point:clamp(3px,0.77vw,9px)] min-[861px]:max-h-[calc(100svh-140px)]"
      >
        {BASELINES.flatMap((y) =>
          [CAP_HEIGHT, xHeight(opticalSize), 0].map((height, i) => (
            <Guide key={`${y}-${i}`} y={y - height} dashed={i === 1} />
          )),
        )}
        <Outline {...drawWord("Draft", amounts, BASELINES[0])} />
        <path
          d={drawWord("Grotesk", amounts, BASELINES[1]).edge}
          className="fill-(--ink)"
        />
      </svg>
      <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-2.5">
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
        <nav
          aria-label="Sections"
          className="flex flex-wrap gap-x-5 gap-y-1 text-[15px] font-medium"
        >
          {sections
            .filter(({ main }) => main)
            .map(({ id, title }) => (
              <a key={id} href={`#${id}`} className="hover:underline">
                {title}
              </a>
            ))}
        </nav>
      </div>
    </section>
  );
}
