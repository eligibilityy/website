"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAnimate, useReducedMotion } from "motion/react";
import {
  createContext,
  use,
  useCallback,
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type ReactNode,
} from "react";
import { EASE_OUT } from "@/lib/motion";

const NavigateContext = createContext<((href: string) => void) | null>(null);

export function PageTransitions({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const leaving = useRef(false);
  const shownPath = useRef(pathname);

  const navigate = useCallback(
    async (href: string) => {
      if (leaving.current) return;
      if (reduceMotion || href === pathname) {
        router.push(href);
        return;
      }
      leaving.current = true;
      await animate(
        scope.current,
        {
          opacity: [1, 0.4, 0],
          filter: ["blur(0px)", "blur(6px)", "blur(6px)"],
        },
        { duration: 0.2, ease: "linear", times: [0, 0.55, 1] },
      );
      router.push(href);
    },
    [animate, pathname, reduceMotion, router, scope],
  );

  useLayoutEffect(() => {
    if (shownPath.current === pathname) return;
    shownPath.current = pathname;
    leaving.current = false;
    animate(
      scope.current,
      { opacity: [0, 1], filter: ["blur(4px)", "blur(0px)"] },
      { duration: reduceMotion ? 0 : 0.25, ease: EASE_OUT },
    ).then(() => {
      animate(scope.current, { filter: "none" }, { duration: 0 });
    });
  }, [animate, pathname, reduceMotion, scope]);

  return (
    <NavigateContext value={navigate}>
      <div ref={scope}>{children}</div>
    </NavigateContext>
  );
}

export function useNavigate() {
  const navigate = use(NavigateContext);
  if (!navigate) {
    throw new Error("useNavigate needs to be inside <PageTransitions>");
  }
  return navigate;
}

export function TransitionLink({
  href,
  ...props
}: ComponentProps<typeof Link> & { href: string }) {
  const navigate = useNavigate();
  return (
    <Link
      href={href}
      onNavigate={(event) => {
        event.preventDefault();
        navigate(href);
      }}
      {...props}
    />
  );
}
