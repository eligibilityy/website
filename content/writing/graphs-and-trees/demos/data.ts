import raw from "./lastfm-snapshot.json";

export type SnapshotArtist = {
  name: string;
  plays: number;
  url: string | null;
  image: string | null;
  tags: string[];
};

export type SnapshotEdge = {
  source: string;
  target: string;
  weight: number;
  sharedTags: string[];
};

export type Snapshot = {
  generatedAt: string | null;
  source: string;
  period: string;
  artists: SnapshotArtist[];
  edges: SnapshotEdge[];
};

export function getSnapshot(): Snapshot {
  const snapshot = raw as Partial<Snapshot>;
  return {
    generatedAt: snapshot.generatedAt ?? null,
    source: snapshot.source ?? "last.fm",
    period: snapshot.period ?? "overall",
    artists: Array.isArray(snapshot.artists) ? snapshot.artists : [],
    edges: Array.isArray(snapshot.edges) ? snapshot.edges : [],
  };
}
