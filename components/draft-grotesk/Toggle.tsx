"use client";

import { Switch } from "@base-ui/react/switch";
import type { ReactNode } from "react";

type ToggleProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  children: ReactNode;
};

export function Toggle({ checked, onCheckedChange, children }: ToggleProps) {
  return (
    <label className="flex min-h-8 cursor-pointer items-center gap-2.5 text-[15px] font-medium">
      <Switch.Root
        checked={checked}
        onCheckedChange={(next) => onCheckedChange(next)}
        className="flex h-5 w-[34px] shrink-0 cursor-pointer items-center rounded-full border-[1.5px] border-(--ink) transition-colors duration-200 ease-out data-checked:bg-(--ink) motion-reduce:transition-none"
      >
        <Switch.Thumb className="ml-[3px] size-[11px] rounded-full bg-(--ink) transition-[translate,scale,background-color] duration-200 ease-out data-checked:translate-x-3.5 data-checked:scale-118 data-checked:bg-(--paper) motion-reduce:transition-none" />
      </Switch.Root>
      {children}
    </label>
  );
}
