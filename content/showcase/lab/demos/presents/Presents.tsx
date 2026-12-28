"use client";

import {
  memo,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { CellArt, levels } from "./art";
import {
  describeDay,
  sampleCalendar,
  type Calendar,
  type Day,
} from "./data";
import {
  CELL,
  HEIGHT,
  PAD,
  PITCH,
  TOP,
  cellX,
  cellY,
  graphWidth,
} from "./geometry";
import { CARD_WIDTH, PresentCard } from "./PresentCard";
import { shake } from "./variants";

const CARD_GAP = 6;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const KEY_STEPS: Partial<Record<string, number>> = {
  ArrowLeft: -7,
  ArrowRight: 7,
  ArrowUp: -1,
  ArrowDown: 1,
  Home: -Infinity,
  End: Infinity,
};

const Graph = memo(function Graph({
  calendar: { days, months },
  prefix,
}: {
  calendar: Calendar;
  prefix: string;
}) {
  return (
    <>
      {months.map(({ week, label }) => (
        <text
          key={week}
          x={PAD + week * PITCH}
          y={10}
          fontSize={10}
          fill="var(--gray-9)"
        >
          {label}
        </text>
      ))}
      {days.map(({ index, level }) => (
        <use
          key={index}
          href={`#${prefix}-${level}`}
          x={cellX(index)}
          y={cellY(index)}
          width={CELL}
          height={CELL}
        />
      ))}
    </>
  );
});

function ActiveCell({ day, prefix }: { day: Day; prefix: string }) {
  const x = cellX(day.index);
  const y = cellY(day.index);

  if (day.level === 0)
    return (
      <rect
        x={x}
        y={y}
        width={CELL}
        height={CELL}
        rx={2}
        fill="var(--gray-6)"
      />
    );

  return (
    <>
      <rect x={x} y={y} width={CELL} height={CELL} fill="var(--gray-1)" />
      <motion.g initial={{ scale: 1, rotate: 0 }} animate={shake}>
        <use
          href={`#${prefix}-${day.level}`}
          x={x}
          y={y}
          width={CELL}
          height={CELL}
        />
      </motion.g>
    </>
  );
}

export function Presents({
  calendar = sampleCalendar,
}: {
  calendar?: Calendar;
}) {
  const { days, total } = calendar;
  const width = graphWidth(days.length);
  const prefix = useId();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [view, setView] = useState({ left: 0, width });

  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    scroller.scrollLeft = scroller.scrollWidth;
    const update = () =>
      setView({ left: scroller.scrollLeft, width: scroller.clientWidth });
    const observer = new ResizeObserver(update);
    observer.observe(scroller);
    scroller.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      scroller.removeEventListener("scroll", update);
    };
  }, []);

  function dayAt(event: MouseEvent<SVGSVGElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const zoom = bounds.width / width;
    const x = (event.clientX - bounds.left) / zoom;
    const y = (event.clientY - bounds.top) / zoom;
    const week = Math.floor((x - PAD + 1) / PITCH);
    const weekday = Math.floor((y - TOP + 1) / PITCH);
    if (week < 0 || weekday < 0 || weekday > 6) return null;
    const index = week * 7 + weekday;
    return index < days.length ? index : null;
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && active !== null) {
      event.preventDefault();
      setActive(null);
      return;
    }
    const step = KEY_STEPS[event.key];
    if (step === undefined) return;
    event.preventDefault();

    const next = clamp((active ?? days.length - 1) + step, 0, days.length - 1);
    setActive(next);

    const scroller = scrollerRef.current;
    if (!scroller) return;
    const x = cellX(next);
    if (x < scroller.scrollLeft || x + PITCH > scroller.scrollLeft + view.width)
      scroller.scrollLeft = x - view.width / 2;
  }

  const day = active === null ? null : days[active];
  const reach = Math.min(CARD_WIDTH, view.width) / 2;

  return (
    <MotionConfig reducedMotion="user">
      <figure className="my-8">
        <p className="mb-3 text-gray-12">
          {total.toLocaleString("en-US")} contributions in the last year
        </p>

        <svg aria-hidden className="absolute size-0">
          {levels.map((level) => (
            <symbol key={level} id={`${prefix}-${level}`} viewBox="0 0 12 12">
              <CellArt level={level} />
            </symbol>
          ))}
        </svg>

        <div className="relative" style={{ maxWidth: width }}>
          <div
            ref={scrollerRef}
            role="slider"
            tabIndex={0}
            aria-label="Contributions by day"
            aria-valuemin={1}
            aria-valuemax={days.length}
            aria-valuenow={(active ?? days.length - 1) + 1}
            aria-valuetext={describeDay(day ?? days[days.length - 1])}
            onKeyDown={onKeyDown}
            onFocus={(event) => {
              if (event.currentTarget.matches(":focus-visible"))
                setActive((current) => current ?? days.length - 1);
            }}
            onBlur={() => setActive(null)}
            className="overflow-x-auto overflow-y-hidden rounded-sm outline-offset-4 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-gray-12 [&::-webkit-scrollbar]:hidden"
          >
            <svg
              aria-hidden
              width={width}
              height={HEIGHT}
              className="block max-w-none"
              onPointerMove={(event) => {
                if (event.pointerType === "mouse") setActive(dayAt(event));
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === "mouse") setActive(null);
              }}
              onClick={(event) => setActive(dayAt(event))}
            >
              <Graph calendar={calendar} prefix={prefix} />
              {day && <ActiveCell key={day.index} day={day} prefix={prefix} />}
            </svg>
          </div>

          <AnimatePresence>
            {day && (
              <PresentCard
                key="card"
                day={day}
                x={clamp(
                  cellX(day.index) + CELL / 2 - view.left,
                  reach,
                  view.width - reach,
                )}
                y={cellY(day.index) - CARD_GAP}
              />
            )}
          </AnimatePresence>
        </div>

        <figcaption
          className="mt-3 flex items-center justify-between text-xs"
          style={{ maxWidth: width }}
        >
          <span className="text-gray-12">Happy holidays!</span>
          <span className="flex items-center gap-[3px]">
            <span className="mr-1">Less</span>
            {levels.map((level) => (
              <svg key={level} aria-hidden width={CELL} height={CELL}>
                <use href={`#${prefix}-${level}`} width={CELL} height={CELL} />
              </svg>
            ))}
            <span className="ml-1">More</span>
          </span>
        </figcaption>
      </figure>
    </MotionConfig>
  );
}
