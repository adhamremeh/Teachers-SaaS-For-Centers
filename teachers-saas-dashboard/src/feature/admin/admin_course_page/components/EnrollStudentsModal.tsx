"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { LoaderCircle, Search, X } from "lucide-react";
import AdminModal, { useModalDirty } from "@/core/components/AdminModal";
import PrimaryButton from "@/core/components/primarybutton";
import SecondaryButton from "@/core/components/secondarybutton";
import StatusBadge from "@/core/components/StatusBadge";
import { useToast } from "@/core/components/Toast";
import { useDebounced, useLevelLabel } from "@/core/hooks";
import type { Student } from "@/core/models/types";
import { ApiClientError } from "@/core/services/api";
import { useTranslations } from "@/i18n/use-translations";
import { enrollStudentToCourse, searchStudentsForEnroll } from "../services/coursePageService";

type Results = { key: string; items: Student[]; page: number; totalPages: number; failed?: boolean };

function Highlight({ text, query }: { text: string; query: string }): ReactNode {
  const q = query.trim().toLowerCase();
  const at = q ? text.toLowerCase().indexOf(q) : -1;
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark className="rounded bg-amber-100 px-0.5 text-inherit dark:bg-amber-900/50">{text.slice(at, at + q.length)}</mark>
      {text.slice(at + q.length)}
    </>
  );
}

function Body({ courseId, enrolledIds, onClose, onDone }: { courseId: string; enrolledIds: Set<string>; onClose: () => void; onDone: () => Promise<void> | void }) {
  const t = useTranslations();
  const levelLabel = useLevelLabel();
  const l = t.admin.lessons;
  const toast = useToast();
  const [query, setQuery] = useState("");
  const q = useDebounced(query.trim(), 300);
  const [results, setResults] = useState<Results | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [selected, setSelected] = useState<Map<string, Student>>(new Map());
  const [progress, setProgress] = useState<{ i: number; n: number } | null>(null);
  const [failures, setFailures] = useState<{ name: string; message: string }[]>([]);
  const latest = useRef(0);
  const listRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  useModalDirty(selected.size > 0);

  // Search runs on open and whenever the debounced query changes; stale responses are dropped.
  useEffect(() => {
    const id = ++latest.current;
    searchStudentsForEnroll({ search: q, page: 1 })
      .then((res) => {
        if (id === latest.current) setResults({ key: q, items: res.data || [], page: 1, totalPages: res.meta?.totalPages ?? 1 });
      })
      .catch(() => {
        if (id === latest.current) setResults({ key: q, items: [], page: 1, totalPages: 1, failed: true });
      });
  }, [q]);

  async function loadMore() {
    if (!results || loadingMore) return;
    const id = ++latest.current;
    setLoadingMore(true);
    try {
      const res = await searchStudentsForEnroll({ search: results.key, page: results.page + 1 });
      if (id === latest.current) {
        setResults({ key: results.key, items: [...results.items, ...(res.data || [])], page: results.page + 1, totalPages: res.meta?.totalPages ?? results.totalPages });
      }
    } catch {
      // keep what is shown; the button stays so the teacher can retry
    } finally {
      setLoadingMore(false);
    }
  }

  const loading = results === null || results.key !== q;
  const visible = results && !loading ? results.items.filter((s) => !enrolledIds.has(s.id)) : [];
  const busy = progress !== null;

  function toggle(s: Student) {
    setSelected((prev) => {
      const next = new Map(prev);
      if (next.has(s.id)) next.delete(s.id);
      else next.set(s.id, s);
      return next;
    });
  }

  function boxes() {
    return Array.from(listRef.current?.querySelectorAll<HTMLInputElement>('input[type="checkbox"]') ?? []);
  }

  function onListKey(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const all = boxes();
    const at = all.indexOf(document.activeElement as HTMLInputElement);
    if (at < 0) return;
    e.preventDefault();
    if (e.key === "ArrowDown") all[Math.min(at + 1, all.length - 1)]?.focus();
    else if (at === 0) searchRef.current?.focus();
    else all[at - 1]?.focus();
  }

  function onSearchKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      boxes()[0]?.focus();
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (visible.length === 1) toggle(visible[0]);
    }
  }

  async function enroll() {
    const queue = Array.from(selected.values());
    const bad: { name: string; message: string }[] = [];
    const done = new Set<string>();
    setFailures([]);
    for (let i = 0; i < queue.length; i++) {
      setProgress({ i: i + 1, n: queue.length });
      try {
        await enrollStudentToCourse(courseId, queue[i].id);
        done.add(queue[i].id);
      } catch (err) {
        bad.push({ name: queue[i].name, message: err instanceof ApiClientError ? err.message : "Failed to enroll student" });
      }
    }
    setProgress(null);
    if (bad.length === 0) {
      toast.success(l.toastEnrolledN.replace("{n}", String(done.size)));
      await onDone();
      onClose();
      return;
    }
    setSelected((prev) => new Map(Array.from(prev).filter(([id]) => !done.has(id))));
    setFailures(bad);
    void onDone();
  }

  const n = selected.size;
  return (
    <div className="flex flex-col gap-3">
      <div className="group relative">
        <Search aria-hidden="true" className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          ref={searchRef}
          data-autofocus
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onSearchKey}
          placeholder={l.enrollSearchPlaceholder}
          aria-label={l.enrollSearchPlaceholder}
          className="min-h-11 w-full rounded-xl border border-hairline bg-slate-50/60 ps-10 pe-10 text-sm font-medium text-slate-900 outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 dark:border-hairline dark:bg-slate-800/60 dark:text-white"
        />
        {query ? (
          <button type="button" onClick={() => { setQuery(""); searchRef.current?.focus(); }} aria-label={l.clearSearch} className="absolute end-1 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:cursor-pointer hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200">
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {n > 0 ? (
        <ul className="flex flex-wrap gap-1.5">
          {Array.from(selected.values()).map((s) => (
            <li key={s.id} className="inline-flex max-w-full items-center gap-1 rounded-full bg-primary-fill py-1 ps-3 pe-1 text-xs font-medium text-primary-dark dark:bg-primary/20 dark:text-blue-300">
              <span className="min-w-0 truncate">{s.name}</span>
              <button type="button" disabled={busy} onClick={() => toggle(s)} aria-label={l.removeSelected.replace("{name}", s.name)} className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full hover:cursor-pointer hover:bg-white/60 dark:hover:bg-slate-800">
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <div ref={listRef} onKeyDown={onListKey} className="max-h-[50dvh] overflow-y-auto rounded-xl border border-hairline">
        {loading ? (
          <div className="flex flex-col gap-2 p-2" aria-busy="true">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="shimmer h-12 rounded-lg" />
            ))}
          </div>
        ) : results?.failed ? (
          <p className="p-4 text-center text-sm text-rose-600 dark:text-rose-300">{l.enrollSearchFailed}</p>
        ) : visible.length === 0 ? (
          <p className="p-4 text-center text-sm text-slate-500 dark:text-slate-400">
            {results && results.items.length > 0 ? l.enrollAllEnrolled : l.enrollNoResults.replace("{q}", q)}
          </p>
        ) : (
          <ul>
            {visible.map((s) => (
              <li key={s.id} className="border-b border-hairline last:border-b-0 dark:border-hairline">
                <label className="flex min-h-12 cursor-pointer items-center gap-3 px-3 py-2 hover:bg-slate-50 focus-within:bg-slate-50 dark:hover:bg-slate-800/60 dark:focus-within:bg-slate-800/60">
                  <input type="checkbox" checked={selected.has(s.id)} disabled={busy} onChange={() => toggle(s)} className="h-4 w-4 shrink-0 accent-primary" />
                  <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-light text-sm font-medium text-primary">
                    {s.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-slate-900 dark:text-white"><Highlight text={s.name} query={q} /></span>
                    <span className="bidi-numeric block truncate text-xs text-slate-500 dark:text-slate-400">{s.phone}</span>
                  </span>
                  {s.level ? <StatusBadge variant="course" label={levelLabel(s.level)} className="max-w-24 shrink-0 truncate" /> : null}
                </label>
              </li>
            ))}
          </ul>
        )}
        {!loading && results && results.page < results.totalPages ? (
          <div className="flex justify-center p-2">
            <button type="button" onClick={loadMore} disabled={loadingMore} className="inline-flex min-h-10 items-center gap-2 rounded-xl px-4 text-xs font-medium text-primary hover:cursor-pointer hover:bg-primary-fill disabled:opacity-70 dark:text-blue-300 dark:hover:bg-primary/20">
              {loadingMore ? <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" /> : null}
              {l.loadMore}
            </button>
          </div>
        ) : null}
      </div>

      {failures.length > 0 ? (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          <p>{l.enrollPartialFail}</p>
          <ul className="mt-1 list-disc ps-5">
            {failures.map((f) => (
              <li key={f.name} className="break-words">{f.name}: {f.message}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="sticky -bottom-5 -mx-6 -mb-5 flex flex-wrap items-center justify-between gap-3 border-t border-hairline bg-white px-6 py-3 dark:border-hairline dark:bg-slate-900">
        <span className="bidi-numeric text-xs font-medium text-slate-600 dark:text-slate-300">{l.enrollSelected.replace("{n}", String(n))}</span>
        <div className="flex gap-2">
          <SecondaryButton title={t.common.cancel} fontsize="text-xs" py="py-2" px="px-4" onClick={onClose} />
          <PrimaryButton
            type="button"
            disabled={n === 0 || busy}
            title={progress ? l.enrollProgress.replace("{i}", String(progress.i)).replace("{n}", String(progress.n)) : l.enrollN.replace("{n}", String(n))}
            fontsize="text-xs"
            py="py-2"
            px="px-4"
            onClick={enroll}
          />
        </div>
      </div>
    </div>
  );
}

export default function EnrollStudentsModal({
  open,
  onClose,
  courseId,
  enrolledIds,
  onDone,
}: {
  open: boolean;
  onClose: () => void;
  courseId: string;
  enrolledIds: Set<string>;
  onDone: () => Promise<void> | void;
}) {
  const t = useTranslations();
  // Body mounts only while open, so search, selection and errors reset on every open.
  return (
    <AdminModal open={open} onClose={onClose} title={t.admin.lessons.enrollExistingStudent} maxWidthClass="max-w-lg">
      <Body courseId={courseId} enrolledIds={enrolledIds} onClose={onClose} onDone={onDone} />
    </AdminModal>
  );
}
