"use client";

import { ChevronUpIcon } from "@heroicons/react/16/solid";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { TextRoll } from "@/components/TextRoll";
import { ColorButton } from "./ColorScheme";
import { IslandBackdrop } from "./IslandBackdrop";
import { sections } from "./sections";
import { useWidth } from "./useWidth";

/** Starts gently and settles slowly. Shared, so every part moves together. */
const EASE = [0.32, 0.72, 0, 1] as const;
const DURATION = 0.5;

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);
  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
  };
}

const topOf = (id: string) =>
  document.getElementById(id)?.getBoundingClientRect().top ?? Infinity;

/** The section on screen, or null while the hero is showing. */
function getCurrent() {
  const hero = document.getElementById("top");
  if (!hero || hero.getBoundingClientRect().bottom >= 60) return null;

  const page = document.documentElement;
  const atEnd = window.scrollY + window.innerHeight >= page.scrollHeight - 4;
  if (atEnd) return sections[sections.length - 1].id;

  const line = window.innerHeight * 0.25;
  return (sections.findLast(({ id }) => topOf(id) <= line) ?? sections[0]).id;
}

const getServerCurrent = () => null;

/** Names the section on screen after the hero, and opens into the full list. */
export function Island() {
  const current = useSyncExternalStore(subscribe, getCurrent, getServerCurrent);

  return (
    <AnimatePresence>
      {current && <Navigation key="island" current={current} />}
    </AnimatePresence>
  );
}

function Navigation({ current }: { current: string }) {
  const reduceMotion = useReducedMotion();
  const navRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [openWidth, setOpenWidth] = useState(200);
  const labelWidth = useWidth(labelRef) ?? 80;
  const transition = { duration: reduceMotion ? 0 : DURATION, ease: EASE };
  const title = sections.find(({ id }) => id === current)?.title ?? "";

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!navRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    }
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <IslandBackdrop open={open} transition={transition} />
      <motion.nav
        ref={navRef}
        aria-label="Page sections"
        onBlur={(event) => {
          const next = event.relatedTarget;
          if (next && !event.currentTarget.contains(next)) setOpen(false);
        }}
        initial={{ y: 80 }}
        animate={{ y: 0, width: open ? openWidth : labelWidth + 50 }}
        exit={{ y: 80 }}
        transition={transition}
        className="fixed bottom-4 left-1/2 z-10 flex max-h-[calc(100svh-32px)] -translate-x-1/2 flex-col-reverse overflow-hidden rounded-[20px] bg-(--ink) text-[15px] font-medium text-(--paper) shadow-[0_0_0_4px_var(--paper)] [&_:focus-visible]:-outline-offset-4 [&_:focus-visible]:outline-(--paper)"
      >
        <button
          ref={toggleRef}
          type="button"
          aria-expanded={open}
          onClick={() => {
            const isShort = window.matchMedia("(max-height: 460px)").matches;
            setOpenWidth(isShort ? 320 : 200);
            setOpen(!open);
          }}
          className="flex h-10 shrink-0 cursor-pointer items-center justify-between rounded-[20px] pr-3 pl-4 whitespace-nowrap"
        >
          {/* Clips a longer name while the pill grows, so it can't push the arrow */}
          <span className="flex h-full min-w-0 flex-1 items-center overflow-hidden">
            <span ref={labelRef} className="shrink-0">
              <TextRoll layout={false}>{open ? "Close" : title}</TextRoll>
            </span>
          </span>
          <motion.span
            initial={false}
            animate={{ rotate: open ? 180 : 0 }}
            transition={transition}
            className="shrink-0"
          >
            <ChevronUpIcon className="size-4" />
          </motion.span>
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ gridTemplateRows: "0fr", opacity: 0 }}
              animate={{ gridTemplateRows: "1fr", opacity: 1 }}
              exit={{ gridTemplateRows: "0fr", opacity: 0 }}
              transition={transition}
              className="grid min-h-0"
            >
              <ul className="min-h-0 [scrollbar-width:none] overflow-y-auto overscroll-contain px-1.5 [&::-webkit-scrollbar]:hidden [@media(max-height:460px)]:grid [@media(max-height:460px)]:grid-cols-2">
                {sections.map(({ id, title }) => (
                  <li
                    key={id}
                    className="first:pt-1.5 [@media(max-height:460px)]:nth-2:pt-1.5"
                  >
                    <a
                      href={`#${id}`}
                      aria-current={id === current || undefined}
                      onClick={() => setOpen(false)}
                      className={`block ${linkStyles} aria-[current]:bg-(--paper) aria-[current]:text-(--ink)`}
                    >
                      {title}
                    </a>
                  </li>
                ))}
                <li className="mt-1.5 border-t border-(--paper)/18 pt-1.5 [@media(max-height:460px)]:m-0 [@media(max-height:460px)]:border-0 [@media(max-height:460px)]:p-0">
                  <a
                    href="#top"
                    onClick={() => setOpen(false)}
                    className={`block ${linkStyles}`}
                  >
                    Back to top
                  </a>
                </li>
                <li className="pb-1 [@media(max-height:460px)]:p-0">
                  <ColorButton className={`${linkStyles} w-full`} />
                </li>
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </>
  );
}

const linkStyles =
  "rounded-[14px] px-2.5 py-[7px] leading-[1.4] whitespace-nowrap transition-colors duration-150 hover:bg-(--paper)/14";
