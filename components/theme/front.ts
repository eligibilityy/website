export type Point = { x: number; y: number };

export const ANGLES = 480;
export const STEPS = 48;

export type Front = {
  radii: Float32Array;
  clips: string[];
};

function hash(x: number, y: number) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

const ROUGHNESS = 26 + 13 + 2;

function noise(x: number, y: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const top = hash(ix, iy) * (1 - ux) + hash(ix + 1, iy) * ux;
  const bottom = hash(ix, iy + 1) * (1 - ux) + hash(ix + 1, iy + 1) * ux;
  return (top * (1 - uy) + bottom * uy) * 2 - 1;
}

export function createFront(
  origin: Point,
  width: number,
  height: number,
): Front {
  const seed = Math.random() * 1000;
  const directions = Array.from({ length: ANGLES }, (_, i) => {
    const angle = (i / ANGLES) * Math.PI * 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const speed = 1 + 0.14 * noise(cos * 1.7 + seed, sin * 1.7 + seed);
    const toEdge = Math.min(
      (cos > 0 ? width - origin.x : origin.x) / Math.abs(cos),
      (sin > 0 ? height - origin.y : origin.y) / Math.abs(sin),
    );
    return { cos, sin, speed, toEdge };
  });
  const reach = Math.max(
    ...directions.map(({ speed, toEdge }) => (toEdge + ROUGHNESS + 12) / speed),
  );
  const radii = new Float32Array(ANGLES * STEPS);
  const clips: string[] = [];

  for (let step = 0; step < STEPS; step++) {
    const radius = reach * (step / (STEPS - 1)) ** 1.4;
    const rough = Math.min(1, radius / 90);
    const points: string[] = [];

    directions.forEach(({ cos, sin, speed }, i) => {
      const x = cos * radius + seed;
      const y = sin * radius + seed;
      const r = Math.max(
        0,
        radius * speed +
          rough *
            (26 * noise(x / 130, y / 130) +
              13 * noise(x / 38, y / 38) +
              2 * noise(x / 11, y / 11)),
      );
      radii[step * ANGLES + i] = r;
      points.push(
        `${(origin.x + cos * r).toFixed(1)}px ${(origin.y + sin * r).toFixed(1)}px`,
      );
    });
    clips.push(`polygon(${points.join(",")})`);
  }

  return { radii, clips };
}
