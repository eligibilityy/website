import raw from "./glyphs.json";

/** Values for the four drawings: text, bold text, display, bold display. */
type Corners = [number, number, number, number];

type Glyph = {
  /** Name in the font */
  n: string;
  /** Width in each drawing */
  a: Corners;
  /** Path commands: M, L, C and Z */
  s: string;
  /** Coordinates for those commands in each drawing */
  p: [number[], number[], number[], number[]];
};

type FontData = {
  glyphs: Record<string, Glyph>;
  kern: Record<string, Corners>;
  size: number;
  version: string;
};

/** Written by `scripts/make_site_data.py` in the typeface project. */
export const { glyphs, kern, size, version } = raw as unknown as FontData;

export const CAP_HEIGHT = 1410;
export const DESCENDER = -410;
export const WEIGHT = { min: 400, max: 600 };
export const OPTICAL_SIZE = { min: 14, max: 32 };

export const xHeight = (opticalSize: number) =>
  1085 - (28 * (opticalSize - 14)) / 18;

/** How much each of the four drawings counts at this weight and size. */
export function mix(weight: number, opticalSize: number): Corners {
  const bold = (weight - 400) / 200;
  const display = (opticalSize - 14) / 18;
  return [
    (1 - bold) * (1 - display),
    bold * (1 - display),
    (1 - bold) * display,
    bold * display,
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

/** Path data for one glyph, with its points and curve handles. */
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
  // A line this short shows only its round or square ends.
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

/** Width of a word, with its kerning. */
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

/** Every letter of a word joined into one drawing. */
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
