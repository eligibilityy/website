"use client";

import { useState, type ReactNode } from "react";
import { Dial, dialsStyles } from "./Dial";
import { WEIGHT } from "./font";
import { Toggle } from "./Toggle";

export function ReadingSample({ children }: { children: ReactNode }) {
  const [weight, setWeight] = useState(400);
  const [size, setSize] = useState(21);
  const [italic, setItalic] = useState(false);

  return (
    <>
      <div className={`${dialsStyles} mt-3.5 mb-7`}>
        <Dial
          label="Weight"
          value={weight}
          {...WEIGHT}
          onValueChange={setWeight}
        />
        <Dial
          label="Size"
          value={size}
          min={13}
          max={32}
          onValueChange={setSize}
        />
        <Toggle checked={italic} onCheckedChange={setItalic}>
          Italic
        </Toggle>
      </div>
      <div
        style={{ fontWeight: weight, fontSize: size }}
        className={`columns-[3_290px] gap-[clamp(28px,4vw,72px)] leading-[1.45] max-[860px]:[&>p:nth-child(n+4)]:hidden [&>p]:mb-[1.45em] ${italic ? "italic" : ""}`}
      >
        {children}
      </div>
    </>
  );
}
