"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import type { SnapshotArtist, SnapshotEdge } from "./data";
import { HEIGHT, WIDTH, nodeRadius, type Point } from "./layout";
import {
  connectedComponents,
  dijkstra,
  edgeKey,
  forestAfter,
  kruskalSteps,
  maximumSpanningEdges,
  neighborsOf,
} from "./graph";
import { ArtistCombobox, ModeTabs, WeightSlider, type Mode } from "./controls";
import { Button } from "@base-ui/react/button";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowPathIcon,
  ArrowsPointingInIcon,
  MinusIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
} from "@heroicons/react/24/solid";

type Camera = { x: number; y: number; w: number };

const HOME: Camera = { x: 0, y: 0, w: WIDTH };

const LABELLED_BY_DEFAULT = 15;

const clamp = (v: number, min: number, max: number) =>
  Math.min(Math.max(v, min), max);

function zoomCamera(prev: Camera, fx: number, fy: number, factor: number) {
  const h = (prev.w * HEIGHT) / WIDTH;
  const px = prev.x + fx * prev.w;
  const py = prev.y + fy * h;
  const w = clamp(prev.w * factor, 80, WIDTH * 2);
  const scale = w / prev.w;
  const nh = (w * HEIGHT) / WIDTH;
  return {
    w,
    x: clamp(px - (px - prev.x) * scale, -w, WIDTH),
    y: clamp(py - (py - prev.y) * scale, -nh, HEIGHT),
  };
}

export function GraphView({
  artists: nodes,
  edges: allEdges,
  positions,
  period,
  generatedAt,
}: {
  artists: SnapshotArtist[];
  edges: SnapshotEdge[];
  positions: Record<string, Point>;
  period: string;
  generatedAt: string | null;
}) {
  const nameList = useMemo(() => nodes.map((a) => a.name), [nodes]);

  const [mode, setMode] = useState<Mode>("graph");
  const [from, setFrom] = useState<string | null>(null);
  const [to, setTo] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [cam, setCam] = useState<Camera>(HOME);
  const [zoomHint, setZoomHint] = useState(false);
  const [kruskalStep, setKruskalStep] = useState<number | null>(null);
  const [isPlayingKruskal, setIsPlayingKruskal] = useState(false);
  const [hoveredEdge, setHoveredEdge] = useState<SnapshotEdge | null>(null);
  const [weightThreshold, setWeightThreshold] = useState(0);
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
    () => allEdges.filter((e) => e.weight >= weightThreshold),
    [allEdges, weightThreshold],
  );

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    let hintTimer: ReturnType<typeof setTimeout> | undefined;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) {
        setZoomHint(true);
        clearTimeout(hintTimer);
        hintTimer = setTimeout(() => setZoomHint(false), 1200);
        return;
      }
      e.preventDefault();
      setZoomHint(false);
      const rect = svg.getBoundingClientRect();
      setCam((prev) =>
        zoomCamera(
          prev,
          (e.clientX - rect.left) / rect.width,
          (e.clientY - rect.top) / rect.height,
          Math.exp(e.deltaY * 0.0016),
        ),
      );
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      svg.removeEventListener("wheel", onWheel);
      clearTimeout(hintTimer);
    };
  }, []);

  function onPointerDown(e: ReactPointerEvent<SVGSVGElement>) {
    if (e.button !== 0 || e.pointerType === "touch") return;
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

    if (!drag.moved && distance > 5) {
      drag.moved = true;
      justDraggedRef.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }

    if (drag.moved) {
      const rect = e.currentTarget.getBoundingClientRect();
      const dxWorld = ((e.clientX - drag.x) / rect.width) * cam.w;
      const dyWorld = ((e.clientY - drag.y) / rect.height) * camH;
      setCam((prev) => ({
        ...prev,
        x: clamp(drag.vx - dxWorld, -prev.w, WIDTH),
        y: clamp(drag.vy - dyWorld, -(prev.w * HEIGHT) / WIDTH, HEIGHT),
      }));
    }
  }

  function onPointerUp() {
    dragRef.current = null;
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

  const forest = useMemo(
    () =>
      mode === "tree"
        ? forestAfter(nameList, kruskal, kruskalStep ?? kruskal.length - 1)
        : null,
    [mode, nameList, kruskal, kruskalStep],
  );
  const indexByName = useMemo(
    () => new Map(nameList.map((name, i) => [name, i])),
    [nameList],
  );
  function treeColor(name: string): string | null {
    const tree = forest?.get(name);
    if (!tree || tree.size < 2) return null; // a lone vertex isn't a tree yet
    const hue = ((indexByName.get(tree.root) ?? 0) * 137.508) % 360;
    return `hsl(${hue.toFixed(1)} 70% 62%)`;
  }

  useEffect(() => {
    if (!isPlayingKruskal) return;
    if (kruskalStep === null) return;
    if (kruskalStep >= maxKruskalStep - 1) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsPlayingKruskal(false);
      return;
    }
    const timeout = setTimeout(
      () => setKruskalStep((prev) => (prev === null ? 0 : prev + 1)),
      kruskal[kruskalStep]?.accepted ? 180 : 70,
    );
    return () => clearTimeout(timeout);
  }, [isPlayingKruskal, kruskalStep, maxKruskalStep, kruskal]);

  const maxPlays = nodes[0]?.plays ?? 1;
  const maxWeight = useMemo(
    () => allEdges.reduce((max, e) => Math.max(max, e.weight), 0) || 1,
    [allEdges],
  );
  const artistByName = useMemo(
    () => new Map(nodes.map((a) => [a.name, a])),
    [nodes],
  );

  const topByPlays = useMemo(
    () =>
      new Set(
        [...nodes]
          .sort((a, b) => b.plays - a.plays)
          .slice(0, LABELLED_BY_DEFAULT)
          .map((a) => a.name),
      ),
    [nodes],
  );
  const zoomedIn = cam.w <= WIDTH * 0.6;

  const hoveredArtist = hovered ? artistByName.get(hovered) : undefined;
  const hoveredLinks = useMemo(
    () =>
      hovered === null
        ? []
        : edges
            .filter((e) => e.source === hovered || e.target === hovered)
            .sort((a, b) => b.weight - a.weight)
            .map((e) => ({
              neighbor: e.source === hovered ? e.target : e.source,
              weight: e.weight,
            })),
    [edges, hovered],
  );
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

  const detailsNode = to ?? from;

  function isPicked(name: string) {
    return mode === "graph" && (name === from || name === to);
  }

  function isDimmed(name: string) {
    return hovered !== null && hovered !== name && !hoverNeighbors?.has(name);
  }

  function pick(name: string) {
    if (from === null) {
      setFrom(name);
    } else if (to === null) {
      if (name === from) setFrom(null);
      else setTo(name);
    } else {
      setFrom(name);
      setTo(null);
    }
  }

  function clearPick() {
    setFrom(null);
    setTo(null);
  }

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-gray-4 bg-gray-2 p-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <ModeTabs
          value={mode}
          onValueChange={(newMode) => {
            setMode(newMode);
            setKruskalStep(null);
            setIsPlayingKruskal(false);
            clearPick();
          }}
        />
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
                const atEnd =
                  kruskalStep !== null && kruskalStep >= kruskal.length - 1;
                if (kruskalStep === null || atEnd) {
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
          {nodes.length} vertices · {edges.length} edges
          {mode === "tree" && ` · ${isTree ? "tree" : "forest"} (${mst.size})`}
          {componentCount > 1 && ` · ${componentCount} components`}
        </span>
        <WeightSlider
          value={weightThreshold}
          max={maxWeight}
          onValueChange={(value) => {
            setWeightThreshold(value);
            setKruskalStep(null);
            setIsPlayingKruskal(false);
            setHoveredEdge(null);
          }}
        />
        {generatedAt !== null && (
          <span className="ml-auto text-xs text-gray-9">
            {period} · {generatedAt.slice(0, 10)}
          </span>
        )}
      </div>

      <div className="relative">
          <svg
            ref={svgRef}
            viewBox={`${cam.x} ${cam.y} ${cam.w} ${camH}`}
            className="h-auto w-full cursor-grab touch-manipulation select-none active:cursor-grabbing"
            role="group"
            aria-label="Graph of your top Last.fm artists, connected by shared tags"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <defs>
              {nodes.map((n, i) => {
                const r = nodeRadius(n.plays, maxPlays);
                return (
                  <clipPath key={n.name} id={`${graphId}-artist-${i}`}>
                    <circle cx={0} cy={0} r={r - 1.5} />
                  </clipPath>
                );
              })}
            </defs>

            {edges.map((edge) => {
              const pa = positions[edge.source];
              const pb = positions[edge.target];
              if (!pa || !pb) return null;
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
              let opacity = 0.6;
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

              if (mode === "tree") {
                const stepIndex = kruskalIndexByKey.get(key);
                const step =
                  stepIndex === undefined ? undefined : kruskal[stepIndex];
                const reached =
                  stepIndex !== undefined &&
                  (kruskalStep === null || stepIndex <= kruskalStep);
                const isCurrent = kruskalStep !== null && stepIndex === kruskalStep;

                stroke = "var(--color-gray-8)";
                if (!reached) {
                  opacity = 0.12;
                } else if (step?.accepted) {
                  stroke = treeColor(edge.source) ?? stroke;
                  opacity = 0.95;
                } else {
                  opacity = 0.05;
                }
                if (isCurrent) {
                  width = 3;
                  opacity = 1;
                  if (!step?.accepted) stroke = "#ef4444";
                }
                if (hovered !== null && !touchesHover) opacity *= 0.2;
              }

              return (
                <g key={key}>
                  <line
                    x1={pa.x}
                    y1={pa.y}
                    x2={pb.x}
                    y2={pb.y}
                    stroke={stroke}
                    strokeWidth={width}
                    strokeOpacity={opacity}
                    pointerEvents="none"
                    className="transition-[stroke,stroke-opacity] duration-150 ease-out motion-reduce:transition-none"
                  />
                  <line
                    data-edge-hit
                    x1={pa.x}
                    y1={pa.y}
                    x2={pb.x}
                    y2={pb.y}
                    stroke="transparent"
                    strokeWidth={12}
                    pointerEvents="stroke"
                    onMouseEnter={() => setHoveredEdge(edge)}
                    onMouseLeave={() => setHoveredEdge(null)}
                    className="cursor-pointer"
                  />
                </g>
              );
            })}

            {nodes.map((n, i) => {
              const p = positions[n.name];
              const r = nodeRadius(n.plays, maxPlays);
              const active =
                hovered === n.name ||
                (pathNodes.size > 0 && pathNodes.has(n.name));
              const dimmed = isDimmed(n.name);
              const isSelected = isPicked(n.name);
              const nodeColor = getNodeColor(n.name);
              const tree = mode === "tree" ? treeColor(n.name) : null;

              function activateNode() {
                if (mode === "tree") return;
                pick(n.name);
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
                    fill="var(--gray-1)"
                    stroke={
                      tree ??
                      (isSelected
                        ? nodeColor
                        : active
                          ? "var(--bubble-blue)"
                          : "var(--color-gray-7)")
                    }
                    strokeWidth={
                      tree !== null ? 2.5 : isSelected ? 3 : active ? 2.5 : 1.2
                    }
                    className="transition-[stroke] duration-150 ease-out motion-reduce:transition-none"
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
                </g>
              );
            })}

            <g aria-hidden="true" className="pointer-events-none select-none">
              {nodes.map((n) => {
                const show =
                  zoomedIn ||
                  topByPlays.has(n.name) ||
                  n.name === hovered ||
                  hoverNeighbors?.has(n.name) ||
                  isPicked(n.name) ||
                  pathNodes.has(n.name);
                if (!show) return null;
                const p = positions[n.name];
                return (
                  <text
                    key={n.name}
                    x={p.x}
                    y={p.y + nodeRadius(n.plays, maxPlays) + 13}
                    textAnchor="middle"
                    fontSize="11"
                    fill={
                      isPicked(n.name)
                        ? getNodeColor(n.name)
                        : "var(--color-gray-11)"
                    }
                    stroke="var(--gray-2)"
                    strokeWidth="3.5"
                    opacity={isDimmed(n.name) ? 0.3 : 1}
                    style={{ paintOrder: "stroke" }}
                  >
                    {n.name}
                  </text>
                );
              })}
            </g>
          </svg>
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 flex items-center justify-center rounded-md bg-gray-1/70 text-sm text-gray-12 transition-opacity duration-150 ease-out ${zoomHint ? "opacity-100" : "opacity-0"}`}
        >
          Hold Ctrl (or ⌘) while scrolling to zoom
        </div>
        <div className="absolute top-1 right-1 flex flex-col gap-px rounded-lg border border-gray-4 bg-gray-1 p-0.5">
          {[
            {
              label: "Zoom in",
              Icon: PlusIcon,
              onClick: () => setCam((prev) => zoomCamera(prev, 0.5, 0.5, 1 / 1.4)),
              disabled: cam.w <= 80,
            },
            {
              label: "Zoom out",
              Icon: MinusIcon,
              onClick: () => setCam((prev) => zoomCamera(prev, 0.5, 0.5, 1.4)),
              disabled: cam.w >= WIDTH * 2,
            },
            {
              label: "Reset view",
              Icon: ArrowsPointingInIcon,
              onClick: () => setCam(HOME),
              disabled: cam === HOME,
            },
          ].map(({ label, Icon, onClick, disabled }) => (
            <Button
              key={label}
              type="button"
              onClick={onClick}
              disabled={disabled}
              aria-label={label}
              title={label}
              className="rounded-md p-1 text-gray-11 hover:text-gray-12 data-disabled:opacity-40"
            >
              <Icon className="size-3.5" />
            </Button>
          ))}
        </div>
        {hoveredEdgeVisible && hoveredEdge && (
          <div className="pointer-events-none absolute bottom-2 left-2 rounded-lg border border-gray-4 bg-gray-1 px-3 py-2 text-xs">
            <div className="font-medium text-gray-12">
              {hoveredEdge.source} ↔ {hoveredEdge.target}
            </div>
            <div className="text-gray-9">weight {hoveredEdge.weight.toFixed(2)}</div>
            {hoveredEdge.sharedTags && hoveredEdge.sharedTags.length > 0 && (
              <div className="mt-1 text-gray-11">
                {hoveredEdge.sharedTags.slice(0, 5).join(", ")}
                {hoveredEdge.sharedTags.length > 5 ? "..." : ""}
              </div>
            )}
          </div>
        )}
        {hoveredArtist !== undefined && (
          <AdjacencyOverlay
            artist={hoveredArtist}
            links={hoveredLinks}
            side={
              (positions[hoveredArtist.name]?.x ?? 0) - cam.x > cam.w / 2
                ? "left"
                : "right"
            }
          />
        )}
      </div>

      {mode === "graph" && (
        <div className="space-y-2">
          <div className="flex flex-col gap-2 text-sm sm:flex-row sm:items-center sm:gap-3">
            <span className="shrink-0 text-gray-11">Shortest path:</span>
            <ArtistCombobox
              label="Path start"
              artists={nodes}
              value={from}
              onValueChange={setFrom}
            />
            <ArrowRightIcon className="hidden size-4 shrink-0 text-gray-9 sm:block" />
            <ArtistCombobox
              label="Path end"
              artists={nodes}
              value={to}
              onValueChange={setTo}
            />
          </div>
          <p className="text-xs text-gray-11">
            {from === null || to === null ? (
              <span className="text-gray-9">
                Pick two artists, here or by clicking them in the graph.
              </span>
            ) : from === to ? (
              "Pick two different artists."
            ) : path === null ? (
              <span className="text-gray-9">
                No path: they&apos;re in different components.
              </span>
            ) : (
              <>
                {path.path.join(" → ")}
                <span className="text-gray-9">
                  {" "}
                  · {path.path.length - 1}{" "}
                  {path.path.length === 2 ? "edge" : "edges"}
                </span>
              </>
            )}
          </p>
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
              onClick={clearPick}
              className="text-gray-9 hover:text-gray-12"
              aria-label="Clear selection"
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
                      className="flex items-center gap-2 rounded-md border border-gray-4 bg-gray-2 px-2 py-1"
                    >
                      <span className="text-gray-12">{neighbor}</span>
                      <span className="text-xs text-gray-9">
                        {e.weight.toFixed(2)}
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
              const pair = `${step.edge.source} ↔ ${step.edge.target}`;
              const count = `${acceptedCount} ${acceptedCount === 1 ? "edge" : "edges"} kept`;
              return step.accepted
                ? `+ ${pair} joins two trees · ${count}`
                : `✕ ${pair}: both ends are already in the same tree, so it would close a cycle · ${count}`;
            })()
          : mode === "tree" && edges.length === 0
            ? "no edges at this weight threshold"
            : from !== null && to === null
            ? `${from} picked · click another artist for a path, or ${from} again to unpick`
            : hoveredArtist !== undefined
              ? `${hoveredArtist.name} · ${hoveredArtist.plays.toLocaleString()} plays`
              : mode === "tree"
                ? "Kruskal: strongest edges that never form a cycle"
                : "Click node for details · click two for path · hover edge for tags"}
      </p>
    </div>
  );
}

const OVERLAY_ROWS = 6;

function AdjacencyOverlay({
  artist,
  links,
  side,
}: {
  artist: SnapshotArtist;
  links: { neighbor: string; weight: number }[];
  side: "left" | "right";
}) {
  return (
    <div
      className={`pointer-events-none absolute top-2 w-56 rounded-lg border border-gray-4 bg-gray-1/95 p-3 text-xs ${side === "left" ? "left-2" : "right-10"}`}
    >
      <div className="font-medium text-gray-12">{artist.name}</div>
      <div className="mb-2 text-gray-9">
        {artist.plays.toLocaleString()} plays · adjacency list
      </div>
      {links.length === 0 ? (
        <div className="text-gray-9">No connections (isolated vertex)</div>
      ) : (
        <ul className="flex flex-col gap-1">
          {links.slice(0, OVERLAY_ROWS).map(({ neighbor, weight }) => (
            <li key={neighbor} className="flex justify-between gap-3">
              <span className="truncate text-gray-12">{neighbor}</span>
              <span className="shrink-0 text-gray-9 tabular-nums">
                {weight.toFixed(2)}
              </span>
            </li>
          ))}
        </ul>
      )}
      {links.length > OVERLAY_ROWS && (
        <div className="mt-1 text-gray-9">
          +{links.length - OVERLAY_ROWS} more
        </div>
      )}
    </div>
  );
}
