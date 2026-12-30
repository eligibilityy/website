"use client";

import { MoonIcon, SunIcon } from "@heroicons/react/16/solid";
import { useSyncExternalStore, type MouseEvent } from "react";
import {
  getServerTheme,
  getTheme,
  setTheme,
  subscribeToTheme,
} from "@/lib/theme";

const loadBurn = () => import("./burn");

function warmUp() {
  loadBurn().then(({ prepare }) => prepare(), () => {});
}

async function toggle({
  currentTarget,
  shiftKey,
}: MouseEvent<HTMLButtonElement>) {
  const next = getTheme() === "dark" ? "light" : "dark";
  const box = currentTarget.getBoundingClientRect();
  const origin = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const fire = await loadBurn().catch(() => null);
  if (fire) {
    fire.burn(next, origin, () => setTheme(next), { slow: shiftKey });
  } else {
    setTheme(next);
  }
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getTheme,
    getServerTheme,
  );

  return (
    <button
      type="button"
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      onPointerEnter={warmUp}
      onFocus={warmUp}
      onClick={toggle}
      className="absolute top-16 right-6 z-20 -mt-[5px] -mr-2.5 grid size-9 place-items-center rounded-full text-gray-9 outline-offset-2 transition-colors duration-150 ease-out hover:bg-gray-3 hover:text-gray-12 focus-visible:outline-2 focus-visible:outline-gray-12 md:top-24 md:right-0 [html:has([data-specimen])_&]:hidden"
    >
      <SunIcon className="hidden size-4 dark:block" />
      <MoonIcon className="size-4 dark:hidden" />
    </button>
  );
}
