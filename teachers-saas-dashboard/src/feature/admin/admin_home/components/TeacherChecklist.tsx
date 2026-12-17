"use client";

import { useTranslations } from "@/i18n/use-translations";

type TeacherChecklistProps = {
  teachers: { id: string; name: string }[];
  value: string[];
  onChange: (ids: string[]) => void;
  label: string;
  hint?: string;
};

/** Multi-select of teachers as checkboxes (center: assign students / assistants). */
export default function TeacherChecklist({ teachers, value, onChange, label, hint }: TeacherChecklistProps) {
  const t = useTranslations();
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">{label}</legend>
      {teachers.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">{t.admin.center.noTeachersYet}</p>
      ) : (
        <div className="flex max-h-48 flex-col gap-1 overflow-y-auto rounded-xl border border-hairline p-2 dark:border-hairline">
          {teachers.map((teacher) => (
            <label
              key={teacher.id}
              className="flex min-h-9 items-center gap-2.5 rounded-lg px-2 text-sm text-slate-700 hover:cursor-pointer hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <input
                type="checkbox"
                checked={value.includes(teacher.id)}
                onChange={(e) =>
                  onChange(e.target.checked ? [...value, teacher.id] : value.filter((id) => id !== teacher.id))
                }
                className="h-4 w-4 accent-primary"
              />
              <span dir="auto" className="truncate">{teacher.name}</span>
            </label>
          ))}
        </div>
      )}
      {hint ? <p className="text-xs text-slate-500 dark:text-slate-400">{hint}</p> : null}
    </fieldset>
  );
}
