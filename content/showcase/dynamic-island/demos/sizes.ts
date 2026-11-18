export type IslandState = "idle" | "search";

type Shape = { width: number; height: number; radius: number };

export const shapes = {
  idle: { width: 68, height: 34, radius: 17 },
  search: { width: 504, height: 86, radius: 40 },
} satisfies Record<IslandState, Shape>;

export const ISLAND_TOP = 10;
