"use client";

import { useTranslations } from "@/i18n/use-translations";
import { Search, X } from "lucide-react";

export type LessonStatusFilter = "all" | "completed" | "notCompleted";
export type LessonSort = "course" | "newest";

const selectClass =
  "rounded-xl border border-hairline bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 dark:border-hairline dark:bg-slate-900 dark:text-slate-200";

export default function LessonFilterBar({
  search,
  onSearch,
  status,
  onStatus,
  sort,
  onSort,
}: {
  search: string;
  onSearch: (value: string) => void;
  status: LessonStatusFilter;
  onStatus: (value: LessonStatusFilter) => void;
  sort: LessonSort;
  onSort: (value: LessonSort) => void;
}) {
  const t = useTranslations().lessons;
  return (
    <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="group relative flex-1 sm:max-w-md">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-primary"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder={t.searchPlaceholder}
          aria-label={t.searchPlaceholder}
          className="w-full rounded-xl border border-hairline bg-white py-2.5 pe-9 ps-10 text-sm font-medium text-slate-800 shadow-xs transition-colors placeholder:font-normal placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 dark:border-hairline dark:bg-slate-900 dark:text-slate-100"
        />
        {search ? (
          <button
            type="button"
            onClick={() => onSearch("")}
            className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:cursor-pointer hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label={t.clearSearch}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select value={status} onChange={(e) => onStatus(e.target.value as LessonStatusFilter)} aria-label={t.filterStatus} className={selectClass}>
          <option value="all">{t.filterAll}</option>
          <option value="completed">{t.filterCompleted}</option>
          <option value="notCompleted">{t.filterNotCompleted}</option>
        </select>
        <select value={sort} onChange={(e) => onSort(e.target.value as LessonSort)} aria-label={t.sortLessons} className={selectClass}>
          <option value="course">{t.sortCourse}</option>
          <option value="newest">{t.sortNewest}</option>
        </select>
      </div>
    </div>
  );
}
