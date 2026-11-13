import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const API = "https://ws.audioscrobbler.com/2.0/";
const OUT = fileURLToPath(
  new URL(
    "../content/writing/graphs-and-trees/demos/lastfm-snapshot.json",
    import.meta.url,
  ),
);

const apiKey = process.env.LASTFM_API_KEY;
const username = process.env.LASTFM_USERNAME;
const period = process.env.LASTFM_PERIOD ?? "overall";

function positiveInt(value, fallback) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

const artistLimit = positiveInt(process.env.LASTFM_ARTIST_LIMIT, 50);
const tagLimit = positiveInt(process.env.LASTFM_TAG_LIMIT, 8);
const edgesPerArtist = positiveInt(process.env.LASTFM_EDGES_PER_ARTIST, 3);
const maxEdges = positiveInt(process.env.LASTFM_MAX_EDGES, 160);

if (!apiKey || !username) {
  console.error(
    "Set LASTFM_API_KEY (from https://www.last.fm/api/account) and LASTFM_USERNAME first.",
  );
  process.exit(1);
}

async function lastfm(method, params = {}) {
  const url = new URL(API);
  url.search = new URLSearchParams({
    method,
    api_key: apiKey,
    format: "json",
    ...params,
  }).toString();
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${method}: HTTP ${res.status}`);
  const data = await res.json();
  if (data.error) throw new Error(`${method}: ${data.message}`);
  return data;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const tagKey = (name) =>
  name.toLowerCase().replaceAll("&", "n").replace(/[^a-z0-9]/g, "");

const IGNORED_TAGS = new Set(
  [
    "seen live", "favorites", "favourites", "favorite", "albums i own",
    "american", "british", "canadian", "australian", "korean", "japanese",
    "usa", "uk", "male vocalists", "female vocalists",
  ].map(tagKey),
);

const artistKey = (name) =>
  name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replaceAll("$", "s")
    .replace(/[^a-z0-9]/g, "");

async function deezerImage(name) {
  const url = new URL("https://api.deezer.com/search/artist");
  url.search = new URLSearchParams({
    q: name.replaceAll("$", "s"),
    limit: "5",
  }).toString();
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const hits = (await res.json()).data ?? [];
    const hit = hits.find((h) => artistKey(h.name) === artistKey(name));
    return hit?.picture_medium ?? null;
  } catch {
    return null;
  }
}

console.log(`Fetching top ${artistLimit} artists for ${username} (${period})…`);
const topArtists = await lastfm("user.getTopArtists", {
  user: username,
  period,
  limit: String(artistLimit),
});
const rawArtists = topArtists.topartists?.artist ?? [];

const artists = [];
const tagMaps = new Map(); // artist name -> Map(tagKey -> { name, weight })

for (const [i, a] of rawArtists.entries()) {
  const name = a.name;
  const tagsData = await lastfm("artist.getTopTags", {
    artist: name,
    limit: String(tagLimit * 2),
  });
  const tags = new Map();
  for (const t of tagsData.toptags?.tag ?? []) {
    const key = tagKey(t.name);
    const weight = Number(t.count ?? t.weight) || 0;
    if (!key || IGNORED_TAGS.has(key) || weight <= 0) continue;
    if ((tags.get(key)?.weight ?? -1) < weight) tags.set(key, { name: t.name, weight });
    if (tags.size === tagLimit) break;
  }
  tagMaps.set(name, tags);

  artists.push({
    name,
    plays: Number.parseInt(a.playcount, 10) || 0,
    url: a.url || null,
    image: await deezerImage(name),
    tags: [...tags.values()].map((t) => t.name),
  });

  process.stdout.write(`\r  tags ${i + 1}/${rawArtists.length}: ${name}`);
  await sleep(220); // stay under Last.fm's ~5 req/sec limit
}
console.log();

const candidates = [];
for (let i = 0; i < artists.length; i++) {
  for (let j = i + 1; j < artists.length; j++) {
    const a = tagMaps.get(artists[i].name);
    const b = tagMaps.get(artists[j].name);
    if (!a || !b) continue;
    let min = 0;
    let max = 0;
    const shared = [];
    for (const key of new Set([...a.keys(), ...b.keys()])) {
      const wa = a.get(key)?.weight ?? 0;
      const wb = b.get(key)?.weight ?? 0;
      min += Math.min(wa, wb);
      max += Math.max(wa, wb);
      if (wa > 0 && wb > 0) {
        shared.push({ name: a.get(key).name, w: Math.min(wa, wb) });
      }
    }
    if (min <= 0 || max <= 0) continue;
    shared.sort((x, y) => y.w - x.w);
    candidates.push({
      source: artists[i].name,
      target: artists[j].name,
      weight: Math.round((min / max) * 1000) / 1000,
      sharedTags: shared.slice(0, 5).map((t) => t.name),
    });
  }
}

const perArtist = new Map();
for (const edge of candidates) {
  for (const name of [edge.source, edge.target]) {
    const list = perArtist.get(name) ?? [];
    list.push(edge);
    perArtist.set(name, list);
  }
}
const keep = new Set();
for (const list of perArtist.values()) {
  list.sort((a, b) => b.weight - a.weight);
  for (const edge of list.slice(0, edgesPerArtist)) {
    keep.add(edge);
  }
}
const edges = candidates
  .filter((e) => keep.has(e))
  .sort((a, b) => b.weight - a.weight)
  .slice(0, maxEdges);

const snapshot = {
  generatedAt: new Date().toISOString(),
  source: "last.fm",
  period,
  artists,
  edges,
};

await mkdir(dirname(OUT), { recursive: true });
await writeFile(OUT, JSON.stringify(snapshot, null, 2) + "\n");
console.log(
  `Wrote ${artists.length} artists and ${edges.length} edges to ${OUT}`,
);
