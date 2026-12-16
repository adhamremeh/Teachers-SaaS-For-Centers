"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { useTranslations } from "@/i18n/use-translations";
import type { StudentAssessment } from "../services/assessmentService";

type AssessmentStatusFilter = "all" | "todo" | "upcoming" | "done" | "closed";
type AssessmentSort = "deadline" | "name";

const GROUPS: Record<Exclude<AssessmentStatusFilter, "all">, string[]> = {
  todo: ["open", "in_progress"],
  upcoming: ["upcoming"],
  done: ["submitted", "awaiting_grading", "graded"],
  closed: ["closed"],
};

const selectClass =
  "rounded-xl border border-hairline bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 outline-none hover:cursor-pointer focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 dark:border-hairline dark:bg-slate-900 dark:text-slate-200";

export function useAssessmentFilter(list: StudentAssessment[] | null) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<AssessmentStatusFilter>("all");
  const [sort, setSort] = useState<AssessmentSort>("deadline");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const time = (a: StudentAssessment) => (a.closeAt ? new Date(a.closeAt).getTime() : Infinity);
    return (list ?? [])
      .filter(
        (a) =>
          (!q || a.name.toLowerCase().includes(q) || a.courseName.toLowerCase().includes(q)) &&
          (status === "all" || GROUPS[status].includes(a.myStatus)),
      )
      .sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : time(a) - time(b)));
  }, [list, search, status, sort]);

  const clear = () => {
    setSearch("");
    setStatus("all");
  };
  return { search, setSearch, status, setStatus, sort, setSort, filtered, clear };
}

export default function AssessmentFilterBar({ f }: { f: ReturnType<typeof useAssessmentFilter> }) {
  const t = useTranslations().assessmentFilter;
  return (
    <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="group relative flex-1 sm:max-w-md">
        <Search aria-hidden="true" className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-primary" />
        <input
          type="text"
          value={f.search}
          onChange={(e) => f.setSearch(e.target.value)}
          placeholder={t.searchPlaceholder}
          aria-label={t.searchPlaceholder}
          className="w-full rounded-xl border border-hairline bg-white py-2.5 pe-9 ps-10 text-sm font-medium text-slate-800 shadow-xs transition-colors placeholder:font-normal placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 dark:border-hairline dark:bg-slate-900 dark:text-slate-100"
        />
        {f.search ? (
          <button
            type="button"
            onClick={() => f.setSearch("")}
            aria-label={t.clearSearch}
            className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:cursor-pointer hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <select value={f.status} onChange={(e) => f.setStatus(e.target.value as AssessmentStatusFilter)} aria-label={t.filterStatus} className={selectClass}>
          <option value="all">{t.all}</option>
          <option value="todo">{t.todo}</option>
          <option value="upcoming">{t.upcoming}</option>
          <option value="done">{t.done}</option>
          <option value="closed">{t.closed}</option>
        </select>
        <select value={f.sort} onChange={(e) => f.setSort(e.target.value as AssessmentSort)} aria-label={t.sort} className={selectClass}>
          <option value="deadline">{t.sortDeadline}</option>
          <option value="name">{t.sortName}</option>
        </select>
      </div>
    </div>
  );
}
