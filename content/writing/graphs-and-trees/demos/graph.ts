import type { SnapshotEdge } from "./data";

const SEPARATOR = String.fromCharCode(31);

export function edgeKey(a: string, b: string) {
  return a < b ? `${a}${SEPARATOR}${b}` : `${b}${SEPARATOR}${a}`;
}

export function adjacency(edges: SnapshotEdge[]) {
  const adj = new Map<string, { to: string; weight: number }[]>();
  const add = (from: string, to: string, weight: number) => {
    const list = adj.get(from) ?? [];
    list.push({ to, weight });
    adj.set(from, list);
  };
  for (const edge of edges) {
    add(edge.source, edge.target, edge.weight);
    add(edge.target, edge.source, edge.weight);
  }
  return adj;
}

export function neighborsOf(edges: SnapshotEdge[], name: string) {
  return new Set(adjacency(edges).get(name)?.map((link) => link.to) ?? []);
}

export function dijkstra(
  edges: SnapshotEdge[],
  from: string,
  to: string,
): { path: string[]; cost: number } | null {
  // Transform similarity weights into costs: 1/weight
  // Strong connections (high weight) become low costs, weak become high costs.
  // Only finite positive weights are valid; anything else is unreachable.
  const costEdges = edges.map((e) => ({
    ...e,
    weight:
      Number.isFinite(e.weight) && e.weight > 0
        ? 1 / e.weight
        : Infinity,
  }));
  const adj = adjacency(costEdges);
  const dist = new Map<string, number>([[from, 0]]);
  const prev = new Map<string, string>();
  const visited = new Set<string>();

  for (;;) {
    let current: string | null = null;
    let best = Infinity;
    for (const [name, d] of dist) {
      if (!visited.has(name) && d < best) {
        best = d;
        current = name;
      }
    }
    if (current === null || current === to) break;
    visited.add(current);
    for (const { to: next, weight } of adj.get(current) ?? []) {
      const candidate = best + weight;
      if (candidate < (dist.get(next) ?? Infinity)) {
        dist.set(next, candidate);
        prev.set(next, current);
      }
    }
  }

  if (!dist.has(to)) return null;
  // Reconstruct the path, but fail safely if the predecessor chain is broken
  // or cycles back on itself instead of reaching `from`.
  const path = [to];
  let cursor = to;
  for (let hops = 0; hops <= dist.size; hops++) {
    if (cursor === from) return { path, cost: dist.get(to) ?? 0 };
    const previous = prev.get(cursor);
    if (previous === undefined) return null;
    cursor = previous;
    path.unshift(cursor);
  }
  return null;
}

// The vertex set is defined by nodeNames; edges with unknown endpoints are
// invalid and excluded so disjoint-set operations never see them.
function validEdges(nodeNames: string[], edges: SnapshotEdge[]) {
  const names = new Set(nodeNames);
  return edges.filter((e) => names.has(e.source) && names.has(e.target));
}

// Kruskal's algorithm, strongest edges first: a maximum spanning forest.
// Edge weight here is similarity (shared tag weight), so sorting descending
// keeps the connections that matter most while never forming a cycle.
export function maximumSpanningEdges(
  nodeNames: string[],
  edges: SnapshotEdge[],
): SnapshotEdge[] {
  return kruskalSteps(nodeNames, edges)
    .filter((step) => step.accepted)
    .map((step) => step.edge);
}

// Find connected components in the graph using DFS.
// Returns a map from node name to component ID (0, 1, 2, ...).
export function connectedComponents(
  nodeNames: string[],
  edges: SnapshotEdge[],
): Map<string, number> {
  const adj = adjacency(validEdges(nodeNames, edges));
  const visited = new Set<string>();
  const componentId = new Map<string, number>();
  let currentId = 0;

  for (const node of nodeNames) {
    if (visited.has(node)) continue;

    const stack = [node];
    while (stack.length > 0) {
      const current = stack.pop()!;
      if (visited.has(current)) continue;
      visited.add(current);
      componentId.set(current, currentId);

      for (const { to } of adj.get(current) ?? []) {
        if (!visited.has(to)) stack.push(to);
      }
    }
    currentId++;
  }

  return componentId;
}

// Kruskal step-by-step for animation.
// Returns the sorted edges in the order they're considered, with an indicator
// of whether each was accepted (added to the MST) or rejected (would form a cycle).
export type KruskalStep = {
  edge: SnapshotEdge;
  accepted: boolean;
  reason?: "cycle";
};

export function kruskalSteps(
  nodeNames: string[],
  edges: SnapshotEdge[],
): KruskalStep[] {
  const parent = new Map(nodeNames.map((name) => [name, name]));

  function find(name: string): string {
    if (!parent.has(name)) return name;
    let root = name;
    while (parent.get(root) !== root) root = parent.get(root) ?? root;
    let cursor = name;
    while (parent.get(cursor) !== cursor) {
      const next = parent.get(cursor) ?? cursor;
      parent.set(cursor, root);
      cursor = next;
    }
    return root;
  }

  const steps: KruskalStep[] = [];
  const sorted = validEdges(nodeNames, edges).sort(
    (a, b) => b.weight - a.weight,
  );
  for (const edge of sorted) {
    const a = find(edge.source);
    const b = find(edge.target);
    if (a !== b) {
      parent.set(a, b);
      steps.push({ edge, accepted: true });
    } else {
      steps.push({ edge, accepted: false, reason: "cycle" });
    }
  }
  return steps;
}

export type TreeMembership = { root: string; size: number };

export function forestAfter(
  nodeNames: string[],
  steps: KruskalStep[],
  upTo: number,
): Map<string, TreeMembership> {
  const parent = new Map(nodeNames.map((name) => [name, name]));
  const size = new Map(nodeNames.map((name) => [name, 1]));
  const find = (name: string) => {
    let root = name;
    while (parent.has(root) && parent.get(root) !== root) root = parent.get(root)!;
    return root;
  };

  for (let i = 0; i <= upTo && i < steps.length; i++) {
    const step = steps[i];
    if (!step.accepted) continue;
    let a = find(step.edge.source);
    let b = find(step.edge.target);
    if (a === b) continue;
    if ((size.get(a) ?? 1) < (size.get(b) ?? 1)) [a, b] = [b, a];
    parent.set(b, a);
    size.set(a, (size.get(a) ?? 1) + (size.get(b) ?? 1));
  }

  return new Map(
    nodeNames.map((name) => {
      const root = find(name);
      return [name, { root, size: size.get(root) ?? 1 }];
    }),
  );
}
