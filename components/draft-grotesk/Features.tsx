"use client";

import { useRef, useState } from "react";
import { smallCapsFont } from "./smallCaps";
import { Toggle } from "./Toggle";
import { useNear } from "./useNear";

type Feature = {
  tag: string;
  name: string;
  sample: string;
  smallCaps?: boolean;
};

const features: Feature[] = [
  {
    tag: "ss01",
    name: "Round dots",
    sample: "Hi, jiji! Why?",
  },
  {
    tag: "ss02",
    name: "Alternative y",
    sample: "Your story",
  },
  {
    tag: "ss03",
    name: "Disambiguation",
    sample: "Illinois_l10",
  },
  {
    tag: "ss04",
    name: "Straight 6 and 9",
    sample: "1969 → 96",
  },
  {
    tag: "tnum",
    name: "Tabular numbers",
    sample: "1,117.10\n4,809.65",
  },
  {
    tag: "zero",
    name: "Slashed zero",
    sample: "Room 100, 0O",
  },
  {
    tag: "ss05",
    name: "Circled numbers and arrows",
    sample: "1 2 3 → ↗",
  },
  {
    tag: "ss06",
    name: "Solid circled numbers and arrows",
    sample: "1 2 3 → ↗",
  },
  {
    tag: "ss07",
    name: "Slanted R",
    sample: "River Road",
  },
  {
    tag: "ss08",
    name: "Stroke accents",
    sample: "Łąka, garçon",
  },
  {
    tag: "smcp",
    name: "Small capitals",
    sample: "Quay & Vault",
    smallCaps: true,
  },
  {
    tag: "c2sc",
    name: "Capitals to small capitals",
    sample: "NASA 2026",
    smallCaps: true,
  },
  {
    tag: "case",
    name: "Capital punctuation",
    sample: "¿QUÉ? «SÍ»",
  },
  {
    tag: "frac",
    name: "Fractions",
    sample: "1/2 cup, 3/4 in",
  },
  {
    tag: "sups",
    name: "Superscript",
    sample: "m2, cm3",
  },
  {
    tag: "subs",
    name: "Subscript",
    sample: "H2O, CO2",
  },
  {
    tag: "calt",
    name: "Contextual alternates",
    sample: "(A-Z) 10:45\n3x4 -> 12",
  },
  {
    tag: "kern",
    name: "Kerning",
    sample: "Today, LTD.\nAVATAR",
  },
];

export function Features() {
  const ref = useRef<HTMLDivElement>(null);
  const near = useNear(ref);

  return (
    <div
      ref={ref}
      className={`grid gap-x-7 gap-y-[clamp(40px,5vw,80px)] min-[861px]:grid-cols-2 ${near ? smallCapsFont.variable : ""}`}
    >
      {features.map((feature) => (
        <FeatureSample key={feature.tag} {...feature} />
      ))}
    </div>
  );
}

function FeatureSample({ tag, name, sample, smallCaps }: Feature) {
  const [on, setOn] = useState(true);

  return (
    <div>
      <Toggle checked={on} onCheckedChange={setOn}>
        {name}
        <span className="font-normal text-(--soft)">{tag}</span>
      </Toggle>
      <p
        style={{ fontFeatureSettings: `"${tag}" ${on ? 1 : 0}` }}
        className={`-ml-[0.03em] text-[clamp(40px,6vw,104px)] leading-[1.15] whitespace-pre ${smallCaps ? "small-caps-sample" : ""}`}
      >
        {sample}
      </p>
    </div>
  );
}
