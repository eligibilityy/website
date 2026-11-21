"use client";

import { useState, useSyncExternalStore } from "react";
import { Calligraph } from "calligraph";

const PLACE = "Lipa, PH";
const MY_OFFSET_MINUTES = 8 * 60;

const clock = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Manila",
});

function subscribe(onChange: () => void) {
  const id = setInterval(onChange, 1000);
  return () => clearInterval(id);
}

function getMinute() {
  return Math.floor(Date.now() / 60_000);
}

function getServerMinute() {
  return null;
}

function describeGap() {
  const theirOffset = -new Date().getTimezoneOffset();
  const hours = (MY_OFFSET_MINUTES - theirOffset) / 60;
  if (hours === 0) return "Same time as you!";
  const amount = Math.abs(hours);
  const unit = amount === 1 ? "hour" : "hours";
  return `${amount} ${unit} ${hours > 0 ? "ahead of" : "behind"} you!`;
}

export function LocalTime() {
  const minute = useSyncExternalStore(subscribe, getMinute, getServerMinute);
  const [gap, setGap] = useState<string | null>(null);

  const label =
    minute === null
      ? PLACE
      : (gap ?? `${clock.format(minute * 60_000)} in ${PLACE}`);

  return (
    <button
      type="button"
      onClick={() => setGap(gap ? null : describeGap())}
      className="block text-left text-gray-9 transition-colors duration-150 ease-out hover:text-gray-11"
    >
      <Calligraph
        aria-live="polite"
        drift={{ x: 0, y: 6 }}
        trend={1}
        stagger={0.04}
      >
        {label}
      </Calligraph>
    </button>
  );
}
