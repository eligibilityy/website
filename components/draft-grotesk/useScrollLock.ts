import { useLenis } from "lenis/react";
import { useEffect } from "react";

const SCROLL_KEYS = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"];

export function useScrollLock(locked: boolean) {
  const lenis = useLenis();

  useEffect(() => {
    if (!locked || !lenis) return;
    function onKeyDown(event: KeyboardEvent) {
      const pressesButton =
        event.key === " " && (event.target as Element).closest("button");
      if (SCROLL_KEYS.includes(event.key) || (event.key === " " && !pressesButton))
        event.preventDefault();
    }
    lenis.reset();
    lenis.lock();
    window.addEventListener("keydown", onKeyDown);
    return () => {
      lenis.unlock();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [locked, lenis]);
}
