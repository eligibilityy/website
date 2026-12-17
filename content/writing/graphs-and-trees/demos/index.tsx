import { getSnapshot } from "./data";
import { GraphView } from "./GraphView";
import { layoutGraph } from "./layout";

export function MusicGraph() {
  const snapshot = getSnapshot();
  if (snapshot.artists.length === 0) return <EmptyGraph />;

  const artists = snapshot.artists;
  const names = new Set(artists.map((a) => a.name));
  const edges = snapshot.edges.filter(
    (e) => names.has(e.source) && names.has(e.target),
  );

  return (
    <GraphView
      artists={artists}
      edges={edges}
      positions={layoutGraph(artists, edges)}
      period={snapshot.period}
      generatedAt={snapshot.generatedAt}
    />
  );
}

function EmptyGraph() {
  return (
    <div className="rounded-lg border border-dashed border-gray-6 bg-gray-2 p-6 text-sm text-gray-11">
      No listening data yet. Run{" "}
      <code className="rounded-md bg-gray-3 px-1.5 py-0.5 font-mono text-[0.93em] text-gray-12">
        bun scripts/fetch-lastfm-snapshot.mjs
      </code>{" "}
      with <code className="font-mono text-[0.93em] text-gray-12">LASTFM_API_KEY</code> and{" "}
      <code className="font-mono text-[0.93em] text-gray-12">LASTFM_USERNAME</code> set to
      generate the snapshot this demo reads.
    </div>
  );
}
