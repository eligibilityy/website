import { useEffect, useEffectEvent, type RefObject } from "react";

export function useFit(ref: RefObject<HTMLElement | null>, fit: () => void) {
  const onChange = useEffectEvent(fit);

  useEffect(() => {
    if (!ref.current) return;
    const refit = () => onChange();
    const observer = new ResizeObserver(refit);
    observer.observe(ref.current);
    document.fonts.addEventListener("loadingdone", refit);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", refit);
    };
  }, [ref]);
}

export function textWidth(
  element: HTMLElement,
  fontSize: number,
  sized = element,
) {
  sized.style.fontSize = `${fontSize}px`;
  const range = document.createRange();
  range.selectNodeContents(element);
  return range.getBoundingClientRect().width;
}
