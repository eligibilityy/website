import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type Ref,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { FolderIcon } from "@heroicons/react/24/outline";
import { openerOf, type Item } from "./data";
import { ItemIcon } from "./icons";
import { useLiquidGlass } from "./liquidGlass";
import { panel, panelFadeIn, panelFadeOut, row } from "./variants";
import { useCornerScale } from "./corners";

const ROW_HEIGHT = 61;
const EDGE = 11;
const CHIPS_TOP = 20;
const CHIPS_SIDE = 19;
const CHIP_HEIGHT = 25;
const CHIPS_GAP = 16;
const CHIPS_BLOCK = CHIPS_TOP + CHIP_HEIGHT + CHIPS_GAP;
const VISIBLE_ROWS = 5.5;
const PANEL_RADIUS = 28;

const SPOTLIGHT_RIM =
  "inset 0 0 0 1px rgb(255 255 255 / 0.1), inset 0 1px 0 rgb(255 255 255 / 0.12), 0 12px 32px rgb(0 0 0 / 0.25)";

function listHeight(rows: number) {
  const n = Math.max(rows, 1);
  return n > VISIBLE_ROWS ? VISIBLE_ROWS * ROW_HEIGHT : n * ROW_HEIGHT + EDGE;
}

const optionId = (listboxId: string, item: Item) => `${listboxId}-${item.id}`;

type FieldProps = {
  inputRef: Ref<HTMLInputElement>;
  listboxId: string;
  query: string;
  scope: string | null;
  active: Item | undefined;
  expanded: boolean;
  onQueryChange: (query: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
};

export function SearchField({
  inputRef,
  listboxId,
  query,
  scope,
  active,
  expanded,
  onQueryChange,
  onKeyDown,
}: FieldProps) {
  const completion =
    active &&
    query &&
    active.title.toLowerCase().startsWith(query.toLowerCase())
      ? active.title.slice(query.length)
      : null;

  return (
    <motion.div
      variants={row}
      className="flex h-full items-center gap-2.5 pr-6 pl-9 text-white"
    >
      {scope && (
        <span className="shrink-0 rounded-[calc(8px*var(--corner-k))] bg-white/15 px-2.5 py-1 text-[15px] font-medium">
          {scope}
        </span>
      )}

      <div className="relative h-full min-w-0 flex-1">
        <input
          ref={inputRef}
          autoFocus
          onFocus={(event) => event.target.select()}
          role="combobox"
          aria-label="Spotlight search"
          aria-expanded={expanded}
          aria-controls={listboxId}
          aria-autocomplete="both"
          aria-activedescendant={
            expanded && active ? optionId(listboxId, active) : undefined
          }
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder={scope ? `Search ${scope}` : "Spotlight Search"}
          spellCheck={false}
          autoComplete="off"
          className="absolute inset-0 bg-transparent text-[24px] tracking-[-0.01em] caret-white outline-none placeholder:text-white/35"
        />
        {completion !== null && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 flex items-center overflow-hidden text-[24px] tracking-[-0.01em] whitespace-pre"
          >
            <span className="invisible">{query}</span>
            <span className="rounded-[calc(6px*var(--corner-k))] bg-white/15 py-0.5 pr-1.5 text-white/55">
              {completion} — Open
            </span>
          </div>
        )}
      </div>

      <div className="flex size-10 shrink-0 items-center justify-center">
        {active && <ItemIcon name={openerOf(active)} size={38} />}
      </div>
    </motion.div>
  );
}

type PanelProps = {
  listboxId: string;
  results: Item[];
  chips: string[];
  activeIndex: number;
  scope: string | null;
  width: number;
  onSelect: (index: number) => void;
  onOpen: () => void;
  onScope: (source: string) => void;
};

export function ResultsPanel({
  listboxId,
  results,
  chips,
  activeIndex,
  scope,
  width,
  onSelect,
  onOpen,
  onScope,
}: PanelProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const {
    ref: glassRef,
    style: glassStyle,
    filter: glassFilter,
  } = useLiquidGlass<HTMLDivElement>(
    PANEL_RADIUS * useCornerScale(),
    SPOTLIGHT_RIM,
  );
  const listTop = chips.length > 0 ? CHIPS_BLOCK : EDGE;
  const height = listTop + listHeight(results.length);

  useEffect(() => {
    const list = listRef.current;
    const option = list?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!list || !option) return;
    const top = option.offsetTop - listTop;
    const bottom = option.offsetTop + ROW_HEIGHT + EDGE;
    if (top < list.scrollTop) {
      list.scrollTo({ top, behavior: "smooth" });
    } else if (bottom > list.scrollTop + list.clientHeight) {
      list.scrollTo({ top: bottom - list.clientHeight, behavior: "smooth" });
    }
  }, [activeIndex, listTop]);

  return (
    <motion.div
      data-spotlight
      variants={panel}
      initial="initial"
      animate="animate"
      exit="exit"
      className="pointer-events-auto relative origin-top"
      style={{ width }}
    >
      {glassFilter}
      <motion.div
        ref={glassRef}
        initial={{ opacity: 0, height }}
        animate={{ opacity: 1, height }}
        exit={panelFadeOut}
        transition={{
          height: { type: "spring", visualDuration: 0.3, bounce: 0.2 },
          opacity: panelFadeIn,
        }}
        className="overflow-hidden rounded-[calc(28px*var(--corner-k))] text-white"
        style={glassStyle}
      >
        <motion.div
          ref={listRef}
          layoutScroll
          onScroll={(event) => setScrolled(event.currentTarget.scrollTop > 0)}
          className="h-full overflow-y-auto overscroll-contain [scrollbar-width:none]"
          style={{ paddingInline: EDGE, paddingTop: listTop }}
        >
          <ul
            id={listboxId}
            role="listbox"
            aria-label="Results"
            style={{ paddingBottom: results.length > 0 ? EDGE : 0 }}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {results.map((item, i) => {
                const isActive = i === activeIndex;
                return (
                  <motion.li
                    key={item.id}
                    id={optionId(listboxId, item)}
                    role="option"
                    aria-selected={isActive}
                    layout="position"
                    variants={row}
                    onPointerMove={() => onSelect(i)}
                    onClick={onOpen}
                    className="relative cursor-default"
                    style={{ height: ROW_HEIGHT }}
                  >
                    {isActive && (
                      <div className="absolute inset-0 rounded-[calc(18px*var(--corner-k))] bg-white/10" />
                    )}
                    <div className="relative flex h-full items-center gap-3.5 px-3.5">
                      <ItemIcon name={item.icon} badge={item.badge} size={36} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[16px] leading-snug">
                          {item.title}
                        </p>
                        <p className="flex items-center gap-1 truncate text-[13px] leading-snug text-white/55">
                          <span className="truncate">{item.detail}</span>
                          {item.location && (
                            <>
                              <span aria-hidden>·</span>
                              <FolderIcon
                                aria-hidden
                                className="size-[13px] shrink-0"
                              />
                              <span className="truncate">{item.location}</span>
                            </>
                          )}
                        </p>
                      </div>
                      {isActive && !scope && (
                        <span className="hidden shrink-0 items-center gap-1.5 text-[12px] text-white/55 sm:flex">
                          Search {item.source}
                          <kbd className="rounded-[calc(6px*var(--corner-k))] bg-white/22 px-1.5 py-0.5 font-sans text-[11px] text-white/85">
                            tab
                          </kbd>
                        </span>
                      )}
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
          {results.length === 0 && (
            <p
              className="flex items-center px-3.5 text-[15px] text-white/55"
              style={{ height: ROW_HEIGHT }}
            >
              No results
            </p>
          )}
        </motion.div>
      </motion.div>

      {chips.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={panelFadeOut}
          transition={panelFadeIn}
          className={`absolute inset-x-0 top-0 z-10 overflow-hidden rounded-t-[calc(28px*var(--corner-k))] border-b transition-[backdrop-filter,border-color] duration-200 ease-out ${
            scrolled ? "border-white/10" : "border-transparent"
          }`}
          style={{
            height: CHIPS_BLOCK,
            backdropFilter: scrolled ? "blur(14px)" : "blur(0px)",
          }}
        >
          <div
            className="flex gap-2 overflow-x-auto [scrollbar-width:none]"
            style={{ padding: `${CHIPS_TOP}px ${CHIPS_SIDE}px 0` }}
          >
            {chips.map((source) => (
              <button
                key={source}
                type="button"
                onClick={() => onScope(source)}
                className="shrink-0 rounded-[calc(8px*var(--corner-k))] bg-white/10 px-2.5 text-[15px] text-white/60 transition-colors duration-150 hover:bg-white/15"
                style={{ height: CHIP_HEIGHT }}
              >
                {source}
              </button>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
