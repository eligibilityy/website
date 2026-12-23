"use client";

import { useRef, useState } from "react";
import { EditableText } from "./EditableText";
import { textWidth, useFit } from "./useFit";

const label = "block text-sm leading-[1.45] text-(--soft)";
const line = "-ml-[0.03em] leading-[1.24] whitespace-nowrap";
const words = (
  <span className="shadow-[inset_-1.5px_0_0_var(--mark)]">
    Every family you own
  </span>
);

/** One line with text spacing and one with headline spacing, at the same size. */
export function SpacingComparison() {
  const boxRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const headlineRef = useRef<HTMLParagraphElement>(null);
  const [saved, setSaved] = useState(11);

  useFit(boxRef, () => {
    const [box, text, headline] = [
      boxRef.current,
      textRef.current,
      headlineRef.current,
    ];
    if (!box || !text || !headline) return;
    const size = Math.max(
      20,
      (100 * box.clientWidth * 0.985) / textWidth(text, 100),
    );
    const wide = textWidth(text, size);
    setSaved(Math.round((1 - textWidth(headline, size) / wide) * 100));
  });

  return (
    <div
      ref={boxRef}
      role="group"
      aria-label="The same words at the same size with text spacing and headline spacing"
      className="my-[clamp(48px,6vw,96px)]"
    >
      <span className={label}>Text spacing</span>
      <p
        ref={textRef}
        style={{ fontSize: "8vw" }}
        className={`${line} [font-variation-settings:'opsz'_14]`}
      >
        {words}
      </p>
      <span className={label}>Headline spacing, {saved}% shorter</span>
      <p
        ref={headlineRef}
        style={{ fontSize: "8vw" }}
        className={`${line} [font-variation-settings:'opsz'_32]`}
      >
        {words}
      </p>
    </div>
  );
}

const samples = [
  {
    size: 14,
    name: "Small sample",
    leading: 1.45,
    text: "The last ferry leaves at 18:45 and takes 75 minutes. Tickets cost 36.90 at the counter, and a yearly pass costs 1,284. Bicycles travel free on weekdays. Keep your ticket until you have left the boat.",
  },
  {
    size: 21,
    name: "Medium sample",
    leading: 1.35,
    text: "Soak the beans overnight. Drain them, cover them with fresh water and cook them for 90 minutes.",
  },
  {
    size: 44,
    name: "Large sample",
    leading: 1.05,
    text: "Gate 14 is open",
  },
];

export function SizeSamples() {
  return (
    <div className="grid gap-7 min-[861px]:grid-cols-[1fr_1.15fr_1.15fr]">
      {samples.map(({ size, name, leading, text }) => (
        <div key={size}>
          <span className={label}>{size}px</span>
          <EditableText
            label={name}
            style={{ fontSize: size, lineHeight: leading }}
            className="mt-2"
          >
            {text}
          </EditableText>
        </div>
      ))}
    </div>
  );
}
