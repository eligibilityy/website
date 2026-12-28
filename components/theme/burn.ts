import type { Theme } from "@/lib/theme";
import { createFire, type Fire } from "./fire";
import { createFront, type Point } from "./front";

const BURN_MS = 1900;
const EMBERS_MS = 2400;
const SLOW_MOTION = 1 / 6;

let cached: Fire | null | undefined;
let stopCurrent: (() => void) | undefined;

const canBurn = () =>
  "startViewTransition" in document &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches;

function getFire() {
  if (cached?.canvas.getContext("webgl2")?.isContextLost()) cached = undefined;
  if (cached === undefined) cached = createFire();
  return cached;
}

export function prepare() {
  if (canBurn()) getFire();
}

export async function burn(
  to: Theme,
  origin: Point,
  swap: () => void,
  { slow = false } = {},
) {
  stopCurrent?.();
  const fire = canBurn() ? getFire() : null;
  if (!fire) {
    swap();
    return;
  }

  const root = document.documentElement;
  const front = createFront(origin, window.innerWidth, window.innerHeight);
  const { canvas } = fire;

  fire.setFront(front, origin, to);
  fire.draw({ opened: 0, time: 0, fire: 0, embers: 0 });
  canvas.className = "theme-fire";
  canvas.ariaHidden = "true";
  document.body.append(canvas);
  root.dataset.burn = to;

  let frame = 0;
  let clip: Animation | null = null;
  let stopped = false;
  const transition = document.startViewTransition(swap);

  const stop = () => {
    if (stopped) return;
    stopped = true;
    stopCurrent = undefined;
    cancelAnimationFrame(frame);
    transition.skipTransition();
    clip?.cancel();
    canvas.remove();
    delete root.dataset.burn;
  };
  stopCurrent = stop;

  transition.finished.then(() => {
    if (stopped) return;
    clip?.cancel();
    delete root.dataset.burn;
  }, stop);

  try {
    await transition.ready;
  } catch {
    stop();
    return;
  }
  if (stopped) return;

  const burning = root.animate(
    { clipPath: front.clips },
    {
      duration: BURN_MS,
      fill: "both",
      pseudoElement: "::view-transition-new(root)",
    },
  );

  burning.pause();
  clip = burning;

  const speed = slow ? SLOW_MOTION : 1;
  const start = performance.now();
  const total = BURN_MS + EMBERS_MS;
  const tick = () => {
    const elapsed = (performance.now() - start) * speed;
    if (elapsed >= total) {
      stop();
      return;
    }
    const progress = Math.min(1, elapsed / BURN_MS);
    if (progress < 1) burning.currentTime = elapsed;
    else if (burning.playState === "paused") burning.finish();
    const afterglow = Math.max(0, elapsed - BURN_MS) / EMBERS_MS;
    fire.draw({
      opened: progress,
      time: elapsed / 1000,
      fire: 1 - Math.min(1, afterglow * 9),
      embers: 1 - afterglow,
    });
    frame = requestAnimationFrame(tick);
  };
  tick();
}
