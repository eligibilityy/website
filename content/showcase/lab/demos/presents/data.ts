export type Level = 0 | 1 | 2 | 3 | 4;
export type Day = { index: number; date: Date; count: number; level: Level };

const DAY_MS = 24 * 60 * 60 * 1000;
const FIRST_SUNDAY = Date.UTC(2025, 11, 21);
const LAST_DAY = Date.UTC(2026, 11, 22);

function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

function toLevel(count: number): Level {
  if (count === 0) return 0;
  if (count < 4) return 1;
  if (count < 8) return 2;
  if (count < 13) return 3;
  return 4;
}

function createSampleDays(): Day[] {
  const random = createRandom(24);
  const length = (LAST_DAY - FIRST_SUNDAY) / DAY_MS + 1;
  let energy = 0.5;

  return Array.from({ length }, (_, index) => {
    const date = new Date(FIRST_SUNDAY + index * DAY_MS);
    const weekend = index % 7 === 0 || index % 7 === 6;
    if (index % 7 === 0) energy = 0.25 + random() * 0.75;

    const active = random() < (weekend ? 0.35 : 0.8) * (0.4 + energy * 0.7);
    const count = active ? 1 + Math.floor(random() ** 1.8 * 19 * energy) : 0;
    return { index, date, count, level: toLevel(count) };
  });
}

const shortDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

export const formatDate = (date: Date) => shortDate.format(date);

export const countLabel = (count: number) =>
  count === 1 ? "contribution" : "contributions";

export function describeDay({ count, date }: Day) {
  if (count === 0) return `Nothing on ${formatDate(date)}`;
  return `${count} ${countLabel(count)} on ${formatDate(date)}`;
}

const monthName = new Intl.DateTimeFormat("en-US", {
  month: "short",
  timeZone: "UTC",
});

export type Calendar = {
  days: Day[];
  months: { week: number; label: string }[];
  total: number;
};

export function createCalendar(days: Day[]): Calendar {
  return {
    days,
    months: days
      .filter(({ index, date }) => index % 7 === 0 && date.getUTCDate() <= 7)
      .map(({ index, date }) => ({
        week: index / 7,
        label: monthName.format(date),
      })),
    total: days.reduce((sum, day) => sum + day.count, 0),
  };
}

export const sampleCalendar = createCalendar(createSampleDays());
