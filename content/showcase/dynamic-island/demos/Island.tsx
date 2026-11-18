"use client";

import {
  useEffect,
  useId,
  useReducer,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import Image from "next/image";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  type Transition,
} from "motion/react";
import { ISLAND_TOP, shapes, type IslandState } from "./sizes";
import { search, sourcesOf } from "./data";
import { ResultsPanel, SearchField } from "./Search";
import { closeSpring, content, openSpring, pressSpring } from "./variants";
import { CORNERS_ROOT } from "./corners";
import { TextLink } from "@/components/TextLink";
import wallpaper from "../bg.jpg";

const ISLAND_SHADOW = {
  idle: "inset 0 -1px 0 rgba(255,255,255,0), inset 0 0 0 1px rgba(255,255,255,0), 0 0 0 rgba(0,0,0,0)",
  search:
    "inset 0 -1px 0 rgba(255,255,255,0.14), inset 0 0 0 1px rgba(255,255,255,0.05), 0 16px 40px rgba(0,0,0,0.45)",
};

const ISLAND_GLOW =
  "radial-gradient(120% 100% at 50% 100%, rgb(255 255 255 / 0.2), transparent 70%), linear-gradient(to bottom, transparent 40%, rgb(255 255 255 / 0.04))";

const PANEL_GAP = 11;
const STAGE_PADDING = 12;
const SYSTEM_FONT =
  '"Intern", -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif';

type State = {
  mode: IslandState;
  query: string;
  scope: string | null;
  selected: number;
  returnFocus: boolean;
};

type Action =
  | { type: "open" }
  | { type: "close"; returnFocus: boolean }
  | { type: "type"; query: string }
  | { type: "move"; by: 1 | -1; count: number }
  | { type: "select"; index: number }
  | { type: "scope"; source: string }
  | { type: "unscope" }
  | { type: "clear" };

const initialState: State = {
  mode: "idle",
  query: "",
  scope: null,
  selected: 0,
  returnFocus: false,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "open":
      return { ...initialState, mode: "search", query: "A" };
    case "close":
      return { ...initialState, returnFocus: action.returnFocus };
    case "type":
      return { ...state, query: action.query, selected: 0 };
    case "move":
      if (action.count === 0) return state;
      return {
        ...state,
        selected: (state.selected + action.by + action.count) % action.count,
      };
    case "select":
      return state.selected === action.index
        ? state
        : { ...state, selected: action.index };
    case "scope":
      return { ...state, scope: action.source, query: "", selected: 0 };
    case "unscope":
      return { ...state, scope: null, selected: 0 };
    case "clear":
      return { ...state, query: "", scope: null, selected: 0 };
    default: {
      const unhandled: never = action;
      return unhandled;
    }
  }
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState<number | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return [ref, width] as const;
}

function IdleButton({
  returnFocus,
  onOpen,
}: {
  returnFocus: boolean;
  onOpen: () => void;
}) {
  const [quiet, setQuiet] = useState(returnFocus);
  return (
    <button
      type="button"
      aria-label="Open Spotlight search"
      autoFocus={returnFocus}
      onClick={onOpen}
      onBlur={() => setQuiet(false)}
      className={`block size-full rounded-full outline-none ${
        quiet
          ? ""
          : "focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-inset"
      }`}
    />
  );
}

export function DynamicIsland() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [stageRef, stageWidth] = useWidth<HTMLDivElement>();
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();
  const reduceMotion = useReducedMotion();

  const searching = state.mode === "search";
  const results = searching ? search(state.query, state.scope) : [];
  const chips = state.scope ? [] : sourcesOf(results);
  const activeIndex = results.length
    ? Math.min(state.selected, results.length - 1)
    : -1;
  const active = results[activeIndex];
  const panelOpen =
    searching && (state.query.trim() !== "" || state.scope !== null);

  const searchWidth =
    stageWidth === null
      ? shapes.search.width
      : Math.min(shapes.search.width, stageWidth - STAGE_PADDING * 2);
  const shape = searching
    ? { ...shapes.search, width: searchWidth }
    : shapes.idle;

  useEffect(() => {
    if (!searching) return;
    function onPointerDown(event: PointerEvent) {
      const target = event.target;
      if (target instanceof Element && target.closest("[data-spotlight]"))
        return;
      dispatch({ type: "close", returnFocus: false });
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [searching]);

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp":
        event.preventDefault();
        dispatch({
          type: "move",
          by: event.key === "ArrowDown" ? 1 : -1,
          count: results.length,
        });
        break;
      case "Enter":
        event.preventDefault();
        dispatch({ type: "close", returnFocus: true });
        break;
      case "Tab":
        if (active && !state.scope && !event.shiftKey) {
          event.preventDefault();
          dispatch({ type: "scope", source: active.source });
        }
        break;
      case "Backspace":
        if (state.query === "" && state.scope) {
          dispatch({ type: "unscope" });
        }
        break;
      case "Escape":
        event.preventDefault();
        if (state.query || state.scope) dispatch({ type: "clear" });
        else dispatch({ type: "close", returnFocus: true });
        break;
    }
  }

  const shellTransition: Transition = reduceMotion
    ? { duration: 0 }
    : { ...(searching ? openSpring : closeSpring), scale: pressSpring };

  return (
    <MotionConfig reducedMotion="user">
      <figure className="my-8">
        <div
          ref={stageRef}
          className={`relative h-[520px] overflow-hidden rounded-[calc(12px*var(--corner-k))] bg-neutral-900 ${CORNERS_ROOT}`}
          style={{ fontFamily: SYSTEM_FONT }}
        >
          <Image
            src={wallpaper}
            alt=""
            fill
            placeholder="blur"
            sizes="(min-width: 768px) 640px, 100vw"
            className="pointer-events-none object-cover select-none"
          />
          <div
            className="pointer-events-none absolute inset-x-0 flex justify-center"
            style={{ top: ISLAND_TOP }}
          >
            <motion.div
              data-spotlight
              className="pointer-events-auto relative flex items-start justify-center overflow-hidden bg-black [corner-shape:round]!"
              initial={false}
              animate={{
                width: shape.width,
                height: shape.height,
                borderRadius: shape.radius,
                boxShadow: ISLAND_SHADOW[state.mode],
              }}
              whileHover={searching ? undefined : { scale: 1.06 }}
              whileTap={searching ? undefined : { scale: 0.92 }}
              transition={shellTransition}
            >
              <motion.div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{ background: ISLAND_GLOW }}
                initial={false}
                animate={{ opacity: searching ? 1 : 0 }}
                transition={{ duration: searching ? 0.35 : 0.15 }}
              />
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={state.mode}
                  className="relative shrink-0"
                  style={{ width: shape.width, height: shape.height }}
                  variants={content}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                >
                  {searching ? (
                    <SearchField
                      inputRef={inputRef}
                      listboxId={listboxId}
                      query={state.query}
                      scope={state.scope}
                      active={active}
                      expanded={panelOpen}
                      onQueryChange={(query) =>
                        dispatch({ type: "type", query })
                      }
                      onKeyDown={onKeyDown}
                    />
                  ) : (
                    <IdleButton
                      returnFocus={state.returnFocus}
                      onOpen={() => dispatch({ type: "open" })}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>

          <div
            className="pointer-events-none absolute inset-x-0 flex justify-center"
            style={{ top: ISLAND_TOP + shapes.search.height + PANEL_GAP }}
          >
            <AnimatePresence>
              {panelOpen && (
                <ResultsPanel
                  key="panel"
                  listboxId={listboxId}
                  results={results}
                  chips={chips}
                  activeIndex={activeIndex}
                  scope={state.scope}
                  width={searchWidth}
                  onSelect={(index) => dispatch({ type: "select", index })}
                  onOpen={() => dispatch({ type: "close", returnFocus: true })}
                  onScope={(source) => {
                    dispatch({ type: "scope", source });
                    inputRef.current?.focus();
                  }}
                />
              )}
            </AnimatePresence>
          </div>
        </div>
        <figcaption className="mt-3 text-center text-xs text-gray-9">
          Photo by{" "}
          <TextLink href="https://unsplash.com/@eugene_golovesov?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText">
            Eugene Golovesov
          </TextLink>{" "}
          on{" "}
          <TextLink href="https://unsplash.com/photos/blurred-golden-grass-against-blue-background-Ofeghc8-HGM?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText">
            Unsplash
          </TextLink>
        </figcaption>
      </figure>
    </MotionConfig>
  );
}
