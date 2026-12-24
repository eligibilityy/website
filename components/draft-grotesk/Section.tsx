import type { ReactNode } from "react";
import { Ruled } from "./Ruled";

type SectionProps = {
  id: string;
  title: string;
  italic?: boolean;
  children: ReactNode;
};

export function Section({ id, title, italic = false, children }: SectionProps) {
  return (
    <section id={id} className="mb-[clamp(96px,15vw,230px)] px-(--pad)">
      <h2
        className={`mb-[clamp(28px,3.6vw,60px)] -ml-[0.05em] text-[clamp(48px,8.4vw,160px)] leading-[1.1] font-medium ${italic ? "italic" : ""}`}
      >
        <Ruled leading={1.1}>{title}</Ruled>
      </h2>
      {children}
    </section>
  );
}

const proseSizes = {
  normal: "max-w-[34em] text-[clamp(19px,1.6vw,24px)] leading-[1.36]",
  large: "max-w-[27em] text-[clamp(21px,2.3vw,38px)] leading-[1.28]",
};

export function Prose({
  size = "normal",
  children,
}: {
  size?: keyof typeof proseSizes;
  children: ReactNode;
}) {
  return (
    <div className={`${proseSizes[size]} [&>p]:text-pretty [&>p+p]:mt-[1em]`}>
      {children}
    </div>
  );
}
