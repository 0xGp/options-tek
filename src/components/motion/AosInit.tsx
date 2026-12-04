"use client";

import { useEffect } from "react";
import AOS from "aos";
import "aos/dist/aos.css";

/**
 * Animate On Scroll — init once; Lenis scroll sync handled in SmoothScroll.
 */
export function AosInit() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    AOS.init({
      duration: 720,
      easing: "ease-out-cubic",
      once: true,
      offset: 72,
      disable: reduce,
    });

    const onResize = () => AOS.refresh();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return null;
}
