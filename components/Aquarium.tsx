"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";

const ROWS = 16;
const DEFAULT_COLS = 64;
const FPS = 8;
const STARTING_FISH = 4;

const TONES = {
  surface: "light-dark(#2f62d0, #6699ff)",
  ripple: "light-dark(rgb(51 102 204 / 0.5), rgb(102 153 255 / 0.45))",
  sand: "light-dark(rgb(150 122 20 / 0.7), rgb(217 201 124 / 0.7))",
  rock: "var(--gray-9)",
  weed: "light-dark(#2b8a78, #78c2b3)",
  kelp: "var(--green-9)",
  coral: "light-dark(#d9432f, #ff8170)",
  castle: "var(--gray-10)",
  flag: "light-dark(#cf3a7c, #ff7ab2)",
  bubble: "light-dark(rgb(20 130 170 / 0.7), rgb(107 223 255 / 0.7))",
  eye: "var(--gray-12)",
  orange: "light-dark(#c76a10, #ffa14f)",
  pink: "light-dark(#cf3a7c, #ff7ab2)",
  lavender: "light-dark(#8b4fc7, #dabaff)",
  mint: "light-dark(#14907a, #acf2e4)",
  yellow: "light-dark(#8f7a12, #d9c97c)",
  blue: "light-dark(#2f62d0, #6699ff)",
};

type Tone = keyof typeof TONES;
type Cell = { ch: string; tone: Tone };
type Fish = {
  art: string[];
  tone: Tone;
  y: number;
  speed: number;
  start: number;
  dir: 1 | -1;
};

const SHAPES = {
  tiny: ["><>"],
  small: ["><(((o>"],
  round: ["  __ ", "\\/ o\\", "/\\__/"],
  long: ["   ______ ", "\\_/ ((( o\\", "/ \\______/"],
  tall: ["   /\\   ", "\\ /  \\  ", " >  (o>", "/ \\  /  ", "   \\/   "],
  whale: ["   _v___ ", "}\\/_____)"],
};

const FISH: Fish[] = [
  { art: SHAPES.round, tone: "orange", y: 4, speed: 0.35, start: 10, dir: 1 },
  { art: SHAPES.small, tone: "pink", y: 9, speed: 0.3, start: 60, dir: -1 },
  { art: SHAPES.tiny, tone: "mint", y: 2, speed: 0.55, start: 30, dir: 1 },
  { art: SHAPES.long, tone: "lavender", y: 6, speed: 0.2, start: 0, dir: -1 },
  { art: SHAPES.tall, tone: "yellow", y: 2, speed: 0.25, start: 80, dir: 1 },
  { art: SHAPES.tiny, tone: "blue", y: 11, speed: 0.6, start: 5, dir: -1 },
  { art: SHAPES.whale, tone: "blue", y: 1, speed: 0.275, start: 0, dir: 1 },
];

const CASTLE = [
  "     |>    ",
  "    /^\\    ",
  "   |[ ]|   ",
  " __|   |__ ",
  "|  [] []  |",
  "|    _    |",
  "|___| |___|",
];

const ROCKS = ["   .--.   ", " _(    )_ ", "(___..___)"];

const CORAL = [" \\ | / ", "\\ \\|/ /", " \\ | / ", "  \\|/  "];

const WEEDS: { at: number; height: number; tone: Tone }[] = [
  { at: 0.04, height: 7, tone: "weed" },
  { at: 0.06, height: 9, tone: "kelp" },
  { at: 0.09, height: 5, tone: "weed" },
  { at: 0.46, height: 6, tone: "kelp" },
  { at: 0.5, height: 4, tone: "weed" },
  { at: 0.93, height: 8, tone: "kelp" },
];

const BUBBLES = [
  { at: 0.07, speed: 0.3, start: 0 },
  { at: 0.07, speed: 0.25, start: 7 },
  { at: 0.75, speed: 0.35, start: 3 },
  { at: 0.47, speed: 0.3, start: 11 },
];

const SAND = "_.,_-_'_.__,_";

const MIRROR: Record<string, string> = {
  ">": "<",
  "<": ">",
  "(": ")",
  ")": "(",
  "/": "\\",
  "\\": "/",
};

const mod = (n: number, m: number) => ((n % m) + m) % m;

const widthOf = (art: string[]) => Math.max(...art.map((line) => line.length));

const mirror = (art: string[]) =>
  art.map((line) =>
    [...line.padEnd(widthOf(art))]
      .reverse()
      .map((ch) => MIRROR[ch] ?? ch)
      .join(""),
  );

function drawTank(frame: number, fishCount: number, cols: number) {
  const grid: Cell[][] = Array.from({ length: ROWS }, () =>
    Array.from({ length: cols }, (): Cell => ({ ch: " ", tone: "ripple" })),
  );

  const put = (x: number, y: number, ch: string, tone: Tone) => {
    if (ch === " " || x < 0 || x >= cols || y < 0 || y >= ROWS) return;
    grid[y][x] = { ch, tone };
  };

  const stamp = (
    art: string[],
    x: number,
    y: number,
    toneFor: (ch: string) => Tone,
  ) => {
    art.forEach((line, row) =>
      [...line].forEach((ch, i) => put(x + i, y + row, ch, toneFor(ch))),
    );
  };

  const col = (at: number) => Math.round(at * cols);
  const floor = ROWS - 2;
  const onFloor = (art: string[]) => floor - art.length + 1;

  for (let x = 0; x < cols; x++) {
    put(x, 0, mod(x + Math.floor(frame / 2), 6) < 2 ? "~" : "-", "surface");
    if (mod(x * 7 - Math.floor(frame / 3), 23) === 0) put(x, 1, "~", "ripple");
    put(x, ROWS - 1, SAND[mod(x * 7, SAND.length)], "sand");
  }

  for (const bubble of BUBBLES) {
    const span = floor - 1;
    const rise = mod(bubble.start + bubble.speed * frame, span);
    const ch = rise < span / 3 ? "." : rise < (span * 2) / 3 ? "o" : "O";
    put(
      col(bubble.at) + (Math.floor(rise / 2) % 2),
      floor - Math.floor(rise),
      ch,
      "bubble",
    );
  }

  const castleX = col(0.72);
  stamp(CASTLE, castleX, onFloor(CASTLE), (ch) =>
    ch === ">" ? "flag" : "castle",
  );
  if (Math.floor(frame / 4) % 2) put(castleX + 6, onFloor(CASTLE), "~", "flag");
  stamp(ROCKS, col(0.22), onFloor(ROCKS), () => "rock");
  stamp(CORAL, col(0.36), onFloor(CORAL), () => "coral");

  for (const weed of WEEDS) {
    for (let k = 0; k < weed.height; k++) {
      const sway = (k + Math.floor(frame / 3)) % 2;
      put(col(weed.at), floor - k, sway ? "(" : ")", weed.tone);
    }
  }

  for (const fish of FISH.slice(0, fishCount)) {
    const art = fish.dir === 1 ? fish.art : mirror(fish.art);
    const width = widthOf(art);
    const offset = Math.floor(
      mod(fish.start + fish.speed * frame, cols + width),
    );
    const x = fish.dir === 1 ? offset - width : cols - offset;
    stamp(art, x, fish.y, (ch) => (ch === "o" ? "eye" : fish.tone));
  }

  return grid;
}

function toRuns(row: Cell[]) {
  const runs: { text: string; tone: Tone }[] = [];
  for (const cell of row) {
    const last = runs.at(-1);
    if (last && (cell.ch === " " || cell.tone === last.tone)) {
      last.text += cell.ch;
    } else {
      runs.push({ text: cell.ch, tone: cell.tone });
    }
  }
  return runs;
}

function useColumns() {
  const ref = useRef<HTMLPreElement>(null);
  const probeRef = useRef<HTMLSpanElement>(null);
  const [cols, setCols] = useState(DEFAULT_COLS);

  useEffect(() => {
    const pre = ref.current;
    const probe = probeRef.current;
    if (!pre || !probe) return;

    const measure = () => {
      const charWidth = probe.getBoundingClientRect().width / 10;
      if (charWidth > 0) setCols(Math.floor(pre.clientWidth / charWidth));
    };

    const observer = new ResizeObserver(measure);
    observer.observe(pre);
    document.fonts.ready.then(measure);
    return () => observer.disconnect();
  }, []);

  return { ref, probeRef, cols };
}

export function Aquarium() {
  const { ref, probeRef, cols } = useColumns();
  const inView = useInView(ref);
  const reduceMotion = useReducedMotion();
  const [frame, setFrame] = useState(0);
  const [fishCount, setFishCount] = useState(STARTING_FISH);

  useEffect(() => {
    if (!inView || reduceMotion) return;
    const id = setInterval(() => setFrame((f) => f + 1), 1000 / FPS);
    return () => clearInterval(id);
  }, [inView, reduceMotion]);

  const full = fishCount === FISH.length;

  return (
    <figure className="flex flex-col gap-2">
      <pre
        ref={ref}
        aria-hidden="true"
        className="relative w-full overflow-hidden font-mono text-xs leading-tight select-none [font-variant-ligatures:none]"
      >
        <span ref={probeRef} className="invisible absolute">
          0000000000
        </span>
        {drawTank(frame, fishCount, cols).map((row, y) => (
          <span key={y} className="block">
            {toRuns(row).map((run, i) => (
              <span key={i} style={{ color: TONES[run.tone] }}>
                {run.text}
              </span>
            ))}
          </span>
        ))}
      </pre>
      <figcaption className="flex justify-between text-xs text-gray-9">
        <span>{fishCount} fish</span>
        <button
          type="button"
          onClick={() => setFishCount(full ? STARTING_FISH : fishCount + 1)}
          className="text-gray-11 transition-colors duration-150 ease-out hover:text-gray-12"
        >
          {full ? "Tank's full. Let some go?" : "Add a fish"}
        </button>
      </figcaption>
    </figure>
  );
}
