import raw from "./font.json";

type Corners = [number, number, number, number, number, number];

export type Glyph = {
  a: Corners;
  s: string;
  p: number[][];
};

type FontData = {
  glyphs: Record<string, Glyph>;
  names: Record<string, string>;
  kern: Record<string, Corners>;
  size: number;
  italicSize: number;
  version: string;
};

export const { glyphs, names, kern, size, italicSize, version } = raw as unknown as FontData;

export const CAP_HEIGHT = 1410;
export const DESCENDER = -410;
export const WEIGHT = { min: 300, max: 900 };
export const OPTICAL_SIZE = { min: 14, max: 32 };

export const xHeight = (opticalSize: number) =>
  1085 - (28 * (opticalSize - 14)) / 18;

export function mix(weight: number, opticalSize: number): Corners {
  const light = Math.max(0, (400 - weight) / 100);
  const black = Math.max(0, (weight - 400) / 500);
  const regular = 1 - light - black;
  const display = (opticalSize - 14) / 18;
  const text = 1 - display;
  return [
    light * text,
    regular * text,
    black * text,
    light * display,
    regular * display,
    black * display,
  ];
}

export const blend = (values: Corners, amounts: Corners) =>
  values.reduce((total, value, i) => total + value * amounts[i], 0);

export type Drawing = {
  edge: string;
  arms: string;
  handles: string;
  points: string;
};

export function drawGlyph(
  { s, p }: Glyph,
  amounts: Corners,
  left: number,
  baseline: number,
): Drawing {
  const drawing: Drawing = { edge: "", arms: "", handles: "", points: "" };
  let index = 0;
  let last = "";

  const next = () => {
    const at = (i: number) =>
      p.reduce((total, values, k) => total + values[i] * amounts[k], 0);
    const x = (left + at(index)).toFixed(1);
    const y = (baseline - at(index + 1)).toFixed(1);
    index += 2;
    return `${x} ${y}`;
  };
  const mark = (point: string) => `M${point}h.1`;

  for (const command of s) {
    if (command === "Z") {
      drawing.edge += "Z";
      continue;
    }
    if (command === "C") {
      const [first, second, end] = [next(), next(), next()];
      drawing.edge += `C${first} ${second} ${end}`;
      drawing.arms += `M${last}L${first}M${second}L${end}`;
      drawing.handles += mark(first) + mark(second);
      last = end;
    } else {
      last = next();
      drawing.edge += command + last;
    }
    drawing.points += mark(last);
  }
  return drawing;
}

export function wordWidth(word: string, amounts: Corners) {
  return [...word].reduce(
    (total, _, i) => total + letterAdvance(word, i, amounts),
    0,
  );
}

function letterAdvance(word: string, i: number, amounts: Corners) {
  const pair = kern[word.slice(i, i + 2)];
  return blend(glyphs[word[i]].a, amounts) + (pair ? blend(pair, amounts) : 0);
}

export function drawWord(word: string, amounts: Corners, baseline: number) {
  const drawing: Drawing = { edge: "", arms: "", handles: "", points: "" };
  let left = -blend(glyphs[word[0]].a, amounts) * 0.07;

  [...word].forEach((letter, i) => {
    const part = drawGlyph(glyphs[letter], amounts, left, baseline);
    drawing.edge += part.edge;
    drawing.arms += part.arms;
    drawing.handles += part.handles;
    drawing.points += part.points;
    left += letterAdvance(word, i, amounts);
  });
  return drawing;
}
