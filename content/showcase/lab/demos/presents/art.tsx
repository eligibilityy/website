import type { ReactNode } from "react";
import type { Level } from "./data";

const TALL_BOX =
  "M9.5 3H2.5C1.67157 3 1 3.67157 1 4.5V10.5C1 11.3284 1.67157 12 2.5 12H9.5C10.3284 12 11 11.3284 11 10.5V4.5C11 3.67157 10.3284 3 9.5 3Z";
const TALL_LID =
  "M11 1H1C0.447715 1 0 1.44772 0 2V3C0 3.55228 0.447715 4 1 4H11C11.5523 4 12 3.55228 12 3V2C12 1.44772 11.5523 1 11 1Z";
const SHORT_BOX =
  "M9.5 6H2.5C1.67157 6 1 6.67157 1 7.5V10.5C1 11.3284 1.67157 12 2.5 12H9.5C10.3284 12 11 11.3284 11 10.5V7.5C11 6.67157 10.3284 6 9.5 6Z";
const SHORT_LID =
  "M11 4H1C0.447715 4 0 4.44772 0 5V6C0 6.55228 0.447715 7 1 7H11C11.5523 7 12 6.55228 12 6V5C12 4.44772 11.5523 4 11 4Z";

function Bow({ fill, knot }: { fill: string; knot: string }) {
  return (
    <>
      <path
        d="M6 4C5.6 1.6 3.6 -0.1 2.3 0.7C1 1.5 2.2 4 6 4Z"
        fill={fill}
      />
      <path
        d="M6 4C6.4 1.6 8.4 -0.1 9.7 0.7C11 1.5 9.8 4 6 4Z"
        fill={fill}
      />
      <rect x="5" y="2.5" width="2" height="2" rx="0.75" fill={knot} />
    </>
  );
}

export type PresentLevel = Exclude<Level, 0>;
type Colors = { box: string; lid: string; ribbon: string; knot: string };

export const palette: Record<PresentLevel, Colors> = {
  1: {
    box: "#86603d",
    lid: "#a87e54",
    ribbon: "#d3b48a",
    knot: "#b8966b",
  },
  2: {
    box: "#2f8653",
    lid: "#46b072",
    ribbon: "#f6ead7",
    knot: "#dccbb0",
  },
  3: {
    box: "#b92f37",
    lid: "#e5484d",
    ribbon: "#f6ead7",
    knot: "#dccbb0",
  },
  4: {
    box: "#e0a32e",
    lid: "#ffd166",
    ribbon: "#e5484d",
    knot: "#b92f37",
  },
};

type Art = { box: ReactNode; lid: ReactNode };

export const art: Record<PresentLevel, Art> = {
  1: {
    box: (
      <>
        <path d={TALL_BOX} fill={palette[1].box} />
        <rect x="5" y="3" width="2" height="3" fill={palette[1].ribbon} />
      </>
    ),
    lid: (
      <>
        <path d={TALL_LID} fill={palette[1].lid} />
        <rect x="5" y="1" width="2" height="3" fill={palette[1].ribbon} />
      </>
    ),
  },
  2: {
    box: (
      <>
        <path d={TALL_BOX} fill={palette[2].box} />
        <rect x="5" y="3" width="2" height="9" fill={palette[2].ribbon} />
      </>
    ),
    lid: (
      <>
        <path d={TALL_LID} fill={palette[2].lid} />
        <rect x="5" y="1" width="2" height="3" fill={palette[2].ribbon} />
      </>
    ),
  },
  3: {
    box: (
      <>
        <path d={SHORT_BOX} fill={palette[3].box} />
        <rect x="5" y="6" width="2" height="6" fill={palette[3].ribbon} />
      </>
    ),
    lid: (
      <>
        <path d={SHORT_LID} fill={palette[3].lid} />
        <rect x="5" y="4" width="2" height="3" fill={palette[3].ribbon} />
        <Bow fill={palette[3].ribbon} knot={palette[3].knot} />
      </>
    ),
  },
  4: {
    box: (
      <>
        <path d={SHORT_BOX} fill={palette[4].box} />
        <rect x="5" y="6" width="2" height="6" fill={palette[4].ribbon} />
        <circle cx="3" cy="9" r="0.5" fill="#fff3cf" />
        <circle cx="9" cy="9" r="0.5" fill="#fff3cf" />
      </>
    ),
    lid: (
      <>
        <path d={SHORT_LID} fill={palette[4].lid} />
        <rect x="5" y="4" width="2" height="3" fill={palette[4].ribbon} />
        <Bow fill={palette[4].ribbon} knot={palette[4].knot} />
      </>
    ),
  },
};

export const levels = [0, 1, 2, 3, 4] as const satisfies readonly Level[];

export function CellArt({ level }: { level: Level }) {
  if (level === 0)
    return <rect width="12" height="12" rx="2.5" fill="var(--gray-3)" />;
  return (
    <>
      {art[level].box}
      {art[level].lid}
    </>
  );
}
