"use client";

import { GraduationCap } from "lucide-react";
import { useTranslations } from "@/i18n/use-translations";

export default function Footer() {
  const t = useTranslations();

  return (
    <footer className="mt-20 w-full border-t border-hairline bg-sunken px-4 py-10 text-ink-3 sm:px-6 sm:py-12 lg:px-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 sm:gap-8 lg:gap-10">
        <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <div className="flex w-full items-center justify-center gap-3 sm:w-auto sm:justify-start">
            <div className="rounded-control bg-primary p-2.5">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <div className="flex flex-col items-center sm:items-start">
              <p className="text-sm font-medium text-ink sm:text-base">{t.header.teacherName}</p>
              <p className="text-xs sm:text-xs">{t.header.tagline}</p>
            </div>
          </div>
        </div>

        <div className="w-full border-t border-hairline" />

        <div className="flex flex-col gap-2 text-center text-xs sm:flex-row sm:justify-between sm:text-left sm:text-xs">
          <p>{t.footer.copyright}</p>
          <p>{t.footer.contact}</p>
        </div>
      </div>
    </footer>
  );
}
