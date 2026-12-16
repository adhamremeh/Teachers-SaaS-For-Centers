"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import QuestionImage from "@/core/components/QuestionImage";
import AdminModal from "@/core/components/AdminModal";
import PrimaryButton from "@/core/components/primarybutton";
import SecondaryButton from "@/core/components/secondarybutton";
import { useTranslations } from "@/i18n/use-translations";
import QuestionFormModal from "../../admin_questions/components/QuestionFormModal";
import QuestionTypeBadge from "../../admin_questions/components/QuestionTypeBadge";
import { fetchQuestions, type BankQuestion, type QuestionType } from "../../admin_questions/services/questionService";
import { errorMessage } from "../utils";

type Props = {
  open: boolean;
  excludeIds: string[];
  onClose: () => void;
  onAdd: (questions: BankQuestion[]) => void;
};

function PickerBody({ excludeIds, onClose, onAdd }: Omit<Props, "open">) {
  const t = useTranslations();
  const [search, setSearch] = useState("");
  const [type, setType] = useState<QuestionType | "">("");
  const [result, setResult] = useState<{ key: string; rows: BankQuestion[] } | null>(null);
  const [selected, setSelected] = useState<Map<string, BankQuestion>>(new Map());
  const [error, setError] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);

  const key = `${search.trim()}|${type}`;
  const loading = result?.key !== key;
  const rows = result?.rows ?? [];

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const res = await fetchQuestions({ search: search.trim(), type, limit: 50 });
        setResult({ key, rows: res.data || [] });
        setError(null);
      } catch (err) {
        setError(errorMessage(err, t.admin.assessment.loadFailed));
        setResult({ key, rows: [] });
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [key, search, type, t.admin.assessment.loadFailed]);

  function toggle(q: BankQuestion) {
    setSelected((prev) => {
      const next = new Map(prev);
      if (next.has(q.id)) next.delete(q.id);
      else next.set(q.id, q);
      return next;
    });
  }

  function handleCreated(q: BankQuestion) {
    setResult((r) => (r ? { ...r, rows: [q, ...r.rows] } : r));
    setSelected((prev) => new Map(prev).set(q.id, q));
  }

  return (
    <>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.admin.questions.searchPlaceholder}
              className="flex-1 rounded-xl border border-hairline bg-slate-50/60 dark:bg-slate-800/60 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white"
            />
            <select
              value={type}
              onChange={(e) => setType(e.target.value as QuestionType | "")}
              className="rounded-xl border border-hairline bg-white dark:bg-slate-800 dark:border-hairline dark:text-slate-100 px-3.5 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30"
            >
              <option value="">{t.admin.questions.allTypes}</option>
              {(["mcq", "trueFalse", "complete", "essay"] as const).map((ty) => (
                <option key={ty} value={ty}>
                  {t.admin.questions.types[ty]}
                </option>
              ))}
            </select>
            <SecondaryButton
              preicon={Plus}
              title={t.admin.assessment.newQuestion}
              fontsize="text-xs"
              py="py-2"
              px="px-3.5"
              onClick={() => setNewOpen(true)}
            />
          </div>

          {error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">{error}</div>
          ) : null}

          <div className="flex max-h-[45vh] flex-col gap-2 overflow-y-auto">
            {loading ? (
              <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">{t.common.loading}</p>
            ) : rows.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">{t.admin.assessment.noQuestionsFound}</p>
            ) : (
              rows.map((q) => {
                const added = excludeIds.includes(q.id);
                return (
                  <label
                    key={q.id}
                    className={`flex items-start gap-3 rounded-xl border px-3.5 py-3 ${
                      added
                        ? "cursor-not-allowed border-hairline bg-slate-50 dark:bg-slate-800/60 opacity-60"
                        : "border-hairline hover:cursor-pointer hover:border-primary/40"
                    }`}
                  >
                    <input
                      type="checkbox"
                      disabled={added}
                      checked={selected.has(q.id)}
                      onChange={() => toggle(q)}
                      className="mt-1 h-4 w-4 accent-primary"
                    />
                    <div className="flex min-w-0 flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <QuestionTypeBadge type={q.type} />
                        {added ? (
                          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.admin.assessment.alreadyAdded}</span>
                        ) : null}
                      </div>
                      <p dir="auto" className="line-clamp-2 text-sm font-semibold text-slate-900 dark:text-white">{q.name}</p>
                      {q.imageKey ? <QuestionImage fileKey={q.imageKey} alt={q.name} className="max-h-12" /> : null}
                    </div>
                  </label>
                );
              })
            )}
          </div>

          <div className="flex justify-end gap-2 border-t border-hairline pt-4">
            <SecondaryButton title={t.common.cancel} fontsize="text-xs" py="py-2.5" px="px-4" onClick={onClose} />
            <PrimaryButton
              disabled={selected.size === 0}
              title={`${t.admin.assessment.addSelected} (${selected.size})`}
              fontsize="text-xs"
              py="py-2.5"
              px="px-5"
              onClick={() => {
                onAdd([...selected.values()]);
                onClose();
              }}
            />
          </div>
        </div>
      <QuestionFormModal open={newOpen} onClose={() => setNewOpen(false)} onSaved={handleCreated} />
    </>
  );
}

export default function QuestionPickerModal({ open, excludeIds, onClose, onAdd }: Props) {
  const t = useTranslations();
  return (
    <AdminModal
      open={open}
      onClose={onClose}
      title={t.admin.assessment.pickerTitle}
      subtitle={t.admin.assessment.pickerSubtitle}
      maxWidthClass="max-w-2xl"
    >
      <PickerBody excludeIds={excludeIds} onClose={onClose} onAdd={onAdd} />
    </AdminModal>
  );
}
