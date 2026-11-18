import { useSyncExternalStore } from "react";

export const CORNERS_ROOT =
  "[--corner-k:1] supports-[corner-shape:squircle]:[--corner-k:1.25] supports-[corner-shape:squircle]:[corner-shape:superellipse(1.4)] supports-[corner-shape:squircle]:[&_*]:[corner-shape:superellipse(1.4)]";

const subscribe = () => () => {};
const getScale = () => (CSS.supports("corner-shape", "squircle") ? 1.25 : 1);

export function useCornerScale() {
  return useSyncExternalStore(subscribe, getScale, () => 1);
}
