"use client";

import { useEffect, useRef, useState } from "react";
import { fetchPlatformStatistics } from "@/feature/admin/admin_home/services/adminHomeService";

type PendingGrading = { quizzes: number; homeworks: number; total: number; bump: number };

export const GRADING_CHANGED = "grading:changed";

/** Pending-grading counts: polls every 60s while visible, refetches on tab focus and on `grading:changed`. `bump` increments when the total goes up. */
export function usePendingGrading(enabled = true): PendingGrading | null {
  const [state, setState] = useState<PendingGrading | null>(null);
  const lastTotal = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    const load = () => {
      fetchPlatformStatistics()
        .then((s) => {
          if (!alive) return;
          const { quizzes, homeworks, total } = s.data.pendingGrading;
          const grew = lastTotal.current !== null && total > lastTotal.current;
          lastTotal.current = total;
          setState((cur) => ({ quizzes, homeworks, total, bump: (cur?.bump ?? 0) + (grew ? 1 : 0) }));
        })
        .catch(() => {}); // keep the last value, stay silent
    };
    const tick = () => {
      if (document.visibilityState === "visible") load();
    };
    load();
    const id = window.setInterval(tick, 60_000);
    document.addEventListener("visibilitychange", tick);
    window.addEventListener(GRADING_CHANGED, load);
    return () => {
      alive = false;
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener(GRADING_CHANGED, load);
    };
  }, [enabled]);

  return state;
}
