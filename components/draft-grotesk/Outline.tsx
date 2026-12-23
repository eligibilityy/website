import type { Drawing } from "./font";

const line = "fill-none [vector-effect:non-scaling-stroke]";

/** A glyph outline with its points and curve handles. `--point` sets their size. */
export function Outline({ edge, arms, handles, points }: Drawing) {
  return (
    <>
      <path d={edge} className={`${line} stroke-(--ink) stroke-[1.5]`} />
      <path d={arms} className={`${line} stroke-(--mark) stroke-1`} />
      <path
        d={handles}
        strokeLinecap="round"
        className={`${line} stroke-(--mark) [stroke-width:calc(var(--point)*0.8)]`}
      />
      <path
        d={points}
        strokeLinecap="square"
        className={`${line} stroke-(--ink) [stroke-width:calc(var(--point)+1.25px)]`}
      />
      <path
        d={points}
        strokeLinecap="square"
        className={`${line} stroke-(--fill) [stroke-width:calc(var(--point)-1.25px)]`}
      />
    </>
  );
}

/** A guide line that runs past both edges of the drawing. */
export function Guide({
  x,
  y,
  dashed = false,
}: {
  x?: number;
  y?: number;
  dashed?: boolean;
}) {
  const ends =
    x === undefined
      ? { x1: -9000, x2: 20000, y1: y, y2: y }
      : { x1: x, x2: x, y1: -9000, y2: 20000 };
  return (
    <line
      {...ends}
      strokeDasharray={dashed ? "5 5" : undefined}
      className={`${line} stroke-(--mark) stroke-1 opacity-45`}
    />
  );
}
