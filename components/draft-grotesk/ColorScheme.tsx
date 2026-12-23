"use client";

import { useSyncExternalStore } from "react";
import { TextRoll } from "@/components/TextRoll";
import { schemes } from "./schemes";

const KEY = "draft-grotesk-color";
const CHANGE = "draft-grotesk-color-change";

/** Used when the browser blocks storage. */
let unsaved: string | null = null;

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE, onChange);
  };
}

function getIndex() {
  let id = unsaved;
  try {
    id ??= localStorage.getItem(KEY);
  } catch {}
  return Math.max(
    0,
    schemes.findIndex((scheme) => scheme.id === id),
  );
}

const useIndex = () => useSyncExternalStore(subscribe, getIndex, () => 0);

function change(id: string) {
  try {
    localStorage.setItem(KEY, id);
  } catch {
    unsaved = id;
  }
  document.querySelector("[data-scheme]")?.setAttribute("data-fade", "");
  window.dispatchEvent(new Event(CHANGE));
}

/** Applies the saved colors before the page is first painted. */
const applySaved = `try{var s=localStorage.getItem("${KEY}");if(s)document.querySelector("[data-scheme]").dataset.scheme=s}catch{}`;

export function ColorScheme() {
  const { id, paper } = schemes[useIndex()];

  return (
    <>
      <meta name="theme-color" content={paper} />
      <div hidden data-scheme={id} suppressHydrationWarning />
      <script
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: applySaved }}
      />
    </>
  );
}

const neverChanges = () => () => {};

/** Steps to the next page color. */
export function ColorButton({ className }: { className: string }) {
  const index = useIndex();
  const isReady = useSyncExternalStore(
    neverChanges,
    () => true,
    () => false,
  );

  return (
    <button
      type="button"
      onClick={() => change(schemes[(index + 1) % schemes.length].id)}
      className={`flex cursor-pointer items-center gap-2 ${className}`}
    >
      <span
        aria-hidden
        className="size-3.5 shrink-0 rounded-full border-[1.5px] border-current bg-[linear-gradient(90deg,currentColor_50%,transparent_50%)]"
      />
      <span className="sr-only">Page color: </span>
      <span aria-live="polite" className={isReady ? "" : "invisible"}>
        <TextRoll key={String(isReady)} layout={false}>
          {schemes[index].name}
        </TextRoll>
      </span>
    </button>
  );
}
