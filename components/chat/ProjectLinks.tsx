"use client";

import { PreviewCard } from "@base-ui/react/preview-card";
import Image from "next/image";
import Link from "next/link";
import { Fragment, useRef } from "react";

import type { Project } from "@/content/projects";

export function ProjectLinks({ projects }: { projects: Project[] }) {
  return (
    <>
      A few things I&apos;ve made:{" "}
      {projects.map((project, index) => (
        <Fragment key={project.slug}>
          {index > 0 && (index === projects.length - 1 ? " and " : ", ")}
          <ProjectLink project={project} />
        </Fragment>
      ))}
    </>
  );
}

function ProjectLink({ project }: { project: Project }) {
  const actions = useRef<PreviewCard.Root.Actions>(null);

  return (
    <PreviewCard.Root actionsRef={actions}>
      <PreviewCard.Trigger
        delay={150}
        closeDelay={100}
        render={
          <Link
            href={`/work/${project.slug}`}
            onNavigate={() => actions.current?.close()}
          />
        }
        className="text-bubble-blue underline underline-offset-2"
      >
        {project.title}
      </PreviewCard.Trigger>
      <PreviewCard.Portal>
        <PreviewCard.Positioner sideOffset={10} className="z-50">
          <PreviewCard.Popup className="glass glass-thick w-70 origin-(--transform-origin) rounded-[22px] p-1.5 transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none">
            {project.cover !== undefined && (
              <Image
                src={project.cover}
                alt=""
                placeholder="blur"
                quality={90}
                sizes="268px"
                className="h-auto w-full rounded-[16px]"
              />
            )}
            <div className="flex flex-col gap-0.5 px-2.5 pt-2 pb-1.5">
              <p className="text-sm font-medium text-gray-12">
                {project.title}
              </p>
              <p className="text-sm leading-snug text-gray-11">
                {project.summary}
              </p>
            </div>
          </PreviewCard.Popup>
        </PreviewCard.Positioner>
      </PreviewCard.Portal>
    </PreviewCard.Root>
  );
}
