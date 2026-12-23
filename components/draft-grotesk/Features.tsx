"use client";

import { useState } from "react";

type Feature = {
  tag: string;
  name: string;
  note: string;
  sample: string;
};

const features: Feature[] = [
  {
    tag: "ss01",
    name: "Round dots",
    note: "This makes the dots round. They are square by default.",
    sample: "Hi, jiji! Why?",
  },
  {
    tag: "ss02",
    name: "Straight y",
    note: "The y has two straight strokes instead of a hook.",
    sample: "Your story",
  },
  {
    tag: "ss03",
    name: "Clear I and l",
    note: "The I has serifs and the l has a tail, so you can tell them apart.",
    sample: "Illinois_l10",
  },
  {
    tag: "ss04",
    name: "Straight 6 and 9",
    note: "The stems are diagonal instead of curved.",
    sample: "1969 → 96",
  },
  {
    tag: "tnum",
    name: "Equal-width numbers",
    note: "Every digit has the same width, so columns line up.",
    sample: "1,117.10\n4,809.65",
  },
  {
    tag: "kern",
    name: "Kerning",
    note: "This moves pairs such as To and AV closer together. It is on by default.",
    sample: "Today, LTD.\nAVATAR",
  },
];

export function Features() {
  return (
    <div className="grid gap-x-7 gap-y-[clamp(40px,5vw,80px)] min-[861px]:grid-cols-2">
      {features.map((feature) => (
        <FeatureSample key={feature.tag} {...feature} />
      ))}
    </div>
  );
}

function FeatureSample({ tag, name, note, sample }: Feature) {
  const [on, setOn] = useState(true);

  return (
    <div>
      <label className="flex min-h-8 cursor-pointer items-center gap-2.5 text-[15px] font-medium">
        <input
          type="checkbox"
          checked={on}
          onChange={(event) => setOn(event.target.checked)}
          className="size-4 accent-(--ink)"
        />
        {name}
        <span className="font-normal text-(--soft)">{tag}</span>
      </label>
      <p className="text-[15px] text-(--soft)">{note}</p>
      <p
        style={{ fontFeatureSettings: `"${tag}" ${on ? 1 : 0}` }}
        className="-ml-[0.03em] text-[clamp(40px,6vw,104px)] leading-[1.15] whitespace-pre"
      >
        {sample}
      </p>
    </div>
  );
}
