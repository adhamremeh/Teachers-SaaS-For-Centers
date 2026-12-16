"use client";

import { usePathname } from "next/navigation";
import arabic from "./dictionaries/ar.json";
import english from "./dictionaries/en.json";

export type Locale = "ar" | "en";

export function useLocale(): Locale {
  return usePathname().split("/")[1] === "ar" ? "ar" : "en";
}

export function useTranslations() {
  return useLocale() === "ar" ? arabic : english;
}

/** Replaces `{key}` placeholders in a dictionary template. */
export function fmt(template: string, vars: Record<string, string | number> = {}) {
  return template.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

/**
 * Picks `<base>_<category>` (one/two/few/many/other) from a dictionary section by
 * Intl.PluralRules, falling back to `<base>_other`, and interpolates `{n}`.
 */
export function plural(section: object, base: string, n: number, locale: Locale, vars: Record<string, string | number> = {}) {
  const dict = section as Record<string, string>;
  const category = new Intl.PluralRules(locale).select(n);
  return fmt(dict[`${base}_${category}`] ?? dict[`${base}_other`] ?? "", { n, ...vars });
}

export function formatDate(iso: string, locale: Locale): string {
  return new Date(iso).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US");
}
