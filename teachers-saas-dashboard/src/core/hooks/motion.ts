"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";

const RM_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeRM(cb: () => void) {
  const mq = window.matchMedia(RM_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeRM,
    () => window.matchMedia(RM_QUERY).matches,
    () => false,
  );
}

export function useInView<T extends Element>(
  options: { once?: boolean; threshold?: number } = {},
): [RefObject<T | null>, boolean] {
  const { once = true, threshold = 0.15 } = options;
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      const id = requestAnimationFrame(() => setInView(true));
      return () => cancelAnimationFrame(id);
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [once, threshold]);

  return [ref, inView];
}

export function useCountUp(
  target: number,
  { duration = 1200, start = true, from = 0 }: { duration?: number; start?: boolean; from?: number } = {},
): number {
  const reduced = useReducedMotion();
  const [value, setValue] = useState(from);
  // Last shown value: a changed target (e.g. a refresh) counts up from here, not from 0.
  const last = useRef(from);

  useEffect(() => {
    if (reduced || !start) return;
    const decimals = (String(target).split(".")[1] || "").length;
    const t0 = performance.now();
    const base = last.current;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min((now - t0) / duration, 1);
      const eased = 1 - (1 - t) ** 3;
      const v = base + (target - base) * eased;
      const shown = decimals ? Number(v.toFixed(decimals)) : Math.round(v);
      last.current = shown;
      setValue(shown);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, start, reduced]);

  if (reduced) return target;
  return start ? value : 0;
}

/** Current time, re-rendered every `intervalMs` (0 or less = no ticking). Pauses while the tab is hidden. */
export function useNow(intervalMs: number): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (intervalMs <= 0) return;
    const tick = () => {
      if (!document.hidden) setNow(Date.now());
    };
    const id = window.setInterval(tick, intervalMs);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [intervalMs]);

  return now;
}
