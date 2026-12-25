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
  mix,
  names,
  xHeight,
  type Glyph,
} from "./font";
import { Guide, Outline } from "./Outline";
import { buttonStyles } from "./styles";
import { Toggle } from "./Toggle";
import { useNear } from "./useNear";
import { useWidth } from "./useWidth";

type Glyphs = Record<string, Glyph>;

const COMBINING_CIRCLE = "\u20dd";
const characters = Object.keys(names).filter(
  (character) => character !== COMBINING_CIRCLE,
);
const matching = (pattern: RegExp) =>
  characters.filter((character) => pattern.test(character));

const capitals = matching(/^[A-Z]$/);
const lowercase = matching(/^[a-z]$/);
const numbers = matching(/^[0-9¹²³¼½¾⁰⁴-⁹₀-₉⅓-⅞]$/);
const accented = matching(/^[À-ÖØ-öø-ſƠơƯưǦǧȘ-țẀ-ẅẞẠ-ỹ]$/);
const cyrillic = matching(/^[Ѐ-ԯ]$/);
const circled = matching(/^[①-⑩⓪⓿❶-❿ⓘ]$/);
const arrows = matching(/^[←-⇿⤀-⥿]$/);
const pictograms = matching(/^[⌂⌕⌘⌥⌃⌫⎋⏎⏏⏭⏮⏴-⏺■-➿]$/).filter(
  (character) => !circled.includes(character),
);
const grouped = new Set([
  ...capitals,
  ...lowercase,
  ...numbers,
  ...accented,
  ...cyrillic,
  ...circled,
  ...arrows,
  ...pictograms,
]);

const groups = [
  { name: "Capitals", characters: capitals },
  { name: "Lowercase", characters: lowercase },
  { name: "Numbers", characters: numbers },
  {
    name: "Punctuation and symbols",
    characters: characters.filter((character) => !grouped.has(character)),
  },
  { name: "Arrows", characters: arrows },
  { name: "Circled numbers", characters: circled },
  { name: "Pictograms", characters: pictograms },
  { name: "Accented letters", characters: accented },
  { name: "Cyrillic", characters: cyrillic },
];

export function GlyphInspector() {
  const [selected, setSelected] = useState("a");
  const sectionRef = useRef<HTMLDivElement>(null);
  const near = useNear(sectionRef);
  const [glyphs, setGlyphs] = useState<Glyphs>();
  const [italicGlyphs, setItalicGlyphs] = useState<Glyphs>();
  const [wantsItalic, setWantsItalic] = useState(false);
  const italic = wantsItalic && italicGlyphs !== undefined;

  useEffect(() => {
    if (!near) return;
    import("./glyphs.json").then((file) =>
      setGlyphs(file.default as unknown as Glyphs),
    );
  }, [near]);

  async function changeItalic(next: boolean) {
    setWantsItalic(next);
    if (!next || italicGlyphs) return;
    const file = await import("./glyphs-italic.json");
    setItalicGlyphs(file.default as unknown as Glyphs);
  }

  return (
    <div
      ref={sectionRef}
      className="grid items-start gap-9 min-[861px]:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]"
    >
      <Preview
        character={selected}
        glyph={(italic ? italicGlyphs : glyphs)?.[selected]}
        italic={wantsItalic}
        onItalicChange={changeItalic}
      />
      <div>
        {groups.map(({ name, characters }) => (
          <section key={name} className="mt-7 first:mt-0">
            <h3 className="mb-1.5 text-[15px] font-medium">{name}</h3>
            <div
              className={`-ml-2 grid grid-cols-[repeat(auto-fill,minmax(54px,1fr))] ${italic ? "italic" : ""}`}
            >
              {characters.map((character) => (
                <button
                  key={character}
                  type="button"
                  aria-label={names[character]}
                  aria-pressed={character === selected}
                  onClick={() => setSelected(character)}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") setSelected(character);
                  }}
                  className="cursor-pointer rounded-[10px] text-[32px] leading-[56px] [font-variant-emoji:text] transition-colors duration-150 ease-out hover:bg-(--ink) hover:text-(--paper) focus-visible:-outline-offset-3 aria-pressed:bg-(--ink) aria-pressed:text-(--paper)"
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

type PreviewProps = {
  character: string;
  glyph?: Glyph;
  italic: boolean;
  onItalicChange: (italic: boolean) => void;
};

function Preview({ character, glyph, italic, onItalicChange }: PreviewProps) {
  const [weight, setWeight] = useState(400);
  const [opticalSize, setOpticalSize] = useState(OPTICAL_SIZE.max);
  const [showPoints, setShowPoints] = useState(true);

  const amounts = mix(weight, opticalSize);
  const name = names[character];
  const width = glyph ? blend(glyph.a, amounts) : 0;
  const left = (BOX - width) / 2;
  const drawing = glyph && drawGlyph(glyph, amounts, left, BASELINE);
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
          aria-label={`Glyph ${name} with its construction points`}
          viewBox={`0 0 ${BOX} ${BOX}`}
          className="block aspect-16/10 max-h-[calc(100svh-230px)] w-full overflow-hidden [--point:clamp(5px,0.6vw,9px)] min-[861px]:aspect-square"
        >
          {guides.map(({ name, y }) => (
            <Guide key={name} y={y} dashed />
          ))}
          {drawing && (
            <>
              <Guide x={left} dashed />
              <Guide x={left + width} dashed />
              {showPoints ? (
                <Outline {...drawing} />
              ) : (
                <path d={drawing.edge} className="fill-(--ink)" />
              )}
            </>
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
        <p>{name === character ? character : `${character}  ${name}`}</p>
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
        <Toggle checked={italic} onCheckedChange={onItalicChange}>
          Italic
        </Toggle>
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
