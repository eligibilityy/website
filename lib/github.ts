import { cache } from "react";
import {
  createCalendar,
  type Calendar,
  type Day,
  type Level,
} from "@/content/showcase/lab/demos/presents/data";

const USERNAME = /^[a-z\d][a-z\d_-]{0,38}$/i;

const attribute = (tag: string, name: string) =>
  tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];

function parseDays(html: string): Day[] {
  const counts = new Map<string, number>();
  for (const [, id, count] of html.matchAll(
    /<tool-tip[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contribution/g,
  ))
    counts.set(id, count === "No" ? 0 : Number(count.replaceAll(",", "")));

  return [...html.matchAll(/<td[^>]*ContributionCalendar-day[^>]*>/g)]
    .map(([tag]) => {
      const date = attribute(tag, "data-date");
      const count = counts.get(attribute(tag, "id") ?? "");
      if (!date || count === undefined)
        throw new Error("GitHub's contribution markup has changed");
      return {
        date: new Date(date),
        count,
        level: Number(attribute(tag, "data-level")) as Level,
      };
    })
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .map((day, index) => ({ ...day, index }));
}

export const avatarUrl = (username: string, size: number) =>
  `https://github.com/${username}.png?size=${size}`;

export const getContributions = cache(
  async (username: string): Promise<Calendar | null> => {
    if (!USERNAME.test(username)) return null;

    const response = await fetch(
      `https://github.com/users/${username.toLowerCase()}/contributions`,
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) },
    );
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`GitHub responded ${response.status}`);

    const days = parseDays(await response.text());
    if (days.length === 0)
      throw new Error("GitHub's contribution markup has changed");
    return createCalendar(days);
  },
);
