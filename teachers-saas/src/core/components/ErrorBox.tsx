"use client";

import { useTranslations } from "@/i18n/use-translations";

export default function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const t = useTranslations();
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-hairline bg-card p-4 text-sm text-ink shadow-card">
      <span className="flex items-center gap-2"><span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />{message}</span>
      {onRetry ? (
        <button type="button" onClick={onRetry} className="h-9 rounded-control border border-hairline-strong bg-card px-3 text-xs font-medium text-ink transition-colors hover:cursor-pointer hover:bg-raised">
          {t.common.retry}
        </button>
      ) : null}
    </div>
  );
}
