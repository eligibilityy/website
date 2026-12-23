import { useEffect, useState, type RefObject } from "react";

/** The element's width, or undefined until it has been measured. */
export function useWidth(ref: RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState<number>();

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(() =>
      setWidth(Math.ceil(element.getBoundingClientRect().width)),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return width;
}
