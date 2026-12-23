import type { ReactNode } from "react";
import { CAP_HEIGHT, xHeight } from "./font";

const EM = 2048;
const ASCENT = 1984;
const DESCENT = 494;

const middleToBaseline = (ASCENT - DESCENT) / 2;
const lowercase = CAP_HEIGHT - xHeight(32);

type RuledProps = {
  leading: number;
  hasLowercase?: boolean;
  children: ReactNode;
};

export function Ruled({ leading, hasLowercase = true, children }: RuledProps) {
  return (
    <span className="relative isolate block">
      <span
        aria-hidden
        style={{
          top: `${leading / 2 + (middleToBaseline - CAP_HEIGHT) / EM}em`,
          height: `${CAP_HEIGHT / EM}em`,
        }}
        className="pointer-events-none absolute -left-[100vw] -z-10 box-content w-[300vw] border-b border-(--mark) opacity-45 before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-(--mark)"
      >
        {hasLowercase && (
          <span
            style={{ top: `${lowercase / EM}em` }}
            className="absolute inset-x-0 h-px bg-[repeating-linear-gradient(90deg,var(--mark)_0_5px,transparent_5px_10px)]"
          />
        )}
      </span>
      {children}
    </span>
  );
}
