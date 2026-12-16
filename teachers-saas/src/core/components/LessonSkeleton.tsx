"use client";

import { useTranslations } from "@/i18n/use-translations";

export default function LessonSkeleton({ count = 3 }: { count?: number }) {
  const t = useTranslations();
  return (
    <div className="flex w-full flex-col gap-3" aria-busy="true" aria-label={t.lessons.loadingAria}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="w-full rounded-card border border-hairline bg-card p-5 shadow-card">
          <div className="flex items-center justify-between gap-3">
            <div className="h-5 w-2/3 shimmer rounded-lg bg-raised" />
            <div className="h-6 w-6 shimmer rounded-full bg-raised" />
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-hairline pt-3">
            <div className="h-4 w-20 shimmer rounded-lg bg-raised" />
            <div className="h-10 w-36 shimmer rounded-control bg-raised" />
          </div>
        </div>
      ))}
    </div>
  );
}
