import type { Collection, Entry, EntryFile } from "@/content/types";

const MONTHS: Record<string, number> = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11,
};

function parseDate(dateStr?: string): number {
  if (!dateStr) return 0;

  const [month, day, year] = dateStr.trim().split(/\s+/);
  const monthIndex = MONTHS[month];
  const dayNum = Number(day);
  const yearNum = Number(year);

  if (
    monthIndex === undefined ||
    !Number.isInteger(dayNum) ||
    dayNum < 1 ||
    dayNum > 31 ||
    !Number.isInteger(yearNum)
  ) {
    return 0;
  }

  const timestamp = Date.UTC(yearNum, monthIndex, dayNum);
  const parsed = new Date(timestamp);

  if (parsed.getUTCMonth() !== monthIndex || parsed.getUTCDate() !== dayNum) {
    return 0;
  }

  return timestamp;
}

export function createCollection(
  files: Record<string, EntryFile>,
  options: Pick<Collection, "basePath" | "nextLabel">,
): Collection {
  const entries: Entry[] = Object.entries(files)
    .map(([slug, file]) => {
      if (!file.frontmatter?.title || !file.frontmatter.summary) {
        throw new Error(`${slug}/index.mdx needs a title and summary`);
      }
      return { ...file.frontmatter, slug, cover: file.cover };
    })
    .sort((a, b) => parseDate(b.date) - parseDate(a.date));

  return {
    ...options,
    entries,
    content: Object.fromEntries(
      Object.entries(files).map(([slug, file]) => [slug, file.default]),
    ),
    getEntry: (slug) => entries.find((entry) => entry.slug === slug),
    getNextEntry(slug) {
      if (entries.length < 2) return undefined;
      const index = entries.findIndex((entry) => entry.slug === slug);
      return entries[(index + 1) % entries.length];
    },
  };
}
