import { isApp, type AppId, type IconName } from "./icons";

export type Item = {
  id: string;
  title: string;
  detail: string;
  location?: string;
  icon: IconName;
  badge?: AppId;
  source: string;
};

const app = (id: AppId, title: string): Item => ({
  id,
  title,
  detail: "Application",
  icon: id,
  source: "Applications",
});

const ITEMS: Item[] = [
  app("calendar", "Calendar"),
  app("notes", "Notes"),
  app("music", "Music"),
  app("photos", "Photos"),
  app("terminal", "Terminal"),
  app("preview", "Preview"),
  app("safari", "Safari"),
  app("mail", "Mail"),
  app("calculator", "Calculator"),
  { id: "f-portfolio", title: "Portfolio", detail: "Today, 9:34 AM", location: "Developer", icon: "folder", source: "Finder" },
  { id: "f-jukebox", title: "Jukebox", detail: "Yesterday, 6:12 PM", location: "Developer", icon: "folder", source: "Finder" },
  { id: "f-coursework", title: "Coursework", detail: "Nov 12, 2026", location: "Documents", icon: "folder", source: "Finder" },
  { id: "f-screenshots", title: "Screenshots", detail: "Today, 8:02 AM", location: "Desktop", icon: "folder", source: "Finder" },
  { id: "n-island", title: "Dynamic Island measurements", detail: "Note · Today, 9:41 AM", location: "iCloud", icon: "notes", source: "Notes" },
  { id: "n-jukebox", title: "Jukebox launch checklist", detail: "Note · Yesterday, 4:20 PM", location: "iCloud", icon: "notes", source: "Notes" },
  { id: "n-music", title: "Music theory notes", detail: "Note · Nov 9, 2026", location: "iCloud", icon: "notes", source: "Notes" },
  { id: "d-graphs", title: "Graphs and trees draft.md", detail: "Markdown · 12 KB · Today, 9:24 AM", location: "Coursework", icon: "document", source: "Finder" },
  { id: "d-case", title: "Portfolio case study.pdf", detail: "PDF document · 3.4 MB · Nov 3, 2026", location: "Portfolio", icon: "document", badge: "preview", source: "Preview" },
  { id: "i-render", title: "island-render.png", detail: "PNG image · 2.1 MB · Today, 9:37 AM", location: "Screenshots", icon: "image", badge: "preview", source: "Preview" },
  { id: "i-render-2", title: "island-search-render.png", detail: "PNG image · 1.8 MB · Today, 9:38 AM", location: "Screenshots", icon: "image", badge: "preview", source: "Preview" },
  { id: "i-cover", title: "Album cover study.png", detail: "PNG image · 840 KB · Oct 28, 2026", location: "Pictures", icon: "image", badge: "photos", source: "Photos" },
  { id: "m-island", title: "island-recording.mov", detail: "QuickTime movie · 48 MB · Today, 9:39 AM", location: "Screenshots", icon: "movie", source: "Finder" },
  { id: "m-island-2", title: "island-recording-final.mov", detail: "QuickTime movie · 31 MB · Today, 9:52 AM", location: "Screenshots", icon: "movie", source: "Finder" },
];

const MAX_RESULTS = 8;

function score(title: string, query: string) {
  const t = title.toLowerCase();
  if (t.startsWith(query)) return 0;
  if (t.split(/[\s._-]+/).some((word) => word.startsWith(query))) return 1;
  if (t.includes(query)) return 2;
  return null;
}

export function search(query: string, scope: string | null): Item[] {
  const q = query.trim().toLowerCase();
  const pool = scope ? ITEMS.filter((item) => item.source === scope) : ITEMS;
  if (!q) return scope ? pool.slice(0, MAX_RESULTS) : [];

  return pool
    .map((item) => ({ item, score: score(item.title, q) }))
    .filter((r): r is { item: Item; score: number } => r.score !== null)
    .sort((a, b) => a.score - b.score || a.item.title.length - b.item.title.length)
    .slice(0, MAX_RESULTS)
    .map((r) => r.item);
}

const SOURCE_APPS: Record<string, AppId> = {
  Finder: "finder",
  Preview: "preview",
  Notes: "notes",
  Photos: "photos",
};

export function openerOf(item: Item): AppId {
  if (isApp(item.icon)) return item.icon;
  return SOURCE_APPS[item.source] ?? "finder";
}

export function sourcesOf(results: Item[]) {
  return [...new Set(results.map((item) => item.source))];
}
