"use client";

import { useCallback, useEffect, useState } from "react";
import { CircleHelp, Pencil, Plus, Trash2 } from "lucide-react";
import QuestionImage from "@/core/components/QuestionImage";
import PrimaryButton from "@/core/components/primarybutton";
import SecondaryButton from "@/core/components/secondarybutton";
import AdminModal from "@/core/components/AdminModal";
import SectionBanner from "@/core/components/SectionBanner";
import SearchFilterBar from "@/core/components/SearchFilterBar";
import EmptyState from "@/core/components/EmptyState";
import NoQuizzes from "@/core/components/illustrations/NoQuizzes";
import NoResults from "@/core/components/illustrations/NoResults";
import { SkeletonListRows } from "@/core/components/LoadingSkeleton";
import { useToast } from "@/core/components/Toast";
import { useTranslations } from "@/i18n/use-translations";
import { errorMessage } from "../../admin_assessment/utils";
import QuestionFormModal from "../../admin_questions/components/QuestionFormModal";
import QuestionTypeBadge from "../../admin_questions/components/QuestionTypeBadge";
import {
  deleteQuestion,
  fetchQuestions,
  type BankQuestion,
  type QuestionType,
} from "../../admin_questions/services/questionService";

const PAGE_SIZE = 20;

export default function AdminQuestionsTab() {
  const t = useTranslations();
  const toast = useToast();
  const [items, setItems] = useState<BankQuestion[]>([]);
  const [search, setSearch] = useState("");
  const [type, setType] = useState<QuestionType | "">("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<BankQuestion | null>(null);
  const [toDelete, setToDelete] = useState<BankQuestion | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchQuestions({ search: search.trim(), type, page, limit: PAGE_SIZE });
      setItems(res.data || []);
      setTotalPages(res.meta?.totalPages || 1);
    } catch (err) {
      setError(errorMessage(err, t.admin.assessment.loadFailed));
    } finally {
      setLoading(false);
    }
  }, [search, type, page, t.admin.assessment.loadFailed]);

  useEffect(() => {
    const timer = setTimeout(load, 250); // debounce search typing
    return () => clearTimeout(timer);
  }, [load]);

  async function handleDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteQuestion(toDelete.id);
      setToDelete(null);
      toast.success(t.common.toastDeleted);
      await load();
    } catch (err) {
      setError(errorMessage(err, t.admin.assessment.saveFailed, t.admin.questions.errors));
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="flex w-full flex-col gap-6">
      <SectionBanner
        icon={CircleHelp}
        title={t.admin.questions.title}
        subtitle={t.admin.questions.subtitle}
        action={
          <PrimaryButton
            preicon={Plus}
            title={t.admin.questions.add}
            fontsize="text-xs sm:text-sm"
            py="py-2.5"
            px="px-4"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          />
        }
      />

      <SearchFilterBar
        value={search}
        onChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        placeholder={t.admin.questions.searchPlaceholder}
        rightSlot={
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value as QuestionType | "");
              setPage(1);
            }}
            aria-label={t.admin.questions.typeLabel}
            className="rounded-xl border border-hairline bg-white dark:bg-slate-800 dark:border-hairline dark:text-slate-100 px-3.5 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30"
          >
            <option value="">{t.admin.questions.allTypes}</option>
            {(["mcq", "trueFalse", "complete", "essay"] as const).map((ty) => (
              <option key={ty} value={ty}>
                {t.admin.questions.types[ty]}
              </option>
            ))}
          </select>
        }
      />

      {error ? (
        <div className="flex items-center justify-between gap-4 rounded-card border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-semibold text-rose-700">
          <span>{error}</span>
          <SecondaryButton title={t.common.retry} fontsize="text-xs" py="py-2" px="px-3.5" onClick={load} />
        </div>
      ) : null}

      {loading ? (
        <SkeletonListRows count={4} />
      ) : items.length === 0 ? (
        <EmptyState icon={CircleHelp} illustration={search.trim() || type ? <NoResults /> : <NoQuizzes />} title={t.admin.questions.emptyTitle} description={t.admin.questions.emptyDesc} />
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((q) => (
            <article
              key={q.id}
              className="flex flex-col justify-between gap-4 rounded-panel border border-hairline bg-white p-5 shadow-card dark:border-hairline dark:bg-slate-900 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <QuestionTypeBadge type={q.type} />
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t.admin.questions.usedIn}{" "}
                    <span className="bidi-numeric font-medium text-slate-700 dark:text-slate-200">{q.usageCount ?? 0}</span>
                  </span>
                </div>
                <p dir="auto" className="line-clamp-2 text-sm font-medium text-slate-900 dark:text-white">{q.name}</p>
                {q.imageKey ? <QuestionImage fileKey={q.imageKey} alt={q.name} className="max-h-16" /> : null}
                {q.type === "mcq" && q.choices ? (
                  <p dir="auto" className="truncate text-xs text-slate-500 dark:text-slate-400">{q.choices.join(" · ")}</p>
                ) : null}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditing(q);
                    setFormOpen(true);
                  }}
                  aria-label={t.common.edit}
                  className="rounded-xl border border-hairline bg-slate-50 p-2.5 text-slate-500 dark:text-slate-400 transition-colors hover:cursor-pointer hover:border-primary/40 hover:text-primary dark:border-hairline dark:bg-slate-800"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setToDelete(q)}
                  aria-label={t.common.delete}
                  className="rounded-xl border border-hairline bg-slate-50 p-2.5 text-slate-500 transition-colors hover:cursor-pointer hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:border-hairline dark:bg-slate-800 dark:text-slate-400 dark:hover:border-rose-900 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {totalPages > 1 ? (
        <div className="flex items-center justify-center gap-3">
          <SecondaryButton title={t.admin.questions.previous} fontsize="text-xs" py="py-2" px="px-4" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} />
          <span className="bidi-numeric text-xs font-medium text-slate-600 dark:text-slate-300">
            {page} / {totalPages}
          </span>
          <SecondaryButton title={t.admin.questions.next} fontsize="text-xs" py="py-2" px="px-4" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} />
        </div>
      ) : null}

      <QuestionFormModal open={formOpen} question={editing} onClose={() => setFormOpen(false)} onSaved={() => load()} />

      <AdminModal open={Boolean(toDelete)} onClose={() => setToDelete(null)} title={t.admin.questions.deleteTitle} maxWidthClass="max-w-md">
        <div className="flex flex-col gap-5">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {t.admin.questions.deleteConfirm} <strong className="text-slate-900 dark:text-white">{toDelete?.name}</strong>
          </p>
          <div className="flex justify-end gap-2">
            <SecondaryButton title={t.common.cancel} fontsize="text-xs" py="py-2" px="px-4" onClick={() => setToDelete(null)} />
            <PrimaryButton
              disabled={deleting}
              className="bg-rose-600 hover:bg-rose-700"
              title={deleting ? t.common.deleting : t.common.delete}
              fontsize="text-xs"
              py="py-2"
              px="px-4"
              onClick={handleDelete}
            />
          </div>
        </div>
      </AdminModal>
    </section>
  );
}
