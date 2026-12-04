"use client";

import { ReactLenis, useLenis } from "lenis/react";
import { usePathname } from "next/navigation";
import {
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AosInit } from "@/components/motion/AosInit";

/**
 * scroll-experience: enhance native scroll (Lenis) on marketing pages.
 * Desk routes keep native wheel so each panel scrolls independently.
 *
 * Pathname is read inside Suspense so dynamic routes can prerender.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<NativeScroll>{children}</NativeScroll>}>
      <SmoothScrollInner>{children}</SmoothScrollInner>
    </Suspense>
  );
}

function NativeScroll({ children }: { children: ReactNode }) {
  return (
    <>
      <AosInit />
      {children}
    </>
  );
}

function SmoothScrollInner({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [reduce, setReduce] = useState(false);
  const deskRoute =
    pathname.startsWith("/terminal") ||
    pathname.startsWith("/positions") ||
    pathname.startsWith("/pnl");

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduce(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  if (reduce || deskRoute) {
    return <NativeScroll>{children}</NativeScroll>;
  }

  return (
    <ReactLenis
      root
      options={{
        autoRaf: true,
        duration: 1.05,
        lerp: 0.1,
        smoothWheel: true,
        allowNestedScroll: true,
        prevent: (node) =>
          node.classList?.contains("desk-scroll") ||
          Boolean(node.closest?.("[data-lenis-prevent]")),
      }}
    >
      <AosInit />
      {children}
      <ScrollProgress />
    </ReactLenis>
  );
}

function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);
  const lastRefresh = useRef(0);

  useLenis((lenis) => {
    const node = bar.current;
    if (!node) return;
    node.style.transform = `scaleX(${lenis.progress})`;
    const now = performance.now();
    if (now - lastRefresh.current > 120) {
      lastRefresh.current = now;
      void import("aos").then((mod) => mod.default.refresh());
    }
  });

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-[110] h-0.5 bg-transparent"
      aria-hidden
    >
      <div
        ref={bar}
        className="h-full origin-left bg-brand-accent"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}
