"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { TextRoll } from "@/components/TextRoll";
import { countLabel, formatDate, type Day } from "./data";
import { Confetti, Present3D, Scene } from "./Present3D";
import { card, glide, resize, swaySpring } from "./variants";

export const CARD_WIDTH = 176;
const ART_HEIGHT = 112;
const MAX_SWAY = 32;

function useSway(x: ReturnType<typeof useMotionValue<number>>) {
  const reduceMotion = useReducedMotion();
  const velocity = useVelocity(x);
  const target = useTransform(velocity, (speed) =>
    reduceMotion
      ? 0
      : Math.max(-MAX_SWAY, Math.min(MAX_SWAY, speed * 0.12)),
  );
  return useSpring(target, swaySpring);
}

export function PresentCard({ day, x, y }: { day: Day; x: number; y: number }) {
  const { count, date, level } = day;
  const cardX = useMotionValue(x);
  const sway = useSway(cardX);

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute top-0 left-0 z-10"
      style={{ x: cardX }}
      initial={{ y }}
      animate={{ x, y }}
      transition={glide}
    >
      <div className="absolute bottom-0 left-0 -translate-x-1/2">
        <motion.div
          {...card}
          className="origin-bottom rounded-xl border border-gray-5 bg-gray-2 px-3 py-2 text-center shadow-lg shadow-black/10 dark:shadow-black/40"
          style={{ width: CARD_WIDTH }}
        >
          <motion.div
            className="relative"
            initial={false}
            animate={{ height: level === 0 ? 0 : ART_HEIGHT }}
            transition={resize}
          >
            <AnimatePresence>
              {level !== 0 && (
                <motion.div
                  key="scene"
                  exit={{ opacity: 0, transition: { duration: 0.1 } }}
                  className="absolute inset-x-0 bottom-0"
                  style={{ height: ART_HEIGHT }}
                >
                  <Scene
                    sway={sway}
                    count={<TextRoll layout={false}>{String(count)}</TextRoll>}
                    extras={level === 4 && <Confetti key={day.index} />}
                  >
                    <AnimatePresence>
                      <Present3D key={level} level={level} />
                    </AnimatePresence>
                  </Scene>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
          <p className="py-1 text-xs whitespace-nowrap">
            {count === 0 ? "Nothing" : countLabel(count)} on{" "}
            <span className="text-gray-12">
              <TextRoll layout={false}>{formatDate(date)}</TextRoll>
            </span>
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}
