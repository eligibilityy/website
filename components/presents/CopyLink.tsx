"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { TextRoll } from "@/components/TextRoll";
import { EASE_OUT } from "@/lib/motion";
import { buttonStyles } from "./styles";

export function CopyLink() {
  const reduceMotion = useReducedMotion();
  const labelRef = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState<number | "auto">("auto");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const label = labelRef.current;
    if (!label) return;
    const observer = new ResizeObserver(() =>
      setWidth(label.getBoundingClientRect().width),
    );
    observer.observe(label);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <button
      type="button"
      className={buttonStyles}
      onClick={async () => {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
      }}
    >
      <motion.span
        className="block text-left whitespace-nowrap"
        initial={false}
        animate={{ width }}
        transition={{ duration: reduceMotion ? 0 : 0.4, ease: EASE_OUT }}
      >
        <span ref={labelRef} aria-live="polite" className="inline-block">
          <TextRoll>{copied ? "Link copied" : "Copy link"}</TextRoll>
        </span>
      </motion.span>
    </button>
  );
}
