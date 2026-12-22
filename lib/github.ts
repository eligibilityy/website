import { cache } from "react";
import {
  createCalendar,
  type Calendar,
  type Day,
  type Level,
} from "@/content/showcase/lab/demos/presents/data";

const USERNAME = /^[a-z\d][a-z\d_-]{0,38}$/i;

const DAY_MS = 24 * 60 * 60 * 1000;

const isLevel = (value: number): value is Level =>
  Number.isInteger(value) && value >= 0 && value <= 4;

function isComplete(days: Day[]) {
  return (
    days.length > 0 &&
    days[0].date.getUTCDay() === 0 &&
    days.every(
      ({ date }, i) => date.getTime() === days[0].date.getTime() + i * DAY_MS,
    )
  );
}

const attribute = (tag: string, name: string) =>
  tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];

function parseDays(html: string): Day[] | null {
  const counts = new Map<string, number>();
  for (const [, id, count] of html.matchAll(
    /<tool-tip[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contribution/g,
  ))
    counts.set(id, count === "No" ? 0 : Number(count.replaceAll(",", "")));

  const days: Omit<Day, "index">[] = [];
  for (const [tag] of html.matchAll(
    /<td[^>]*ContributionCalendar-day[^>]*>/g,
  )) {
    const date = attribute(tag, "data-date");
    const count = counts.get(attribute(tag, "id") ?? "");
    const level = Number(attribute(tag, "data-level"));
    if (!date || count === undefined || !isLevel(level)) return null;
    days.push({ date: new Date(date), count, level });
  }

  const sorted = days
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .map((day, index) => ({ ...day, index }));
  return isComplete(sorted) ? sorted : null;
}

function requestContributions(username: string, options: RequestInit) {
  return fetch(
    `https://github.com/users/${username.toLowerCase()}/contributions`,
    { ...options, signal: AbortSignal.timeout(8000) },
  );
}

export const avatarUrl = (username: string, size: number) =>
  `https://github.com/${username}.png?size=${size}`;

export const getContributions = cache(
  async (username: string): Promise<Calendar | null> => {
    if (!USERNAME.test(username)) return null;

    const attempts: RequestInit[] = [
      { next: { revalidate: 3600 } },
      { cache: "no-store" },
    ];
    for (const options of attempts) {
      const response = await requestContributions(username, options);
      if (response.status === 404) return null;
      if (!response.ok) throw new Error(`GitHub responded ${response.status}`);

      const days = parseDays(await response.text());
      if (days) return createCalendar(days);
    }
    throw new Error("GitHub sent incomplete contribution data");
  },
);
