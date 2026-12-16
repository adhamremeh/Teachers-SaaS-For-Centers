"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/core/hooks";

/** Moves its child at ~0.15x scroll speed (clamped to ±40px). Off under reduced motion and below md. */
export default function ParallaxImage({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    const mq = window.matchMedia("(min-width: 768px)");
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = mq.matches ? Math.max(-40, Math.min(40, window.scrollY * 0.15)) : 0;
      el.style.transform = `translate3d(0, ${y}px, 0)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
      el.style.transform = "";
    };
  }, [reduced]);

  return (
    <div ref={ref} className="will-change-transform">
      {children}
    </div>
  );
}
