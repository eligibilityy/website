"use client";

import { Combobox } from "@base-ui/react/combobox";
import { Slider } from "@base-ui/react/slider";
import { Tabs } from "@base-ui/react/tabs";
import {
  CheckIcon,
  ChevronUpDownIcon,
  XMarkIcon,
} from "@heroicons/react/16/solid";
import { useMemo } from "react";
import type { SnapshotArtist } from "./data";

export type Mode = "graph" | "tree";

const MODES: { value: Mode; label: string }[] = [
  { value: "graph", label: "Taste graph" },
  { value: "tree", label: "Spanning tree" },
];

export function ModeTabs({
  value,
  onValueChange,
}: {
  value: Mode;
  onValueChange: (mode: Mode) => void;
}) {
  return (
    <Tabs.Root value={value} onValueChange={(mode: Mode) => onValueChange(mode)}>
      <Tabs.List
        aria-label="Graph view"
        className="relative z-0 flex rounded-lg border border-gray-4 bg-gray-1 p-0.5 text-sm"
      >
        {MODES.map((mode) => (
          <Tabs.Tab
            key={mode.value}
            value={mode.value}
            className="rounded-md px-2.5 py-1 text-gray-11 outline-none transition-colors duration-150 ease-out hover:text-gray-12 focus-visible:outline-2 focus-visible:outline-gray-8 data-active:text-gray-12"
          >
            {mode.label}
          </Tabs.Tab>
        ))}
        <Tabs.Indicator className="absolute top-(--active-tab-top) left-0 -z-1 h-(--active-tab-height) w-(--active-tab-width) translate-x-(--active-tab-left) rounded-md bg-gray-4 transition-[translate,width] duration-200 ease-in-out motion-reduce:transition-none" />
      </Tabs.List>
    </Tabs.Root>
  );
}

function Avatar({ src, className = "" }: { src: string | null; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`shrink-0 rounded-full bg-gray-4 bg-cover bg-center ${className}`}
      style={src ? { backgroundImage: `url(${src})` } : undefined}
    />
  );
}

export function ArtistCombobox({
  label,
  artists,
  value,
  onValueChange,
}: {
  label: string;
  artists: SnapshotArtist[];
  value: string | null;
  onValueChange: (name: string | null) => void;
}) {
  const names = useMemo(() => artists.map((a) => a.name), [artists]);
  const imageOf = useMemo(
    () => new Map(artists.map((a) => [a.name, a.image])),
    [artists],
  );

  return (
    <Combobox.Root
      items={names}
      value={value}
      onValueChange={(name) => onValueChange(name ?? null)}
      autoHighlight
    >
      <Combobox.InputGroup className="flex h-8 min-w-0 flex-1 items-center rounded-lg border border-gray-4 bg-gray-1 transition-colors duration-150 ease-out hover:border-gray-6 focus-within:border-gray-8">
        {value !== null && (
          <Avatar src={imageOf.get(value) ?? null} className="ml-2 size-5" />
        )}
        <Combobox.Input
          aria-label={label}
          placeholder="Choose an artist"
          className="h-full w-full min-w-0 bg-transparent px-2 text-sm text-gray-12 outline-none placeholder:text-gray-9 any-pointer-coarse:text-base"
        />
        <div className="flex shrink-0 items-center pr-1 text-gray-9">
          <Combobox.Clear
            aria-label={`Clear ${label.toLowerCase()}`}
            className="flex size-6 items-center justify-center rounded-md transition-colors duration-150 ease-out hover:text-gray-12"
          >
            <XMarkIcon className="size-4" />
          </Combobox.Clear>
          <Combobox.Trigger
            aria-label={`Show artists for ${label.toLowerCase()}`}
            className="flex size-6 items-center justify-center rounded-md transition-colors duration-150 ease-out hover:text-gray-12"
          >
            <ChevronUpDownIcon className="size-4" />
          </Combobox.Trigger>
        </div>
      </Combobox.InputGroup>

      <Combobox.Portal>
        <Combobox.Positioner sideOffset={4} className="z-50 outline-none">
          <Combobox.Popup className="w-(--anchor-width) max-w-(--available-width) origin-(--transform-origin) rounded-lg border border-gray-4 bg-gray-1 p-1 text-sm shadow-lg shadow-black/10 dark:shadow-black/40 transition-[scale,opacity] duration-150 ease-out data-ending-style:scale-95 data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-opacity">
            <Combobox.Empty>
              <div className="px-2 py-3 text-gray-9">No artists match.</div>
            </Combobox.Empty>
            <Combobox.List className="max-h-[min(18rem,var(--available-height))] scroll-py-1 overflow-y-auto overscroll-contain outline-none data-empty:p-0">
              {(name: string) => (
                <Combobox.Item
                  key={name}
                  value={name}
                  className="flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-gray-11 outline-none select-none data-highlighted:bg-gray-4 data-highlighted:text-gray-12 data-selected:text-gray-12"
                >
                  <Avatar src={imageOf.get(name) ?? null} className="size-5" />
                  <span className="min-w-0 flex-1 truncate">{name}</span>
                  <Combobox.ItemIndicator>
                    <CheckIcon className="size-4" />
                  </Combobox.ItemIndicator>
                </Combobox.Item>
              )}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  );
}

export function WeightSlider({
  value,
  max,
  onValueChange,
}: {
  value: number;
  max: number;
  onValueChange: (value: number) => void;
}) {
  return (
    <Slider.Root
      value={value}
      min={0}
      max={max}
      step={0.01}
      format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
      onValueChange={(next) => onValueChange(Array.isArray(next) ? next[0] : next)}
      className="flex items-center gap-2.5 text-xs text-gray-9"
    >
      <Slider.Label>Min weight</Slider.Label>
      <Slider.Control className="flex w-28 touch-none items-center py-2 select-none">
        <Slider.Track className="h-1 w-full rounded-full bg-gray-5">
          <Slider.Indicator className="rounded-full bg-gray-10" />
          <Slider.Thumb className="size-3.5 rounded-full bg-gray-12 shadow-[0_1px_3px_rgb(0_0_0/0.5)] transition-[scale] duration-150 ease-out has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gray-8 data-dragging:scale-115 motion-reduce:transition-none" />
        </Slider.Track>
      </Slider.Control>
      <Slider.Value className="w-7 text-gray-11 tabular-nums" />
    </Slider.Root>
  );
}
