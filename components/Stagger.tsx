"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import {
  useEffect,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { EASE_OUT } from "@/lib/motion";

const item: Variants = {
  hidden: { opacity: 0, filter: "blur(4px)" },
  show: {
    opacity: 1,
    filter: "blur(0px)",
    transitionEnd: { filter: "none" },
  },
};

const delayFor = (i: number) => 0.15 + Math.min(i, 8) * 0.065;

let introPlayed = false;

export function StaggerRoot({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  const [skip] = useState(() => introPlayed);

  useEffect(() => {
    introPlayed = true;
  }, []);

  return (
    <motion.div
      className="contents"
      initial={skip ? false : "hidden"}
      animate="show"
      variants={{
        show: { transition: { delayChildren: reduceMotion ? 0 : delayFor } },
      }}
    >
      {children}
    </motion.div>
  );
}

const TAGS = {
  div: motion.div,
  header: motion.header,
  h2: motion.h2,
  li: motion.li,
  nav: motion.nav,
  footer: motion.footer,
};

export function StaggerItem({
  as = "div",
  ...props
}: ComponentProps<typeof motion.div> & { as?: keyof typeof TAGS }) {
  const reduceMotion = useReducedMotion();
  const Component = TAGS[as] as typeof motion.div;
  return (
    <Component
      variants={item}
      transition={
        reduceMotion ? { duration: 0 } : { duration: 0.35, ease: EASE_OUT }
      }
      {...props}
    />
  );
}
