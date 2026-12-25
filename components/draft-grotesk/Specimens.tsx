"use client";

import { useRef } from "react";
import { EditableText } from "./EditableText";
import { Ruled } from "./Ruled";
import { textWidth, useFit } from "./useFit";

type Specimen = {
  style: string;
  weight: number;
  italic?: boolean;
  word: string;
  estimate: string;
};

const specimens: Specimen[] = [
  {
    style: "Light",
    weight: 300,
    word: "Światłocień",
    estimate: "17.5vw",
  },
  {
    style: "Regular",
    weight: 400,
    word: "Smörgåsbord",
    estimate: "17.3vw",
  },
  {
    style: "Regular Italic",
    weight: 400,
    italic: true,
    word: "Affogato al caffè",
    estimate: "13.3vw",
  },
  {
    style: "Medium",
    weight: 500,
    word: "Zeitgenössisch",
    estimate: "15.2vw",
  },
  {
    style: "Medium Italic",
    weight: 500,
    italic: true,
    word: "Космонавт",
    estimate: "16.5vw",
  },
  {
    style: "SemiBold",
    weight: 600,
    word: "Typographer",
    estimate: "17.2vw",
  },
  {
    style: "SemiBold Italic",
    weight: 600,
    italic: true,
    word: "Cà phê sữa đá",
    estimate: "14.5vw",
  },
  {
    style: "Bold",
    weight: 700,
    word: "Chefs-d’œuvre",
    estimate: "15vw",
  },
  {
    style: "ExtraBold",
    weight: 800,
    word: "Příležitost",
    estimate: "17.5vw",
  },
  {
    style: "ExtraBold Italic",
    weight: 800,
    italic: true,
    word: "Handgemaakt",
    estimate: "14.6vw",
  },
  {
    style: "Black",
    weight: 900,
    word: "Gyönyörű",
    estimate: "18vw",
  },
];

const SMALLEST = 16;

export function Specimens() {
  return (
    <div className="mt-6 min-[861px]:mt-10">
      {specimens.map((specimen) => (
        <FittedWord key={specimen.word} {...specimen} />
      ))}
    </div>
  );
}

function FittedWord({
  style,
  weight,
  italic = false,
  word,
  estimate,
}: Specimen) {
  const figureRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);

  function fit() {
    const text = textRef.current;
    const line = lineRef.current;
    if (!text || !line || !figureRef.current) return;
    const room = figureRef.current.clientWidth;
    text.style.whiteSpace = "nowrap";
    const width = textWidth(text, 100, line);
    const wanted = width ? (100 * room * 0.985) / width : 100;
    const next = Math.max(SMALLEST, Math.min(room * 0.3, wanted));
    line.style.fontSize = `${next}px`;
    if (next === SMALLEST) text.style.whiteSpace = "normal";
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
      </figcaption>
      <div
        ref={lineRef}
        style={{ fontSize: estimate }}
        className={italic ? "italic" : undefined}
      >
        <Ruled leading={1.12}>
          <EditableText
            ref={textRef}
            label={`${style} sample word`}
            onInput={fit}
            className="-ml-[0.03em] min-h-[1.1em] leading-[1.12] whitespace-nowrap"
          >
            {word}
          </EditableText>
        </Ruled>
      </div>
    </figure>
  );
}
