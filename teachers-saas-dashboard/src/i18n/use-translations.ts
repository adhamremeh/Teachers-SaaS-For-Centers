"use client";

import { usePathname } from "next/navigation";
import arabic from "./dictionaries/ar.json";
import english from "./dictionaries/en.json";

export function useTranslations() {
  const pathname = usePathname();
  return pathname.split("/")[1] === "ar" ? arabic : english;
}

export function useLocale(): "ar" | "en" {
  return usePathname().split("/")[1] === "ar" ? "ar" : "en";
}
