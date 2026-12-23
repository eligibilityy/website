import type { ReactNode } from "react";

const gap = "mb-[clamp(96px,15vw,230px)] px-(--pad)";
const heading = "text-[17px] leading-[1.45] font-semibold";

type SectionProps = {
  id: string;
  title: string;
  children: ReactNode;
};

/** A section with its title in the left column. */
export function Section({ id, title, children }: SectionProps) {
  return (
    <section
      id={id}
      className={`${gap} grid grid-cols-[minmax(0,1fr)] min-[861px]:grid-cols-[var(--col)_minmax(0,1fr)]`}
    >
      <h2 className={`${heading} mb-3.5 min-[861px]:mb-0`}>{title}</h2>
      {children}
    </section>
  );
}

/** A section that uses the full width below its title. */
export function WideSection({ id, title, children }: SectionProps) {
  return (
    <section id={id} className={gap}>
      <h2 className={`${heading} mb-3.5 min-[861px]:mb-0`}>{title}</h2>
      {children}
    </section>
  );
}

export function Prose({ children }: { children: ReactNode }) {
  return (
    <div className="max-w-[34em] text-[clamp(19px,1.6vw,24px)] leading-[1.36] [&>p]:text-pretty [&>p+p]:mt-[1em]">
      {children}
    </div>
  );
}
