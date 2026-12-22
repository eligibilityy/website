"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAnimate, useReducedMotion } from "motion/react";
import {
  createContext,
  use,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  type ComponentProps,
  type ReactNode,
} from "react";
import { EASE_OUT } from "@/lib/motion";

type Navigation = {
  navigate: (href: string) => void;
  morph: (href: string) => void;
};

const NavigateContext = createContext<Navigation | null>(null);

export function PageTransitions({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const leaving = useRef(false);
  const morphing = useRef(false);
  const shownPath = useRef(pathname);

  const navigate = useCallback(
    async (href: string) => {
      if (leaving.current) return;
      morphing.current = false;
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

  const morph = useCallback(
    (href: string) => {
      morphing.current = "startViewTransition" in document;
      router.push(href, { transitionTypes: ["morph"] });
    },
    [router],
  );

  const navigation = useMemo(() => ({ navigate, morph }), [navigate, morph]);

  useLayoutEffect(() => {
    if (shownPath.current === pathname) return;
    shownPath.current = pathname;
    leaving.current = false;
    if (morphing.current) {
      morphing.current = false;
      return;
    }
    animate(
      scope.current,
      { opacity: [0, 1], filter: ["blur(4px)", "blur(0px)"] },
      { duration: reduceMotion ? 0 : 0.25, ease: EASE_OUT },
    ).then(() => {
      animate(scope.current, { filter: "none" }, { duration: 0 });
    });
  }, [animate, pathname, reduceMotion, scope]);

  return (
    <NavigateContext value={navigation}>
      <div ref={scope}>{children}</div>
    </NavigateContext>
  );
}

function useNavigation() {
  const navigation = use(NavigateContext);
  if (!navigation) {
    throw new Error("Navigation needs to be inside <PageTransitions>");
  }
  return navigation;
}

export const useNavigate = () => useNavigation().navigate;
export const useMorph = () => useNavigation().morph;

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
