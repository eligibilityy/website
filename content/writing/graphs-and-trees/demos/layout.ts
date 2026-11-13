import type { SnapshotEdge } from "./data";

export const WIDTH = 720;
export const HEIGHT = 460;

export type Point = { x: number; y: number };

const PAD_X = 70;
const PAD_Y = 45;

export function nodeRadius(plays: number, maxPlays: number) {
  return 10 + 14 * Math.sqrt(plays / Math.max(maxPlays, 1));
}

export function layoutGraph(
  nodes: { name: string; plays: number }[],
  edges: SnapshotEdge[],
): Record<string, Point> {
  const names = nodes.map((n) => n.name);
  const maxPlays = Math.max(...nodes.map((n) => n.plays), 1);
  const radius = new Map(nodes.map((n) => [n.name, nodeRadius(n.plays, maxPlays)]));
  const maxWeight = Math.max(...edges.map((e) => e.weight), Number.EPSILON);

  const sim = names.map((name, i) => {
    const angle = (i / Math.max(names.length, 1)) * Math.PI * 2;
    return {
      name,
      x: Math.cos(angle) * 380,
      y: Math.sin(angle) * 260,
      vx: 0,
      vy: 0,
    };
  });
  const byName = new Map(sim.map((n) => [n.name, n]));

  const REPULSION = 90000;
  const LINK = 0.02;
  const REST_NEAR = 90;
  const REST_FAR = 200;
  const GRAVITY_Y = 0.012;
  const GRAVITY_X = (GRAVITY_Y * HEIGHT) / WIDTH;
  let alpha = 1;

  do {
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
      const strength = edge.weight / maxWeight;
      const rest = REST_FAR - (REST_FAR - REST_NEAR) * strength;
      const f = ((d - rest) * LINK * (0.5 + strength)) / d;
      a.vx += dx * f * alpha;
      a.vy += dy * f * alpha;
      b.vx -= dx * f * alpha;
      b.vy -= dy * f * alpha;
    }
    for (const n of sim) {
      n.vx = (n.vx + -n.x * GRAVITY_X) * 0.8;
      n.vy = (n.vy + -n.y * GRAVITY_Y) * 0.8;
      n.x += n.vx;
      n.y += n.vy;
    }
    alpha *= 0.972;
  } while (alpha > 0.015);

  return separate(fitToViewBox(sim), radius);
}

function separate(
  points: Record<string, Point>,
  radius: Map<string, number>,
  gap = 6,
) {
  const entries = Object.entries(points).map(([name, p]) => ({
    name,
    r: radius.get(name) ?? 10,
    ...p,
  }));
  for (let pass = 0; pass < 60; pass++) {
    let moved = false;
    for (let i = 0; i < entries.length; i++) {
      for (let j = i + 1; j < entries.length; j++) {
        const a = entries[i];
        const b = entries[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 0.01;
        const overlap = a.r + b.r + gap - d;
        if (overlap <= 0) continue;
        const ux = dx / d;
        const uy = dy / d;
        a.x -= (ux * overlap) / 2;
        a.y -= (uy * overlap) / 2;
        b.x += (ux * overlap) / 2;
        b.y += (uy * overlap) / 2;
        moved = true;
      }
    }
    for (const p of entries) {
      p.x = Math.min(Math.max(p.x, p.r + 2), WIDTH - p.r - 2);
      p.y = Math.min(Math.max(p.y, p.r + 2), HEIGHT - p.r - 16);
    }
    if (!moved) break;
  }
  const round = (v: number) => Math.round(v * 10) / 10;
  return Object.fromEntries(
    entries.map((p) => [p.name, { x: round(p.x), y: round(p.y) }]),
  );
}

function fitToViewBox(points: (Point & { name: string })[]) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of points) {
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y);
  }
  const scale = Math.min(
    (WIDTH - PAD_X * 2) / Math.max(maxX - minX, 1),
    (HEIGHT - PAD_Y * 2) / Math.max(maxY - minY, 1),
  );
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;

  return Object.fromEntries(
    points.map((p) => [
      p.name,
      {
        x: WIDTH / 2 + (p.x - cx) * scale,
        y: HEIGHT / 2 + (p.y - cy) * scale,
      },
    ]),
  );
}
