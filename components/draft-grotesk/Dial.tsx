"use client";

import { Slider } from "@base-ui/react/slider";

type DialProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  onValueChange: (value: number) => void;
};

export function Dial({ label, onValueChange, ...range }: DialProps) {
  return (
    <Slider.Root
      {...range}
      thumbAlignment="edge"
      onValueChange={(next) =>
        onValueChange(Array.isArray(next) ? next[0] : next)
      }
      className="flex min-h-8 items-center gap-2.5"
    >
      <Slider.Label>{label}</Slider.Label>
      <Slider.Control className="flex h-6 w-[130px] cursor-pointer touch-none items-center select-none">
        <Slider.Track className="h-px w-full bg-(--ink)">
          <Slider.Thumb className="size-3.5 bg-(--ink) has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-(--ink)" />
        </Slider.Track>
      </Slider.Control>
      <Slider.Value className="min-w-[2.2em] tabular-nums" />
    </Slider.Root>
  );
}

export const dialsStyles =
  "flex flex-wrap gap-x-7 gap-y-1.5 text-[15px] font-medium";
