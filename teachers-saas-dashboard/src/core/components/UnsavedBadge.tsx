"use client";

import { useTranslations } from "@/i18n/use-translations";

export default function UnsavedBadge() {
  const t = useTranslations().common;
  return (
    <span
      role="status"
      className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-2"
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-500" />
      {t.unsavedChanges}
    </span>
  );
}
