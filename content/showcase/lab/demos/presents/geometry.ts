export const CELL = 10;
export const PITCH = 12;
export const TOP = 20;
export const PAD = 3;
export const HEIGHT = TOP + 7 * PITCH - (PITCH - CELL) + PAD;

export const graphWidth = (dayCount: number) =>
  Math.ceil(dayCount / 7) * PITCH - (PITCH - CELL) + PAD * 2;
export const cellX = (index: number) => PAD + Math.floor(index / 7) * PITCH;
export const cellY = (index: number) => TOP + (index % 7) * PITCH;
