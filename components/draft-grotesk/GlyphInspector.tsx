"use client";

import { CheckIcon, Square2StackIcon } from "@heroicons/react/16/solid";
import { useEffect, useRef, useState } from "react";
import { TextRoll } from "@/components/TextRoll";
import { Dial, dialsStyles } from "./Dial";
import {
  CAP_HEIGHT,
  DESCENDER,
  OPTICAL_SIZE,
  WEIGHT,
  blend,
  drawGlyph,
  glyphs,
  mix,
  xHeight,
} from "./font";
import { Guide, Outline } from "./Outline";
import { buttonStyles } from "./styles";
import { Toggle } from "./Toggle";
import { useWidth } from "./useWidth";

const characters = Object.keys(glyphs);
const matching = (pattern: RegExp) =>
  characters.filter((character) => pattern.test(character));

const capitals = matching(/^[A-Z]$/);
const lowercase = matching(/^[a-z]$/);
const numbers = matching(/^[0-9¹²³¼½¾⁰⁴-⁹₀-₉⅓-⅞]$/);
const accented = matching(/^[À-ÖØ-öø-ſǦǧȘ-țẀ-ẅẞỲỳ]$/);
const grouped = new Set([...capitals, ...lowercase, ...numbers, ...accented]);

const groups = [
  { name: "Capitals", characters: capitals },
  { name: "Lowercase", characters: lowercase },
  { name: "Numbers", characters: numbers },
  {
    name: "Punctuation and symbols",
    characters: characters.filter((character) => !grouped.has(character)),
  },
  { name: "Accented letters", characters: accented },
];

export function GlyphInspector() {
  const [selected, setSelected] = useState("a");

  return (
    <div className="grid items-start gap-9 min-[861px]:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <Preview character={selected} />
      <div>
        {groups.map(({ name, characters }) => (
          <section key={name} className="mt-7 first:mt-0">
            <h3 className="mb-1.5 text-[15px] font-medium">{name}</h3>
            <div className="-ml-2 grid grid-cols-[repeat(auto-fill,minmax(54px,1fr))]">
              {characters.map((character) => (
                <button
                  key={character}
                  type="button"
                  aria-label={glyphs[character].n}
                  aria-pressed={character === selected}
                  onClick={() => setSelected(character)}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") setSelected(character);
                  }}
                  className="cursor-pointer rounded-[10px] text-[32px] leading-[56px] transition-colors duration-150 ease-out hover:bg-(--ink) hover:text-(--paper) focus-visible:-outline-offset-3 aria-pressed:bg-(--ink) aria-pressed:text-(--paper)"
                >
                  {character}
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

const BOX = 2700;
const BASELINE = 1980;

function Preview({ character }: { character: string }) {
  const [weight, setWeight] = useState(400);
  const [opticalSize, setOpticalSize] = useState(OPTICAL_SIZE.max);
  const [showPoints, setShowPoints] = useState(true);

  const glyph = glyphs[character];
  const amounts = mix(weight, opticalSize);
  const width = blend(glyph.a, amounts);
  const left = (BOX - width) / 2;
  const drawing = drawGlyph(glyph, amounts, left, BASELINE);
  const guides = [
    { name: "Capitals", y: BASELINE - CAP_HEIGHT },
    { name: "Lowercase", y: BASELINE - xHeight(opticalSize) },
    { name: "Baseline", y: BASELINE },
    { name: "Descender", y: BASELINE - DESCENDER },
  ];
  const code = character.codePointAt(0)!.toString(16).toUpperCase();

  return (
    <div className="sticky top-0 z-2 bg-(--paper) pb-2 min-[861px]:top-3 min-[861px]:pb-0">
      <div className="relative">
        <svg
          role="img"
          aria-label={`Glyph ${glyph.n} with its construction points`}
          viewBox={`0 0 ${BOX} ${BOX}`}
          className="block aspect-16/10 max-h-[calc(100svh-230px)] w-full overflow-hidden [--point:clamp(5px,0.6vw,9px)] min-[861px]:aspect-square"
        >
          {guides.map(({ name, y }) => (
            <Guide key={name} y={y} dashed />
          ))}
          <Guide x={left} dashed />
          <Guide x={left + width} dashed />
          {showPoints ? (
            <Outline {...drawing} />
          ) : (
            <path d={drawing.edge} className="fill-(--ink)" />
          )}
        </svg>
        {guides.map(({ name, y }) => (
          <span
            key={name}
            aria-hidden
            style={{ top: `${(100 * y) / BOX}%` }}
            className="absolute left-3 -translate-y-full pb-1 text-[13px] leading-[1.2] font-medium text-(--mark)"
          >
            {name}
          </span>
        ))}
      </div>
      <div className="flex items-center gap-[18px] py-2.5 font-medium">
        <p>{glyph.n === character ? character : `${character}  ${glyph.n}`}</p>
        <p className="text-(--soft) tabular-nums">U+{code.padStart(4, "0")}</p>
        <CopyCharacter character={character} />
      </div>
      <div className={dialsStyles}>
        <Dial
          label="Weight"
          value={weight}
          {...WEIGHT}
          onValueChange={setWeight}
        />
        <Dial
          label="Size"
          value={opticalSize}
          {...OPTICAL_SIZE}
          onValueChange={setOpticalSize}
        />
        <Toggle checked={showPoints} onCheckedChange={setShowPoints}>
          Show points
        </Toggle>
      </div>
    </div>
  );
}

function CopyCharacter({ character }: { character: string }) {
  const labelRef = useRef<HTMLSpanElement>(null);
  const width = useWidth(labelRef);
  const [result, setResult] = useState<string>();

  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(undefined), 1400);
    return () => clearTimeout(timer);
  }, [result]);

  return (
    <button
      type="button"
      className={`${buttonStyles} ml-auto`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(character);
          setResult("Copied");
        } catch {
          setResult("Could not copy");
        }
      }}
    >
      {result === "Copied" ? (
        <CheckIcon className="size-4" />
      ) : (
        <Square2StackIcon className="size-4" />
      )}
      <span
        style={{ width }}
        className="block overflow-x-clip text-left whitespace-nowrap transition-[width] duration-300 ease-out motion-reduce:transition-none"
      >
        <span ref={labelRef} aria-live="polite" className="inline-block">
          <TextRoll layout={false}>{result ?? "Copy character"}</TextRoll>
        </span>
      </span>
    </button>
  );
}
