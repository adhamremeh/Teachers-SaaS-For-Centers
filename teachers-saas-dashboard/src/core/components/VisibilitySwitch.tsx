"use client";

import { useTranslations } from "@/i18n/use-translations";

/** Accessible on/off switch for "visible to students". 44px-tall hit area, knob moves with transform. */
export default function VisibilitySwitch({
  checked,
  busy,
  onToggle,
}: {
  checked: boolean;
  busy?: boolean;
  onToggle: () => void;
}) {
  const t = useTranslations().common;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={t.visibleToStudents}
      disabled={busy}
      onClick={onToggle}
      className="group/switch inline-flex min-h-11 items-center gap-2 rounded-control px-1 text-xs font-medium text-ink-2 hover:cursor-pointer disabled:cursor-wait disabled:opacity-60"
    >
      <span
        aria-hidden="true"
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors duration-200 ${checked ? "bg-primary" : "bg-hairline-strong"}`}
      >
        <span
          className={`absolute start-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-xs transition-transform duration-200 ${checked ? "translate-x-4 rtl:-translate-x-4" : ""}`}
        />
      </span>
      <span>{checked ? t.visible : t.hidden}</span>
    </button>
  );
}
