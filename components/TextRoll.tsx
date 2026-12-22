"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";

const DURATION = 0.42;
const SPREAD = DURATION * 0.3;
const EASE = [0.22, 1, 0.36, 1] as const;

const shown = {
  opacity: 1,
  y: "0em",
  scale: 1,
  rotate: 0,
  filter: "blur(0em)",
};
const below = {
  opacity: 0,
  y: "0.35em",
  scale: 0.6,
  rotate: 2,
  filter: "blur(0.1em)",
};
const above = { ...below, y: "-0.35em" };

type Letter = { id: number; char: string; delay: number };
type View = { text: string; letters: Letter[]; nextId: number };

function createView(text: string): View {
  const letters = [...text].map((char, id) => ({ id, char, delay: 0 }));
  return { text, letters, nextId: letters.length };
}

function updateView(view: View, text: string): View {
  const from = view.letters;
  const to = [...text];
  const shortest = Math.min(from.length, to.length);

  let start = 0;
  while (start < shortest && from[start].char === to[start]) start++;
  let end = 0;
  while (
    end < shortest - start &&
    from[from.length - 1 - end].char === to[to.length - 1 - end]
  ) {
    end++;
  }

  const isTime = (chars: string[]) => /^[\d:]+$/.test(chars.join(""));
  const inPlace =
    from.length === to.length &&
    isTime(to.slice(start, to.length - end)) &&
    isTime(from.slice(start, from.length - end).map(({ char }) => char));

  const kept = to.map((char, i) => {
    if (i < start) return from[i];
    if (i >= to.length - end) return from[i - to.length + from.length];
    return inPlace && from[i].char === char ? from[i] : undefined;
  });
  const entering = kept.filter((letter) => letter === undefined).length;

  let nextId = view.nextId;
  let order = 0;
  const letters = to.map(
    (char, i) =>
      kept[i] ?? {
        id: nextId++,
        char,
        delay: (SPREAD * order++) / entering,
      },
  );
  return { text, letters, nextId };
}

export function TextRoll({
  children,
  delay: wait = 0,
  layout = true,
}: {
  children: string;
  delay?: number;
  layout?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const [view, setView] = useState(() => createView(children));
  if (view.text !== children) setView(updateView(view, children));

  const { letters } = view;
  const transition = (delay: number) =>
    reduceMotion
      ? { duration: 0 }
      : { duration: DURATION, ease: EASE, delay: wait + delay };

  return (
    <>
      <span className="sr-only">{children}</span>
      <span
        aria-hidden
        className="relative inline-flex whitespace-pre align-top"
      >
        <AnimatePresence initial={false} mode="popLayout" custom={wait}>
          {letters.map(({ id, char, delay }, i) => (
            <motion.span
              key={id}
              layout={layout && !reduceMotion ? "position" : false}
              initial={below}
              animate={shown}
              variants={{
                gone: (wait: number) => ({
                  ...above,
                  transition: reduceMotion
                    ? { duration: 0 }
                    : {
                        duration: DURATION,
                        ease: EASE,
                        delay: wait + (SPREAD * i) / letters.length,
                      },
                }),
              }}
              exit="gone"
              transition={{ ...transition(delay), layout: transition(0) }}
            >
              {char}
            </motion.span>
          ))}
        </AnimatePresence>
      </span>
    </>
  );
}
