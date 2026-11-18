/*
 * Adapted from the menu glass (`menuGlass`) in mcloud's theme.js.
 *
 * MIT License
 *
 * Copyright (c) 2026 bulutakbulutt and mcloud contributors
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
import {
  useEffect,
  useId,
  useRef,
  useSyncExternalStore,
  type CSSProperties,
} from "react";

const AT = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 18];
const BEND = [46, 41, 34, 29, 24.2, 20.6, 17.5, 14.8, 12.35, 10.1, 8.2, 6.5, 5.15, 3.9, 1.95, 0];
const PEAK = 46;
const TURN = 40;
const BLUR = 6.8;
const THIN_BLUR = 1.5;

function shiftAt(d: number) {
  if (d >= AT[AT.length - 1]) return 0;
  let i = 0;
  while (d > AT[i + 1]) i++;
  return BEND[i] + ((BEND[i + 1] - BEND[i]) * (d - AT[i])) / (AT[i + 1] - AT[i]);
}

const linear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const encode = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

const PARTS = ["tl", "t", "tr", "l", "r", "bl", "b", "br"] as const;
type Part = (typeof PARTS)[number];
type Pieces = { N: number } & Record<Part, string>;

const cache = new Map<string, Pieces>();

function drawPieces(k: number, C: number, radius: number, wideGamut: boolean): Pieces {
  const key = `${k}/${C}/${radius}/${wideGamut}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const N = Math.round(C * k);
  const S = 2 * N + 1;
  const w = S / k;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const context = canvas.getContext("2d")!;
  const image = context.createImageData(S, S);
  const m = image.data;

  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const px = (x + 0.5) / k;
      const py = (y + 0.5) / k;
      const qx = Math.abs(px - w / 2) - (w / 2 - radius);
      const qy = Math.abs(py - w / 2) - (w / 2 - radius);
      const d = radius - Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - Math.min(Math.max(qx, qy), 0);
      const dx = Math.min(w - C, Math.max(C, px)) - px;
      const dy = Math.min(w - C, Math.max(C, py)) - py;
      const length = Math.hypot(dx, dy);
      const t = length ? shiftAt(Math.max(0, d)) / PEAK / length : 0;
      const i = (y * S + x) * 4;
      const xv = Math.round(128 + 127 * t * dx);
      const yv = (128 + 127 * t * dy) / 255;
      m[i] = m[i + 1] = xv;
      m[i + 2] = Math.round(
        255 *
          (wideGamut
            ? encode(Math.min(1, Math.max(0, (linear(yv) - 0.0895 * linear(xv / 255)) / 0.9108)))
            : yv),
      );
      m[i + 3] = 255;
    }
  }

  const cut = (sx: number, sy: number, sw: number, sh: number) => {
    canvas.width = sw;
    canvas.height = sh;
    context.putImageData(image, -sx, -sy, sx, sy, sw, sh);
    return canvas.toDataURL();
  };
  const pieces: Pieces = {
    N,
    tl: cut(0, 0, N, N),
    t: cut(N, 0, 1, N),
    tr: cut(N + 1, 0, N, N),
    l: cut(0, N, N, 1),
    r: cut(N + 1, N, N, 1),
    bl: cut(0, N + 1, N, N),
    b: cut(N, N + 1, 1, N),
    br: cut(N + 1, N + 1, N, N),
  };
  cache.set(key, pieces);
  return pieces;
}

const TONE_POINTS = [
  [0, 32], [31, 57], [63, 79], [95, 90], [127, 105],
  [159, 128], [191, 146], [223, 148], [255, 150],
];

function toneMarkup() {
  const k = [0.2126, 0.7152, 0.0722];
  const g = 1.05;
  const T = (L: number) => {
    let i = 0;
    while (i < TONE_POINTS.length - 2 && L > TONE_POINTS[i + 1][0]) i++;
    const [a, ta] = TONE_POINTS[i];
    const [b, tb] = TONE_POINTS[i + 1];
    return ta + ((tb - ta) * (L - a)) / (b - a);
  };
  const U = Array.from({ length: 65 }, (_, i) => {
    const L = Math.max(0, i / 32 - 1) * 255;
    return (T(L) - L) / 255;
  });
  const lo = Math.min(...U);
  const s = Math.max(...U) - lo;
  const f = (v: number) => v.toFixed(4);
  const row = (c: number) => k.map((v, j) => f((j === c ? g : 0) + (1 - g) * v)).join(" ") + " 0 0";
  const add = ` ${f(2 * s)} ${f(lo - s)}`;
  const floor = `type="table" tableValues="${[32 / 255, 32 / 255, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1].map(f).join(" ")}"`;
  return (
    `<feColorMatrix values="${row(0)} ${row(1)} ${row(2)} ${k.map((v) => f(v / 2)).join(" ")} 0 .5"/>` +
    `<feComponentTransfer><feFuncA type="table" tableValues="${U.map((u) => f(0.5 + (0.5 * (u - lo)) / s)).join(" ")}"/></feComponentTransfer>` +
    `<feColorMatrix values="1 0 0${add} 0 1 0${add} 0 0 1${add} 0 0 0 0 1"/>` +
    `<feComponentTransfer><feFuncR ${floor}/><feFuncG ${floor}/><feFuncB ${floor}/></feComponentTransfer>`
  );
}

const FILTER_BODY =
  `<feFlood flood-color="rgb(128,128,128)" result="n"/>` +
  PARTS.map((p) => `<feImage data-piece="${p}" result="${p}" preserveAspectRatio="none"/>`).join("") +
  `<feMerge result="map"><feMergeNode in="n"/>${PARTS.map((p) => `<feMergeNode in="${p}"/>`).join("")}</feMerge>` +
  `<feGaussianBlur in="SourceGraphic" stdDeviation="${BLUR}" edgeMode="duplicate" result="soft"/>` +
  `<feDisplacementMap in="soft" in2="map" xChannelSelector="R" yChannelSelector="B" scale="${2 * PEAK}"/>` +
  toneMarkup();

type Support = "liquid" | "frosted" | "solid";

const transparencyQuery = "(prefers-reduced-transparency: reduce)";

function subscribe(onChange: () => void) {
  const query = matchMedia(transparencyQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getSupport(): Support {
  if (matchMedia(transparencyQuery).matches) return "solid";
  const brands = (navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } })
    .userAgentData?.brands;
  return brands?.some((b) => b.brand === "Chromium") ? "liquid" : "frosted";
}

const FALLBACK: Record<Support, CSSProperties> = {
  liquid: {},
  frosted: {
    background: "rgb(44 44 46 / 0.55)",
    backdropFilter: "blur(30px) saturate(1.6)",
  },
  solid: { background: "#2c2c2e" },
};

export function useLiquidGlass<T extends HTMLElement>(
  radius: number,
  rim: string,
) {
  const ref = useRef<T>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const filterId = "liquid-glass" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const support = useSyncExternalStore(subscribe, getSupport, () => "frosted" as Support);

  useEffect(() => {
    const element = ref.current;
    const filter = svgRef.current?.querySelector("filter");
    if (support !== "liquid" || !element || !filter) return;

    const images = [...filter.querySelectorAll<SVGFEImageElement>("feImage")];
    const blur = filter.querySelector("feGaussianBlur");
    const wideGamut = matchMedia("(color-gamut: p3)").matches;

    const place = (w: number, h: number) => {
      if (!w || !h) return;
      const k = devicePixelRatio || 1;
      const C = Math.max(1, Math.min(TURN, Math.floor((Math.min(w, h) / 2) * k) / k));
      const p = drawPieces(k, C, Math.min(radius, C), wideGamut);
      const c = p.N / k;
      blur?.setAttribute("stdDeviation", String(C < TURN ? THIN_BLUR : BLUR));
      const box: Record<Part, number[]> = {
        tl: [0, 0, c, c], t: [c, 0, w - 2 * c, c], tr: [w - c, 0, c, c],
        l: [0, c, c, h - 2 * c], r: [w - c, c, c, h - 2 * c],
        bl: [0, h - c, c, c], b: [c, h - c, w - 2 * c, c], br: [w - c, h - c, c, c],
      };
      for (const image of images) {
        const part = image.dataset.piece as Part;
        if (image.getAttribute("href") !== p[part]) image.setAttribute("href", p[part]);
        box[part].forEach((v, n) =>
          image.setAttribute(["x", "y", "width", "height"][n], String(Math.max(0, v))),
        );
      }
    };

    const observer = new ResizeObserver(([entry]) => {
      const size = entry.borderBoxSize?.[0];
      place(size?.inlineSize ?? element.offsetWidth, size?.blockSize ?? element.offsetHeight);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [support, radius]);

  const style: CSSProperties =
    support === "liquid"
      ? {
          boxShadow: rim,
          backdropFilter: `url(#${filterId})`,
        }
      : { boxShadow: rim, ...FALLBACK[support] };

  const filter =
    support === "liquid" ? (
      <svg
        ref={svgRef}
        aria-hidden
        width="0"
        height="0"
        style={{ position: "absolute" }}
      >
        <filter
          id={filterId}
          x="0"
          y="0"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
          dangerouslySetInnerHTML={{ __html: FILTER_BODY }}
        />
      </svg>
    ) : null;

  return { ref, style, filter };
}
