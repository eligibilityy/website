import { ImageResponse } from "next/og";
import { CellArt, levels } from "@/content/showcase/lab/demos/presents/art";
import type { Calendar } from "@/content/showcase/lab/demos/presents/data";
import {
  CELL,
  HEIGHT,
  PAD,
  TOP,
  cellX,
  cellY,
  graphWidth,
} from "@/content/showcase/lab/demos/presents/geometry";
import { avatarUrl, getContributions } from "@/lib/github";

const GRAPH_WIDTH = 1104;

async function drawGraph({ days }: Calendar) {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const width = graphWidth(days.length);
  const top = TOP - PAD;
  const height = HEIGHT - top;
  const scale = GRAPH_WIDTH / width;

  const svg = renderToStaticMarkup(
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width * scale}
      height={height * scale}
      viewBox={`0 ${top} ${width} ${height}`}
    >
      {levels.map((level) => (
        <symbol key={level} id={`level-${level}`} viewBox="0 0 12 12">
          <CellArt level={level} />
        </symbol>
      ))}
      {days.map(({ index, level }) => (
        <use
          key={index}
          href={`#level-${level}`}
          x={cellX(index)}
          y={cellY(index)}
          width={CELL}
          height={CELL}
        />
      ))}
    </svg>,
  ).replaceAll("var(--gray-3)", "#222222");

  return {
    src: `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`,
    height: height * scale,
  };
}

async function loadAvatar(username: string) {
  try {
    const response = await fetch(avatarUrl(username, 240), {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    });
    const type = response.headers.get("content-type") ?? "";
    if (!response.ok || !/^image\/(png|jpeg|gif)/.test(type)) return null;
    const bytes = Buffer.from(await response.arrayBuffer());
    return `data:${type};base64,${bytes.toString("base64")}`;
  } catch {
    return null;
  }
}

export async function GET(
  _request: Request,
  { params }: RouteContext<"/presents/[username]/card.png">,
) {
  const { username } = await params;
  const calendar = await getContributions(username).catch(() => undefined);
  if (calendar === undefined)
    return new Response("Couldn't reach GitHub", { status: 502 });
  if (calendar === null) return new Response("Not found", { status: 404 });

  const [graph, avatar] = await Promise.all([
    drawGraph(calendar),
    loadAvatar(username),
  ]);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 48,
        background: "#111111",
        color: "#b4b4b4",
        fontSize: 32,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 32,
          marginBottom: 56,
        }}
      >
        {avatar && (
          <img
            alt=""
            src={avatar}
            width={120}
            height={120}
            style={{ borderRadius: 60 }}
          />
        )}
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ color: "#eeeeee", fontSize: 56, lineHeight: 1.2 }}>
            {`${username}’s year in presents`}
          </div>
          <div style={{ marginTop: 8 }}>
            {`${calendar.total.toLocaleString("en-US")} contributions in the last year`}
          </div>
        </div>
      </div>
      <img alt="" src={graph.src} width={GRAPH_WIDTH} height={graph.height} />
    </div>,
    {
      width: 1200,
      height: 630,
      headers: { "Cache-Control": "public, max-age=3600, s-maxage=3600" },
    },
  );
}
