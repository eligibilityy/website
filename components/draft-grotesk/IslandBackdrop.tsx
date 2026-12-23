import { AnimatePresence, motion, type Transition } from "motion/react";
import { useScrollLock } from "./useScrollLock";

/** A light blur over the whole page, with stronger ones towards the island. */
const layers = [
  { blur: 4, mask: undefined },
  { blur: 12, mask: "linear-gradient(transparent 10%, #000 60%)" },
  { blur: 32, mask: "linear-gradient(transparent 40%, #000 95%)" },
];

/** Blurs the page and stops it from scrolling while the island is open. */
export function IslandBackdrop({
  open,
  transition,
}: {
  open: boolean;
  transition: Transition;
}) {
  useScrollLock(open);

  return (
    <AnimatePresence>
      {open &&
        layers.map(({ blur, mask }) => (
          <motion.div
            key={blur}
            data-backdrop
            initial={{ backdropFilter: "blur(0px)" }}
            animate={{ backdropFilter: `blur(${blur}px)` }}
            exit={{ backdropFilter: "blur(0px)" }}
            transition={transition}
            style={{ maskImage: mask }}
            className="fixed inset-0 z-9 touch-none"
          />
        ))}
    </AnimatePresence>
  );
}
