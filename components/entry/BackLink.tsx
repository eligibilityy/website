"use client";

import { ChevronLeftIcon } from "@heroicons/react/16/solid";
import { useSyncExternalStore } from "react";
import { TransitionLink } from "@/components/PageTransition";
import { EscapeToClose } from "./EscapeToClose";

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

function getPastTitle() {
  const title = document.querySelector("article h1");
  return title !== null && title.getBoundingClientRect().bottom < 0;
}

function getServerPastTitle() {
  return false;
}

export function BackLink() {
  const pastTitle = useSyncExternalStore(
    subscribe,
    getPastTitle,
    getServerPastTitle,
  );

  return (
    <>
      <EscapeToClose href="/" />
      <div className="sticky top-24 z-10 -mb-8 hidden h-0 min-[900px]:block">
        <HomeLink
          data-past-title={pastTitle || undefined}
          className="invisible absolute right-full mr-16 opacity-0 data-past-title:visible data-past-title:opacity-100"
        />
      </div>
      <HomeLink
        data-past-title={pastTitle || undefined}
        className="-ml-1 self-start min-[900px]:data-past-title:invisible min-[900px]:data-past-title:opacity-0"
      />
    </>
  );
}

function HomeLink({
  className,
  ...props
}: {
  className: string;
  "data-past-title": true | undefined;
}) {
  return (
    <TransitionLink
      href="/"
      className={`inline-flex items-center gap-0.5 transition-[color,opacity,visibility] duration-[150ms,300ms,300ms] ease-out hover:text-gray-12 ${className}`}
      {...props}
    >
      <ChevronLeftIcon className="size-4" />
      Back
    </TransitionLink>
  );
}
