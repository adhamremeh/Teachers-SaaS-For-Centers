"use client";

import { useEffect, useState } from "react";
import type { Level } from "@/core/models/types";
import { apiFetch } from "@/core/services/api";
import { useLocale } from "@/i18n/use-translations";

let cache: Promise<Level[]> | null = null;

/** Returns a function that shows a stored level name (English) in the current locale. */
export function useLevelLabel() {
  const locale = useLocale();
  const [levels, setLevels] = useState<Level[]>([]);
  useEffect(() => {
    cache ??= apiFetch<Level[]>("/levels").then((r) => r.data ?? []).catch(() => ((cache = null), []));
    let alive = true;
    void cache.then((l) => alive && setLevels(l));
    return () => {
      alive = false;
    };
  }, []);
  return (raw: string | null | undefined) => {
    if (!raw) return "";
    const n = raw.trim().toLowerCase();
    const m = levels.find((l) => l.nameEn.trim().toLowerCase() === n || l.nameAr.trim().toLowerCase() === n);
    return m ? (locale === "ar" ? m.nameAr : m.nameEn) : raw;
  };
}
