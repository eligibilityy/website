"use client";

import { useRef, useState } from "react";
import { EditableText } from "./EditableText";
import { textWidth, useFit } from "./useFit";

type Specimen = {
  style: string;
  weight: number;
  language: string;
  word: string;
  /** Size before the word is measured, as a share of the window width */
  estimate: string;
};

const specimens: Specimen[] = [
  {
    style: "Regular",
    weight: 400,
    language: "Swedish",
    word: "Smörgåsbord",
    estimate: "17.3vw",
  },
  {
    style: "Regular",
    weight: 400,
    language: "Icelandic",
    word: "Ljósmyndari",
    estimate: "19.2vw",
  },
  {
    style: "Medium",
    weight: 500,
    language: "German",
    word: "Zeitgenössisch",
    estimate: "15.2vw",
  },
  {
    style: "Medium",
    weight: 500,
    language: "Spanish",
    word: "Paralelogramo",
    estimate: "15.6vw",
  },
  {
    style: "SemiBold",
    weight: 600,
    language: "English",
    word: "Typographer",
    estimate: "17.2vw",
  },
  {
    style: "SemiBold",
    weight: 600,
    language: "Portuguese",
    word: "Informação",
    estimate: "19.5vw",
  },
];

const SMALLEST = 16;

export function Specimens() {
  return (
    <div className="col-span-full mt-6 min-[861px]:mt-10">
      {specimens.map((specimen) => (
        <FittedWord key={specimen.word} {...specimen} />
      ))}
    </div>
  );
}

function FittedWord({ style, weight, language, word, estimate }: Specimen) {
  const figureRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const [size, setSize] = useState<number>();

  function fit() {
    const text = textRef.current;
    if (!text || !figureRef.current) return;
    const room = figureRef.current.clientWidth;
    text.style.whiteSpace = "nowrap";
    const width = textWidth(text, 100);
    const wanted = width ? (100 * room * 0.985) / width : 100;
    const next = Math.max(SMALLEST, Math.min(room * 0.3, wanted));
    text.style.fontSize = `${next}px`;
    if (next === SMALLEST) text.style.whiteSpace = "normal";
    setSize(Math.round(next));
  }

  useFit(figureRef, fit);

  return (
    <figure
      ref={figureRef}
      style={{ fontWeight: weight }}
      className="mb-[clamp(22px,3.6vw,60px)]"
    >
      <figcaption className="grid grid-cols-[1fr_1fr_1fr_auto] text-sm leading-[1.45] font-normal text-(--soft) min-[861px]:grid-cols-[var(--col)_var(--col)_1fr_auto]">
        <span>{style}</span>
        <span>{weight}</span>
        <span>{language}</span>
        <span className="tabular-nums">{size && `${size}px`}</span>
      </figcaption>
      <EditableText
        ref={textRef}
        label={`${style} sample word`}
        onInput={fit}
        style={{ fontSize: estimate }}
        className="-mt-[0.06em] -ml-[0.03em] min-h-[1.1em] leading-[1.12] whitespace-nowrap"
      >
        {word}
      </EditableText>
    </figure>
  );
}
