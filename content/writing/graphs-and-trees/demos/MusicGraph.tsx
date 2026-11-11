"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { getSnapshot, type SnapshotArtist, type SnapshotEdge } from "./data";
import {
  connectedComponents,
  dijkstra,
  edgeKey,
  kruskalSteps,
  maximumSpanningEdges,
  neighborsOf,
} from "./graph";
import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { Button } from "@base-ui/react/button";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowPathIcon,
  PauseIcon,
  PlayIcon,
} from "@heroicons/react/24/solid";

const WIDTH = 720;
const HEIGHT = 460;
const MAX_NODES = 48;

type SimNode = {
  name: string;
  plays: number;
  image: string | null;
  x: number;
  y: number;
  vx: number;
  vy: number;
};

export function MusicGraph() {
  const snapshot = getSnapshot();
  if (snapshot.artists.length === 0) return <EmptyGraph />;
  return (
    <Graph
      artists={snapshot.artists}
      edges={snapshot.edges}
      period={snapshot.period}
      generatedAt={snapshot.generatedAt}
    />
  );
}

function EmptyGraph() {
  return (
    <div className="rounded-[18px] border border-dashed border-gray-6 bg-gray-2 p-6 text-sm text-gray-11">
      No listening data yet. Run{" "}
      <code className="rounded-md bg-gray-3 px-1.5 py-0.5 font-mono text-[0.95em] text-gray-12">
        bun scripts/fetch-lastfm-snapshot.mjs
      </code>{" "}
      with <code className="font-mono text-gray-12">LASTFM_API_KEY</code> and{" "}
      <code className="font-mono text-gray-12">LASTFM_USERNAME</code> set to
      generate the snapshot this demo reads.
    </div>
  );
}

function Graph({
  artists,
  edges: allEdges,
  period,
  generatedAt,
}: {
  artists: SnapshotArtist[];
  edges: SnapshotEdge[];
  period: string;
  generatedAt: string | null;
}) {
  const nodes = useMemo(() => artists.slice(0, MAX_NODES), [artists]);
  const names = useMemo(() => new Set(nodes.map((a) => a.name)), [nodes]);
  const nameList = useMemo(() => nodes.map((a) => a.name), [nodes]);

  const [positions, setPositions] = useState<SimNode[] | null>(null);
  const [mode, setMode] = useState<"graph" | "tree">("graph");
  const [from, setFrom] = useState(nameList[0] ?? "");
  const [to, setTo] = useState(nameList[1] ?? "");
  const [hovered, setHovered] = useState<string | null>(null);
  const [cam, setCam] = useState({ x: 0, y: 0, w: WIDTH });
  const [selected, setSelected] = useState<string[]>([]);
  const [kruskalStep, setKruskalStep] = useState<number | null>(null);
  const [isPlayingKruskal, setIsPlayingKruskal] = useState(false);
  const [hoveredEdge, setHoveredEdge] = useState<SnapshotEdge | null>(null);
  const [weightThreshold, setWeightThreshold] = useState(0);
  const [detailsNode, setDetailsNode] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const graphId = useId();
  const dragRef = useRef<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);
  const justDraggedRef = useRef(false);
  const camH = (cam.w * HEIGHT) / WIDTH;

  const edges = useMemo(
    () =>
      allEdges.filter(
        (e) =>
          names.has(e.source) &&
          names.has(e.target) &&
          e.weight >= weightThreshold,
      ),
    [allEdges, names, weightThreshold],
  );

  useEffect(() => {
    const sim: SimNode[] = nodes.map((artist, i) => {
      const angle = (i / Math.max(nodes.length, 1)) * Math.PI * 2;
      return {
        name: artist.name,
        plays: artist.plays,
        image: artist.image,
        x: Math.cos(angle) * 380,
        y: Math.sin(angle) * 260,
        vx: 0,
        vy: 0,
      };
    });
    const byName = new Map(sim.map((n) => [n.name, n]));
    const REPULSION = 90000;
    const LINK = 0.02;
    const REST = 150;
    const GRAVITY = 0.012;
    let alpha = 1;
    let raf = 0;

    const tick = () => {
      for (let i = 0; i < sim.length; i++) {
        for (let j = i + 1; j < sim.length; j++) {
          const a = sim[i];
          const b = sim[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d2 = dx * dx + dy * dy + 900;
          const d = Math.sqrt(d2);
          const f = Math.min(REPULSION / d2, 8) * alpha;
          const ux = dx / d;
          const uy = dy / d;
          a.vx -= ux * f;
          a.vy -= uy * f;
          b.vx += ux * f;
          b.vy += uy * f;
        }
      }
      for (const edge of edges) {
        const a = byName.get(edge.source);
        const b = byName.get(edge.target);
        if (!a || !b) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        const f = ((d - REST) * LINK) / d;
        a.vx += dx * f * alpha;
        a.vy += dy * f * alpha;
        b.vx -= dx * f * alpha;
        b.vy -= dy * f * alpha;
      }
      for (const n of sim) {
        n.vx = (n.vx + (0 - n.x) * GRAVITY) * 0.8;
        n.vy = (n.vy + (0 - n.y) * GRAVITY) * 0.8;
        n.x += n.vx;
        n.y += n.vy;
      }
      alpha *= 0.972;
      setPositions(sim.map((n) => ({ ...n })));
      if (alpha > 0.015) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [nodes, edges]);

  // Wheel zoom needs a non-passive listener so the page doesn't scroll.
  // The <svg> only mounts once the simulation produces positions.
  const hasPositions = positions !== null;
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = svg.getBoundingClientRect();
      setCam((prev) => {
        const h = (prev.w * HEIGHT) / WIDTH;
        const px = ((e.clientX - rect.left) / rect.width) * prev.w + prev.x;
        const py = ((e.clientY - rect.top) / rect.height) * h + prev.y;
        const w = Math.min(
          Math.max(prev.w * Math.exp(e.deltaY * 0.0016), 80),
          WIDTH * 2,
        );
        const scale = w / prev.w;
        const nh = (w * HEIGHT) / WIDTH;
        return {
          w,
          x: Math.min(Math.max(px - (px - prev.x) * scale, -w), WIDTH),
          y: Math.min(Math.max(py - (py - prev.y) * scale, -nh), HEIGHT),
        };
      });
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [hasPositions]);

  function onPointerDown(e: ReactPointerEvent<SVGSVGElement>) {
    if (e.button !== 0) return;
    dragRef.current = {
      x: e.clientX,
      y: e.clientY,
      vx: cam.x,
      vy: cam.y,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    };
  }

  function onPointerMove(e: ReactPointerEvent<SVGSVGElement>) {
    const drag = dragRef.current;
    if (!drag) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > 5) {
      drag.moved = true;
      justDraggedRef.current = true;
    }

    if (drag.moved) {
      const rect = e.currentTarget.getBoundingClientRect();
      const dxWorld = ((e.clientX - drag.x) / rect.width) * cam.w;
      const dyWorld = ((e.clientY - drag.y) / rect.height) * camH;
      setCam((prev) => ({
        ...prev,
        x: Math.min(Math.max(drag.vx - dxWorld, -prev.w), WIDTH),
        y: Math.min(Math.max(drag.vy - dyWorld, -camH), HEIGHT),
      }));
    }
  }

  function onPointerUp() {
    dragRef.current = null;
    // Reset justDragged after a short delay to allow click to fire
    setTimeout(() => {
      justDraggedRef.current = false;
    }, 0);
  }

  const mst = useMemo(
    () =>
      new Set(
        maximumSpanningEdges(nameList, edges).map((e) =>
          edgeKey(e.source, e.target),
        ),
      ),
    [nameList, edges],
  );
  const isTree = mst.size === Math.max(nodes.length - 1, 0);

  const path = useMemo(
    () =>
      mode === "graph" && from && to && from !== to
        ? dijkstra(edges, from, to)
        : null,
    [mode, edges, from, to],
  );
  const pathNodes = useMemo(() => new Set(path?.path ?? []), [path]);
  const pathEdges = useMemo(() => {
    const route = path?.path ?? [];
    return new Set(route.slice(0, -1).map((n, i) => edgeKey(n, route[i + 1])));
  }, [path]);

  const hoverNeighbors = useMemo(
    () => (hovered ? neighborsOf(edges, hovered) : null),
    [edges, hovered],
  );

  const components = useMemo(
    () => connectedComponents(nameList, edges),
    [nameList, edges],
  );
  const componentCount = useMemo(
    () => new Set(components.values()).size,
    [components],
  );

  const kruskal = useMemo(
    () => kruskalSteps(nameList, edges),
    [nameList, edges],
  );
  const kruskalIndexByKey = useMemo(
    () =>
      new Map(
        kruskal.map((step, i) => [
          edgeKey(step.edge.source, step.edge.target),
          i,
        ]),
      ),
    [kruskal],
  );
  const maxKruskalStep = kruskal.length;

  // When Kruskal is stepped, compute which edge is currently highlighted
  const kruskalCurrentEdge = useMemo(() => {
    if (kruskalStep === null || kruskal.length === 0) return null;
    const step = kruskal[Math.min(kruskalStep, kruskal.length - 1)];
    return step?.edge ?? null;
  }, [kruskalStep, kruskal]);

  // Handle Kruskal animation playback
  useEffect(() => {
    if (!isPlayingKruskal) return;
    if (kruskalStep === null) return;
    if (kruskalStep >= maxKruskalStep - 1) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsPlayingKruskal(false);
      return;
    }
    const timeout = setTimeout(() => {
      setKruskalStep((prev) => (prev === null ? 0 : prev + 1));
    }, 150);
    return () => clearTimeout(timeout);
  }, [isPlayingKruskal, kruskalStep, maxKruskalStep]);

  const view = useMemo(() => {
    if (!positions) return null;
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const n of positions) {
      minX = Math.min(minX, n.x);
      maxX = Math.max(maxX, n.x);
      minY = Math.min(minY, n.y);
      maxY = Math.max(maxY, n.y);
    }
    const pad = 90;
    const spanX = Math.max(maxX - minX + pad * 2, 1);
    const spanY = Math.max(maxY - minY + pad * 2, 1);
    const scale = Math.min(WIDTH / spanX, HEIGHT / spanY);
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const project = (x: number, y: number) => ({
      x: WIDTH / 2 + (x - cx) * scale,
      y: HEIGHT / 2 + (y - cy) * scale,
    });
    const byName = new Map(positions.map((n) => [n.name, n]));
    return { project, byName };
  }, [positions]);

  const maxPlays = nodes[0]?.plays ?? 1;
  const maxWeight = useMemo(
    () => Math.max(...edges.map((e) => e.weight), 1),
    [edges],
  );
  const artistByName = useMemo(
    () => new Map(nodes.map((a) => [a.name, a])),
    [nodes],
  );

  const hoveredArtist = hovered ? artistByName.get(hovered) : undefined;
  const hoveredEdgeVisible =
    hoveredEdge !== null &&
    edges.some(
      (e) =>
        e.source === hoveredEdge.source && e.target === hoveredEdge.target,
    );

  // Color palette for components
  const componentColors = [
    "var(--bubble-blue)",
    "#f43f5e",
    "#8b5cf6",
    "#10b981",
    "#f59e0b",
    "#ec4899",
    "#06b6d4",
    "#84cc16",
  ];

  function getNodeColor(name: string): string {
    if (mode === "tree") return "var(--bubble-blue)";
    const compId = components.get(name) ?? 0;
    return componentColors[compId % componentColors.length];
  }

  return (
    <div className="flex flex-col gap-4 rounded-[18px] border border-gray-4 bg-gray-2 p-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <ToggleGroup
          aria-label="Graph view"
          value={[mode]}
          onValueChange={(value) => {
            if (value.length > 0) {
              const newMode = value[0] as "graph" | "tree";
              setMode(newMode);
              setKruskalStep(null);
              setIsPlayingKruskal(false);
              setSelected([]);
              setDetailsNode(null);
            }
          }}
          className="flex gap-px rounded-lg border border-gray-4 bg-gray-1 p-0.5 text-sm"
        >
          <Toggle
            value="graph"
            aria-label="Taste graph"
            className="rounded-md px-2.5 py-1 transition-colors duration-150 data-pressed:bg-white data-pressed:font-medium data-pressed:text-gray-12 data-pressed:shadow-sm data-unpressed:text-gray-11 data-unpressed:hover:text-gray-12"
          >
            Taste graph
          </Toggle>
          <Toggle
            value="tree"
            aria-label="Spanning tree"
            className="rounded-md px-2.5 py-1 transition-colors duration-150 data-pressed:bg-white data-pressed:font-medium data-pressed:text-gray-12 data-pressed:shadow-sm data-unpressed:text-gray-11 data-unpressed:hover:text-gray-12"
          >
            Spanning tree
          </Toggle>
        </ToggleGroup>
        {mode === "tree" && (
          <div className="flex items-center gap-1">
            <Button
              type="button"
              onClick={() => setKruskalStep(null)}
              disabled={kruskal.length === 0 || kruskalStep === null}
              className="rounded-md p-1 text-gray-11 hover:text-gray-12 data-disabled:opacity-50"
              aria-label="Reset"
            >
              <ArrowPathIcon className="size-4" />
            </Button>
            <Button
              type="button"
              onClick={() => {
                if (kruskalStep === null) {
                  setKruskalStep(0);
                } else {
                  setKruskalStep(Math.max(0, kruskalStep - 1));
                }
              }}
              disabled={kruskal.length === 0 || kruskalStep === 0}
              className="rounded-md p-1 text-gray-11 hover:text-gray-12 data-disabled:opacity-50"
              aria-label="Previous step"
            >
              <ArrowLeftIcon className="size-4" />
            </Button>
            <Button
              type="button"
              onClick={() => {
                if (kruskalStep === null) {
                  setKruskalStep(0);
                  setIsPlayingKruskal(true);
                } else {
                  setIsPlayingKruskal((p) => !p);
                }
              }}
              disabled={kruskal.length === 0}
              className="rounded-md p-1 text-gray-11 hover:text-gray-12 data-disabled:opacity-50"
              aria-label={isPlayingKruskal ? "Pause" : "Play"}
            >
              {isPlayingKruskal ? (
                <PauseIcon className="size-4" />
              ) : (
                <PlayIcon className="size-4" />
              )}
            </Button>
            <Button
              type="button"
              onClick={() => {
                if (kruskalStep === null) {
                  setKruskalStep(0);
                } else {
                  setKruskalStep((prev) =>
                    prev === null ? 0 : Math.min(prev + 1, kruskal.length - 1),
                  );
                }
              }}
              disabled={
                kruskal.length === 0 ||
                (kruskalStep !== null && kruskalStep >= kruskal.length - 1)
              }
              className="rounded-md p-1 text-gray-11 hover:text-gray-12 data-disabled:opacity-50"
              aria-label="Next step"
            >
              <ArrowRightIcon className="size-4" />
            </Button>
            {kruskalStep !== null && kruskal.length > 0 && (
              <span className="ml-1 text-xs text-gray-9">
                {Math.min(kruskalStep, kruskal.length - 1) + 1}/{maxKruskalStep}
              </span>
            )}
          </div>
        )}
        <span className="text-xs text-gray-9">
          {nodes.length} · {edges.length}
          {mode === "tree" && ` · ${isTree ? "tree" : "forest"} (${mst.size})`}
          {componentCount > 1 && ` · ${componentCount} components`}
        </span>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-9">Weight:</span>
          <input
            type="range"
            min="0"
            max={maxWeight}
            step="0.5"
            value={weightThreshold}
            onChange={(e) => {
              setWeightThreshold(parseFloat(e.target.value));
              setKruskalStep(null);
              setIsPlayingKruskal(false);
              setHoveredEdge(null);
            }}
            className="w-24"
          />
          <span className="text-xs text-gray-9">{weightThreshold.toFixed(1)}</span>
        </div>
        {generatedAt !== null && (
          <span className="ml-auto text-xs text-gray-9">
            {period} · {generatedAt.slice(0, 10)}
          </span>
        )}
      </div>

      <div className="relative">
        {view === null || positions === null ? (
          <div className="flex h-72 items-center justify-center text-sm text-gray-9">
            Laying out the graph…
          </div>
        ) : (
          <svg
            ref={svgRef}
            viewBox={`${cam.x} ${cam.y} ${cam.w} ${camH}`}
            className="h-auto w-full cursor-grab touch-none select-none active:cursor-grabbing"
            role="group"
            aria-label="Graph of your top Last.fm artists, connected by shared tags"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onDoubleClick={() => setCam({ x: 0, y: 0, w: WIDTH })}
          >
            <defs>
              {positions.map((n, i) => {
                const r = 10 + 14 * Math.sqrt(n.plays / maxPlays);
                return (
                  <clipPath key={n.name} id={`${graphId}-artist-${i}`}>
                    <circle cx={0} cy={0} r={r - 1.5} />
                  </clipPath>
                );
              })}
            </defs>

            {edges.map((edge) => {
              const a = view.byName.get(edge.source);
              const b = view.byName.get(edge.target);
              if (!a || !b) return null;
              const pa = view.project(a.x, a.y);
              const pb = view.project(b.x, b.y);
              const key = edgeKey(edge.source, edge.target);
              const touchesHover =
                hovered !== null &&
                (edge.source === hovered || edge.target === hovered);
              const isHoveredEdge =
                hoveredEdge !== null &&
                hoveredEdge.source === edge.source &&
                hoveredEdge.target === edge.target;
              const onPath = pathEdges.has(key);

              let stroke = "var(--color-gray-8)";
              let width = 0.8 + 2 * (edge.weight / maxWeight);
              let opacity = mode === "tree" && !mst.has(key) ? 0.15 : 0.6;
              if (hovered !== null && !touchesHover) opacity *= 0.2;
              if (isHoveredEdge) {
                stroke = "var(--bubble-blue)";
                width = Math.max(width, 2.5);
                opacity = 1;
              }
              if (path !== null) {
                if (onPath) {
                  stroke = "var(--bubble-blue)";
                  width = 2.6;
                  opacity = 1;
                } else {
                  opacity = Math.min(opacity, 0.12);
                }
              }

              // Kruskal step-through overrides
              if (mode === "tree" && kruskalStep !== null) {
                const stepIndex = kruskalIndexByKey.get(key) ?? -1;
                if (stepIndex === -1 || stepIndex > kruskalStep) {
                  opacity = 0;
                } else {
                  const step = kruskal[stepIndex];
                  if (!step.accepted) {
                    stroke = "#ef4444";
                    opacity = 0.6;
                  } else {
                    stroke = "var(--bubble-blue)";
                    opacity = 1;
                  }
                }
                if (
                  kruskalCurrentEdge &&
                  edge.source === kruskalCurrentEdge.source &&
                  edge.target === kruskalCurrentEdge.target
                ) {
                  width = 3;
                  opacity = 1;
                }
              }

              return (
                <line
                  key={key}
                  x1={pa.x}
                  y1={pa.y}
                  x2={pb.x}
                  y2={pb.y}
                  stroke={stroke}
                  strokeWidth={width}
                  strokeOpacity={opacity}
                  onMouseEnter={() => setHoveredEdge(edge)}
                  onMouseLeave={() => setHoveredEdge(null)}
                  className="cursor-pointer"
                />
              );
            })}

            {positions.map((n, i) => {
              const p = view.project(n.x, n.y);
              const r = 10 + 14 * Math.sqrt(n.plays / maxPlays);
              const active =
                hovered === n.name ||
                (pathNodes.size > 0 && pathNodes.has(n.name));
              const dimmed =
                hovered !== null &&
                hovered !== n.name &&
                !hoverNeighbors?.has(n.name);
              const isSelected = mode === "graph" && selected.includes(n.name);
              const nodeColor = getNodeColor(n.name);

              function activateNode() {
                if (mode === "tree") return;
                if (detailsNode === n.name) {
                  setDetailsNode(null);
                  return;
                }
                setDetailsNode(n.name);
                if (selected.length === 0) {
                  setSelected([n.name]);
                } else if (selected.length === 1) {
                  if (selected[0] !== n.name) {
                    setSelected([selected[0], n.name]);
                    setFrom(selected[0]);
                    setTo(n.name);
                  } else {
                    setSelected([]);
                  }
                } else {
                  setSelected([n.name]);
                }
              }

              function handleNodeClick(e: React.MouseEvent) {
                e.stopPropagation();
                if (justDraggedRef.current) return;
                activateNode();
              }

              function handleNodeKeyDown(e: React.KeyboardEvent) {
                if (e.key !== "Enter" && e.key !== " ") return;
                e.preventDefault();
                e.stopPropagation();
                activateNode();
              }

              return (
                <g
                  key={n.name}
                  data-node-name={n.name}
                  transform={`translate(${p.x} ${p.y})`}
                  opacity={dimmed ? 0.3 : 1}
                  onMouseEnter={() => setHovered(n.name)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={handleNodeClick}
                  onKeyDown={handleNodeKeyDown}
                  role={mode === "graph" ? "button" : undefined}
                  tabIndex={mode === "graph" ? 0 : undefined}
                  aria-label={mode === "graph" ? n.name : undefined}
                  className="cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--bubble-blue)]"
                >
                  <circle
                    r={r}
                    fill="#fff"
                    stroke={
                      isSelected
                        ? nodeColor
                        : active
                          ? "var(--bubble-blue)"
                          : "var(--color-gray-7)"
                    }
                    strokeWidth={isSelected ? 3 : active ? 2.5 : 1.2}
                  />
                  {n.image !== null && (
                    <image
                      href={n.image}
                      x={-r + 1.5}
                      y={-r + 1.5}
                      width={2 * (r - 1.5)}
                      height={2 * (r - 1.5)}
                      preserveAspectRatio="xMidYMid slice"
                      clipPath={`url(#${graphId}-artist-${i})`}
                    />
                  )}
                  <text
                    y={r + 13}
                    textAnchor="middle"
                    fontSize="11"
                    fill={isSelected ? nodeColor : "var(--color-gray-11)"}
                    stroke="#fff"
                    strokeWidth="3.5"
                    style={{ paintOrder: "stroke" }}
                    className="pointer-events-none select-none"
                  >
                    {n.name}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
        {hoveredEdgeVisible && hoveredEdge && (
          <div className="pointer-events-none absolute bottom-2 left-2 rounded-lg border border-gray-4 bg-white px-3 py-2 text-xs shadow-sm">
            <div className="font-medium text-gray-12">
              {hoveredEdge.source} ↔ {hoveredEdge.target}
            </div>
            <div className="text-gray-9">weight {hoveredEdge.weight.toFixed(1)}</div>
            {hoveredEdge.sharedTags && hoveredEdge.sharedTags.length > 0 && (
              <div className="mt-1 text-gray-11">
                {hoveredEdge.sharedTags.slice(0, 5).join(", ")}
                {hoveredEdge.sharedTags.length > 5 ? "..." : ""}
              </div>
            )}
          </div>
        )}
      </div>

      {mode === "graph" && (
        <div className="space-y-2">
          <div className="flex flex-col gap-2 text-sm sm:flex-row sm:items-center sm:gap-3">
            <span className="shrink-0 text-gray-11">Shortest path:</span>
            <select
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-gray-4 bg-white px-2 py-1.5 text-sm text-gray-12"
              aria-label="Path start artist"
            >
              {nameList.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
            <ArrowRightIcon className="size-4 shrink-0 text-gray-9" />
            <select
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-gray-4 bg-white px-2 py-1.5 text-sm text-gray-12"
              aria-label="Path end artist"
            >
              {nameList.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <span className="min-w-0 text-xs text-gray-11 sm:max-w-56">
            {from === to ? (
              "pick two different artists"
            ) : path === null ? (
              <span className="text-gray-9">no path.</span>
            ) : (
              <span title={path.path.join(" → ")} className="block truncate">
                {path.path.join(" → ")}
              </span>
            )}
          </span>
        </div>
      )}

      {hovered !== null && detailsNode === null && (
        <div className="rounded-lg border border-gray-4 bg-gray-1 p-3 text-sm">
          <div className="mb-2 font-medium text-gray-12">
            {hoveredArtist?.name} ⋅ Adjacency list
          </div>
          <div className="flex flex-wrap gap-2">
            {edges
              .filter((e) => e.source === hovered || e.target === hovered)
              .sort((a, b) => b.weight - a.weight)
              .map((e) => {
                const neighbor = e.source === hovered ? e.target : e.source;
                return (
                  <div
                    key={neighbor}
                    className="flex items-center gap-2 rounded-md border border-gray-4 bg-white px-2 py-1"
                  >
                    <span className="text-gray-12">{neighbor}</span>
                    <span className="text-xs text-gray-9">
                      weight {e.weight.toFixed(1)}
                    </span>
                    {e.sharedTags && e.sharedTags.length > 0 && (
                      <span className="text-xs text-gray-9">
                        ({e.sharedTags.slice(0, 3).join(", ")}
                        {e.sharedTags.length > 3 ? "..." : ""})
                      </span>
                    )}
                  </div>
                );
              })}
            {edges.filter((e) => e.source === hovered || e.target === hovered)
              .length === 0 && (
              <span className="text-gray-9">
                no connections (isolated vertex)
              </span>
            )}
          </div>
        </div>
      )}

      {detailsNode !== null && (
        <div className="rounded-lg border border-gray-4 bg-gray-1 p-4 text-sm">
          <div className="mb-3 flex items-start justify-between">
            <div>
              <div className="font-medium text-gray-12">
                {artistByName.get(detailsNode)?.name}
              </div>
              <div className="text-xs text-gray-9">
                {artistByName.get(detailsNode)?.plays.toLocaleString()} plays
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDetailsNode(null)}
              className="text-gray-9 hover:text-gray-12"
              aria-label="Close details"
            >
              ×
            </button>
          </div>
          <div className="mb-3">
            <div className="mb-1 text-xs font-medium text-gray-11">Tags</div>
            <div className="flex flex-wrap gap-1">
              {artistByName.get(detailsNode)?.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-gray-3 px-2 py-0.5 text-xs text-gray-11"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-1 text-xs font-medium text-gray-11">
              Connections ({edges.filter((e) => e.source === detailsNode || e.target === detailsNode).length})
            </div>
            <div className="flex flex-wrap gap-2">
              {edges
                .filter((e) => e.source === detailsNode || e.target === detailsNode)
                .sort((a, b) => b.weight - a.weight)
                .map((e) => {
                  const neighbor = e.source === detailsNode ? e.target : e.source;
                  return (
                    <div
                      key={neighbor}
                      className="flex items-center gap-2 rounded-md border border-gray-4 bg-white px-2 py-1"
                    >
                      <span className="text-gray-12">{neighbor}</span>
                      <span className="text-xs text-gray-9">
                        {e.weight.toFixed(1)}
                      </span>
                    </div>
                  );
                })}
              {edges.filter((e) => e.source === detailsNode || e.target === detailsNode)
                .length === 0 && (
                <span className="text-gray-9">no connections</span>
              )}
            </div>
          </div>
        </div>
      )}

      <p className="text-xs text-gray-9">
        {mode === "tree" && kruskalStep !== null && kruskal.length > 0
          ? (() => {
              const step =
                kruskal[Math.min(kruskalStep, kruskal.length - 1)];
              const acceptedCount = kruskal
                .slice(0, Math.min(kruskalStep + 1, kruskal.length))
                .filter((s) => s.accepted).length;
              if (step.accepted) {
                return `+ ${step.edge.source} ↔ ${step.edge.target} · ${acceptedCount}`;
              } else {
                return `✕ ${step.edge.source} ↔ ${step.edge.target} (cycle) · ${acceptedCount}`;
              }
            })()
          : mode === "tree" && edges.length === 0
            ? "no edges at this weight threshold"
            : detailsNode !== null
            ? `${artistByName.get(detailsNode)?.name} · click again to close`
            : hoveredArtist !== undefined
              ? `${hoveredArtist.name} · ${hoveredArtist.plays.toLocaleString()} plays`
              : mode === "tree"
                ? "Kruskal: strongest edges that never form a cycle"
                : "Click node for details · click two for path · hover edge for tags"}
      </p>
    </div>
  );
}
