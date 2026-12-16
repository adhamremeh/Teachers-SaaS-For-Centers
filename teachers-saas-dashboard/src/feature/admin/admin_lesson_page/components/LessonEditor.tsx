"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  ExternalLink,
  CircleHelp,
  FileText,
  Layers,
  Plus,
  Save,
  Trash2,
  UploadCloud,
  Video,
} from "lucide-react";
import PrimaryButton from "@/core/components/primarybutton";
import UnsavedBadge from "@/core/components/UnsavedBadge";
import { useToast } from "@/core/components/Toast";
import { useDebounced, useUnsavedChangesGuard } from "@/core/hooks";
import SecondaryButton from "@/core/components/secondarybutton";
import SectionBanner from "@/core/components/SectionBanner";
import StatusBadge from "@/core/components/StatusBadge";
import type { Lesson, LessonContentType, LessonMiniQuizQuestion, LessonSections } from "@/core/models/types";
import { ApiClientError } from "@/core/services/api";
import { useTranslations } from "@/i18n/use-translations";
import {
  fetchLesson,
  requestDownloadUrl,
  updateLessonDetails,
  MAX_LESSON_FILE_BYTES,
  uploadFileToMinio,
} from "../services/lessonPageService";
import LessonPreview from "./LessonPreview";

type EditableSection = {
  key: string;
  title: string;
  type: LessonContentType;
  url: string;
  text: string;
};

function parseSectionsToList(sections: LessonSections | undefined): EditableSection[] {
  if (!sections || typeof sections !== "object") return [];
  return Object.entries(sections).map(([key, sec]) => {
    const content = sec?.content;
    const firstItem = Array.isArray(content)
      ? content[0]
      : typeof content === "object" && content !== null
        ? content
        : null;

    return {
      key,
      title: sec?.title || key,
      type: firstItem?.type || "video",
      url: firstItem?.url || "",
      text: typeof content === "string" ? content : firstItem?.text || "",
    };
  });
}

function serializeSectionsList(list: EditableSection[]): LessonSections {
  const result: LessonSections = {};
  list.forEach((item, index) => {
    const key = item.key.trim() || `section_${index + 1}`;
    result[key] = {
      title: item.title.trim() || key,
      content: {
        type: item.type,
        title: item.title.trim() || key,
        ...(item.url.trim() ? { url: item.url.trim() } : {}),
        ...(item.text.trim() ? { text: item.text.trim() } : {}),
      },
    };
  });
  return result;
}

function formatSize(bytes: number) {
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

const TRUE_FALSE = ["True", "False"];
const newQuestion = (): LessonMiniQuizQuestion => ({
  id: `q_${Date.now()}`,
  type: "mcq",
  name: "",
  choices: ["", "", "", ""],
  correctAnswer: "",
});

/** Mirrors the server's miniQuiz validation. Returns true when valid. */
function isMiniQuizValid(list: LessonMiniQuizQuestion[]): boolean {
  return list.every((q) => {
    if (!q.name.trim() || !q.choices.includes(q.correctAnswer) || !q.correctAnswer) return false;
    if (q.type === "trueFalse") return true;
    const choices = q.choices.map((c) => c.trim());
    return choices.every(Boolean) && new Set(choices).size === choices.length;
  });
}

export default function LessonEditor({
  lessonId,
  onLessonLoaded,
}: {
  lessonId: string;
  onLessonLoaded?: (lesson: Lesson) => void;
}) {
  const t = useTranslations();
  const toast = useToast();
  const onLessonLoadedRef = useRef(onLessonLoaded);
  onLessonLoadedRef.current = onLessonLoaded;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [order, setOrder] = useState(1);
  const [isVisible, setIsVisible] = useState(true);
  const [sectionsList, setSectionsList] = useState<EditableSection[]>([]);
  const [miniQuiz, setMiniQuiz] = useState<LessonMiniQuizQuestion[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [uploadPct, setUploadPct] = useState(0);
  const [fileInfo, setFileInfo] = useState<Record<string, { name: string; size: number }>>({});
  const [savedSnapshot, setSavedSnapshot] = useState<string | null>(null);
  const [courseId, setCourseId] = useState("");
  const [view, setView] = useState<"edit" | "preview">("edit");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");

  const snapshot = JSON.stringify({ name, order, isVisible, sectionsList, miniQuiz });
  const dirty = savedSnapshot !== null && snapshot !== savedSnapshot;
  const guard = useUnsavedChangesGuard(dirty);

  // Student preview renders the unsaved state, debounced so typing stays smooth.
  const previewInput = useMemo(
    () => ({ name, order, sections: serializeSectionsList(sectionsList), miniQuiz }),
    [name, order, sectionsList, miniQuiz]
  );
  const preview = useDebounced(previewInput, 300);

  const loadLesson = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchLesson(lessonId);
      const lesson = res.data;
      setName(lesson.name);
      setCourseId(lesson.courseId ?? lesson.course_id ?? "");
      setOrder(lesson.order);
      setIsVisible(lesson.isVisible ?? lesson.is_visible ?? true);
      const loadedSections = parseSectionsToList(lesson.sections);
      setSectionsList(loadedSections);
      setMiniQuiz(lesson.miniQuiz ?? []);
      setSavedSnapshot(
        JSON.stringify({
          name: lesson.name,
          order: lesson.order,
          isVisible: lesson.isVisible ?? lesson.is_visible ?? true,
          sectionsList: loadedSections,
          miniQuiz: lesson.miniQuiz ?? [],
        })
      );
      onLessonLoadedRef.current?.(lesson);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to load lesson");
    } finally {
      setLoading(false);
    }
  }, [lessonId]);

  useEffect(() => {
    loadLesson();
  }, [loadLesson]);

  function addSection() {
    const nextIndex = sectionsList.length + 1;
    setSectionsList((prev) => [
      ...prev,
      {
        key: `section_${Date.now()}`,
        title: `Section ${nextIndex}`,
        type: "video",
        url: "",
        text: "",
      },
    ]);
  }

  function updateSection(key: string, patch: Partial<EditableSection>) {
    setSectionsList((prev) =>
      prev.map((sec) => (sec.key === key ? { ...sec, ...patch } : sec))
    );
  }

  function removeSection(key: string) {
    setSectionsList((prev) => prev.filter((sec) => sec.key !== key));
  }

  function updateQuestion(id: string, patch: Partial<LessonMiniQuizQuestion>) {
    setMiniQuiz((prev) => prev.map((q) => (q.id === id ? { ...q, ...patch } : q)));
  }

  function changeQuestionType(id: string, type: LessonMiniQuizQuestion["type"]) {
    updateQuestion(
      id,
      type === "trueFalse"
        ? { type, choices: TRUE_FALSE, correctAnswer: "" }
        : { type, choices: ["", "", "", ""], correctAnswer: "" }
    );
  }

  function updateChoice(q: LessonMiniQuizQuestion, index: number, value: string) {
    const choices = q.choices.map((c, i) => (i === index ? value : c));
    updateQuestion(q.id, { choices, correctAnswer: q.correctAnswer === q.choices[index] ? value : q.correctAnswer });
  }

  function removeChoice(q: LessonMiniQuizQuestion, index: number) {
    updateQuestion(q.id, {
      choices: q.choices.filter((_, i) => i !== index),
      correctAnswer: q.correctAnswer === q.choices[index] ? "" : q.correctAnswer,
    });
  }

  async function handleFileUpload(sectionKey: string, e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_LESSON_FILE_BYTES) {
      setError(t.admin.lessonEditor.fileTooLarge);
      e.target.value = "";
      return;
    }
    setUploadingKey(sectionKey);
    setUploadPct(0);
    setFileInfo((prev) => ({ ...prev, [sectionKey]: { name: file.name, size: file.size } }));
    setError(null);
    try {
      const fileKey = await uploadFileToMinio(file, setUploadPct);
      updateSection(sectionKey, { url: fileKey });
    } catch (err) {
      setError(
        err instanceof ApiClientError && err.code === "FILE_TOO_LARGE"
          ? t.admin.lessonEditor.fileTooLarge
          : err instanceof Error
            ? err.message
            : "MinIO upload failed",
      );
    } finally {
      setUploadingKey(null);
      e.target.value = "";
    }
  }

  async function handlePreviewFile(urlOrKey: string) {
    if (!urlOrKey.trim()) return;
    if (urlOrKey.startsWith("http://") || urlOrKey.startsWith("https://")) {
      window.open(urlOrKey, "_blank", "noopener,noreferrer");
      return;
    }
    try {
      const res = await requestDownloadUrl(urlOrKey);
      window.open(res.data.downloadUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to generate preview URL");
    }
  }

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    if (!isMiniQuizValid(miniQuiz)) {
      setError(t.admin.lessonEditor.miniQuizInvalid);
      setSaving(false);
      return;
    }
    try {
      const res = await updateLessonDetails(lessonId, {
        name: name.trim(),
        order: Number(order) || 1,
        isVisible,
        sections: serializeSectionsList(sectionsList),
        miniQuiz,
      });
      onLessonLoaded?.(res.data);
      setSavedSnapshot(snapshot);
      toast.success(t.admin.lessonEditor.savedSuccess);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to save lesson");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="h-80 w-full animate-pulse rounded-panel border border-hairline bg-white dark:border-hairline dark:bg-slate-900 p-6 shadow-card" />
    );
  }

  return (
    <>
    {guard}
    <form onSubmit={handleSave} className="flex flex-col gap-6 pb-4">
      <SectionBanner
        icon={Video}
        title={t.admin.lessonEditor.detailsTitle}
        subtitle={t.admin.lessonEditor.detailsSubtitle}
        action={
          <div className="hidden flex-wrap items-center gap-3 xl:flex">
            {dirty ? <UnsavedBadge /> : null}
            <PrimaryButton
              type="submit"
              disabled={saving}
              preicon={Save}
              title={saving ? t.common.saving : t.common.save}
              fontsize="text-xs sm:text-sm"
              py="py-2.5"
              px="px-4"
            />
          </div>
        }
      />

      {error ? (
        <div className="flex items-center justify-between gap-4 rounded-card border border-rose-200 bg-rose-50 px-5 py-3 text-xs font-semibold text-rose-700">
          <span>{error}</span>
          <SecondaryButton title={t.common.retry} fontsize="text-xs" py="py-1.5" px="px-3" onClick={loadLesson} />
        </div>
      ) : null}

      <div role="tablist" aria-label={t.admin.lessonEditor.preview.switchAria} className="sticky top-16 z-20 grid grid-cols-2 gap-1 rounded-card border border-hairline bg-white/95 p-1 backdrop-blur xl:hidden dark:border-hairline dark:bg-slate-900/95">
        {(["edit", "preview"] as const).map((v) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={view === v}
            onClick={() => setView(v)}
            className={`min-h-10 rounded-xl px-3 py-2 text-xs font-medium transition-colors hover:cursor-pointer ${
              view === v ? "bg-primary text-white" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            {v === "edit" ? t.admin.lessonEditor.preview.edit : t.admin.lessonEditor.preview.previewTab}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-6 xl:grid xl:grid-cols-2 xl:items-start xl:gap-6">
      <div className={`${view === "edit" ? "flex" : "hidden"} min-w-0 flex-col gap-6 xl:flex`}>
      <div className="flex flex-col gap-4 rounded-panel border border-hairline bg-white dark:border-hairline dark:bg-slate-900 p-6 shadow-card">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div className="flex flex-col gap-1.5 sm:col-span-3">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">{t.admin.lessons.nameLabel}</label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-xl border border-hairline bg-slate-50/60 dark:bg-slate-800/60 px-3.5 py-2.5 text-sm font-medium text-slate-900 dark:text-white outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">{t.admin.lessons.orderLabel}</label>
            <input
              type="number"
              min={1}
              required
              value={order}
              onChange={(e) => setOrder(Number(e.target.value) || 1)}
              className="bidi-numeric rounded-xl border border-hairline bg-slate-50/60 dark:bg-slate-800/60 px-3.5 py-2.5 text-sm font-medium text-slate-900 dark:text-white outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus:bg-white"
            />
          </div>
        </div>

        <label className="flex items-center gap-2.5 rounded-xl border border-hairline bg-slate-50 dark:bg-slate-800/60 px-4 py-3 text-xs font-medium text-slate-700 dark:text-slate-300 hover:cursor-pointer">
          <input
            type="checkbox"
            checked={isVisible}
            onChange={(e) => setIsVisible(e.target.checked)}
            className="h-4 w-4 accent-primary"
          />
          <span>{t.admin.lessons.visibleLabel}</span>
        </label>
      </div>

      <div className="flex flex-col gap-4 rounded-panel border border-hairline bg-white dark:border-hairline dark:bg-slate-900 p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-light text-primary">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-medium text-slate-900 dark:text-white">
                {t.admin.lessonEditor.sectionsTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.admin.lessonEditor.sectionsSubtitle}</p>
            </div>
          </div>

          <SecondaryButton
            preicon={Plus}
            title={t.admin.lessonEditor.addSection}
            fontsize="text-xs"
            py="py-2"
            px="px-3.5"
            onClick={addSection}
          />
        </div>

        {sectionsList.length === 0 ? (
          <div className="rounded-card border-2 border-dashed border-hairline bg-slate-50/70 dark:bg-slate-800/60 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            {t.admin.lessonEditor.noSections}
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {sectionsList.map((sec, idx) => (
              <div
                key={sec.key}
                className="flex flex-col gap-4 rounded-card border border-hairline bg-slate-50/70 dark:bg-slate-800/60 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge variant="course" label={`#${idx + 1}`} />
                  <button
                    type="button"
                    onClick={() => removeSection(sec.key)}
                    className="rounded-xl border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:cursor-pointer hover:bg-rose-100"
                    aria-label={t.common.delete}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    value={sec.title}
                    onChange={(e) => updateSection(sec.key, { title: e.target.value })}
                    placeholder={t.admin.lessonEditor.sectionTitlePlaceholder}
                    className="rounded-xl border border-hairline bg-white dark:bg-slate-800 dark:border-hairline dark:text-slate-100 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 sm:col-span-2"
                  />
                  <select
                    value={sec.type}
                    onChange={(e) =>
                      updateSection(sec.key, { type: e.target.value as LessonContentType })
                    }
                    className="rounded-xl border border-hairline bg-white dark:bg-slate-800 dark:border-hairline dark:text-slate-100 px-3.5 py-2 text-xs font-medium text-slate-700 outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <option value="video">Video</option>
                    <option value="file">PDF / File</option>
                    <option value="audio">Audio</option>
                    <option value="image">Image</option>
                    <option value="summary">Summary</option>
                    <option value="link">External Link</option>
                    <option value="richText">Rich Text</option>
                  </select>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="relative flex-1">
                    <FileText className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      dir="ltr"
                      value={sec.url}
                      onChange={(e) => updateSection(sec.key, { url: e.target.value })}
                      placeholder={t.admin.lessonEditor.sectionUrlPlaceholder}
                      className="w-full rounded-xl border border-hairline bg-white dark:bg-slate-800 dark:border-hairline dark:text-slate-100 py-2 pe-3 ps-9 text-xs font-medium text-slate-800 outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30"
                    />
                  </div>

                  {sec.url ? (
                    <SecondaryButton
                      preicon={ExternalLink}
                      title={t.admin.lessonEditor.previewFile}
                      fontsize="text-xs"
                      py="py-2"
                      px="px-3"
                      onClick={() => handlePreviewFile(sec.url)}
                    />
                  ) : null}
                </div>

                <label className="flex flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed border-primary-border bg-primary-bg/50 px-4 py-4 text-center transition-colors hover:cursor-pointer hover:bg-primary-bg">
                  <UploadCloud className="h-5 w-5 text-primary" />
                  <span className="text-xs font-medium text-primary-dark">
                    {uploadingKey === sec.key
                      ? t.admin.lessonEditor.uploading
                      : t.admin.lessonEditor.chooseFile}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {t.admin.lessonEditor.uploadSubtitle}
                  </span>
                  {uploadingKey === sec.key ? (
                    <div className="flex w-full max-w-xs flex-col gap-1">
                      <div
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={uploadPct}
                        className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
                      >
                        <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${uploadPct}%` }} />
                      </div>
                      <span className="bidi-numeric text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {t.admin.lessonEditor.uploadProgress.replace("{pct}", String(uploadPct))}
                      </span>
                    </div>
                  ) : null}
                  {fileInfo[sec.key] ? (
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t.admin.lessonEditor.selectedFile
                        .replace("{name}", fileInfo[sec.key].name)
                        .replace("{size}", formatSize(fileInfo[sec.key].size))}
                    </span>
                  ) : null}
                  <span className="text-xs text-slate-500 dark:text-slate-400">{t.admin.lessonEditor.maxFileSize}</span>
                  <input
                    type="file"
                    className="sr-only"
                    disabled={uploadingKey === sec.key}
                    onChange={(e) => handleFileUpload(sec.key, e)}
                  />
                </label>

                <textarea
                  rows={2}
                  value={sec.text}
                  onChange={(e) => updateSection(sec.key, { text: e.target.value })}
                  placeholder={t.admin.lessonEditor.sectionTextPlaceholder}
                  className="rounded-xl border border-hairline bg-white dark:bg-slate-800 dark:border-hairline dark:text-slate-100 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30"
                />
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-col gap-4 border-t border-hairline pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-light text-primary">
                <CircleHelp className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-medium text-slate-900 dark:text-white">
                  {t.admin.lessonEditor.miniQuizTitle}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.admin.lessonEditor.miniQuizSubtitle}</p>
              </div>
            </div>

            <SecondaryButton
              preicon={Plus}
              title={miniQuiz.length >= 3 ? t.admin.lessonEditor.maxQuestionsReached : t.admin.lessonEditor.addQuestion}
              fontsize="text-xs"
              py="py-2"
              px="px-3.5"
              disabled={miniQuiz.length >= 3}
              onClick={() => setMiniQuiz((prev) => [...prev, newQuestion()])}
            />
          </div>

          {miniQuiz.map((q, idx) => (
            <div
              key={q.id}
              className="flex flex-col gap-4 rounded-card border border-hairline bg-slate-50/70 dark:bg-slate-800/60 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <StatusBadge variant="course" label={`#${idx + 1}`} />
                <button
                  type="button"
                  onClick={() => setMiniQuiz((prev) => prev.filter((x) => x.id !== q.id))}
                  className="rounded-xl border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:cursor-pointer hover:bg-rose-100"
                  aria-label={t.common.delete}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  value={q.name}
                  onChange={(e) => updateQuestion(q.id, { name: e.target.value })}
                  placeholder={t.admin.lessonEditor.questionPlaceholder}
                  className="rounded-xl border border-hairline bg-white dark:bg-slate-800 dark:border-hairline dark:text-slate-100 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 sm:col-span-2"
                />
                <select
                  value={q.type}
                  onChange={(e) => changeQuestionType(q.id, e.target.value as LessonMiniQuizQuestion["type"])}
                  className="rounded-xl border border-hairline bg-white dark:bg-slate-800 dark:border-hairline dark:text-slate-100 px-3.5 py-2 text-xs font-medium text-slate-700 outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  <option value="mcq">{t.admin.lessonEditor.typeMcq}</option>
                  <option value="trueFalse">{t.admin.lessonEditor.typeTrueFalse}</option>
                </select>
              </div>

              <div className="flex flex-col gap-2">
                {q.choices.map((choice, ci) => (
                  <div key={ci} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={`correct-${q.id}`}
                      checked={!!choice && q.correctAnswer === choice}
                      disabled={!choice}
                      onChange={() => updateQuestion(q.id, { correctAnswer: choice })}
                      aria-label={t.admin.lessonEditor.correctAnswer}
                      className="h-4 w-4 accent-primary"
                    />
                    {q.type === "trueFalse" ? (
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{choice}</span>
                    ) : (
                      <>
                        <input
                          type="text"
                          value={choice}
                          onChange={(e) => updateChoice(q, ci, e.target.value)}
                          placeholder={t.admin.lessonEditor.choicePlaceholder}
                          className="flex-1 rounded-xl border border-hairline bg-white dark:bg-slate-800 dark:border-hairline dark:text-slate-100 px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30"
                        />
                        {q.choices.length > 2 ? (
                          <button
                            type="button"
                            onClick={() => removeChoice(q, ci)}
                            className="rounded-xl border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:cursor-pointer hover:bg-rose-100"
                            aria-label={t.common.delete}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        ) : null}
                      </>
                    )}
                  </div>
                ))}
                {q.type === "mcq" && q.choices.length < 6 ? (
                  <div>
                    <SecondaryButton
                      preicon={Plus}
                      title={t.admin.lessonEditor.addChoice}
                      fontsize="text-xs"
                      py="py-1.5"
                      px="px-3"
                      onClick={() => updateQuestion(q.id, { choices: [...q.choices, ""] })}
                    />
                  </div>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </div>
      </div>

      <aside
        aria-label={t.admin.lessonEditor.preview.previewAria}
        className={`${view === "preview" ? "block" : "hidden"} min-w-0 xl:block xl:sticky xl:top-20 xl:max-h-[calc(100vh-6rem)] xl:overflow-y-auto`}
      >
        <div className="flex flex-col gap-3 rounded-panel border border-hairline bg-slate-50/70 p-4 dark:border-hairline dark:bg-slate-800/40">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-medium text-slate-900 dark:text-white">{t.admin.lessonEditor.preview.studentPreview}</h2>
            <div className="flex gap-1 rounded-xl bg-white p-1 dark:bg-slate-900">
              {(["desktop", "mobile"] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={device === d}
                  onClick={() => setDevice(d)}
                  className={`min-h-10 rounded-lg px-3 text-xs font-medium hover:cursor-pointer md:min-h-8 ${
                    device === d ? "bg-primary text-white" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  {d === "desktop" ? t.admin.lessonEditor.preview.desktop : t.admin.lessonEditor.preview.mobile}
                </button>
              ))}
            </div>
          </div>
          <div className={device === "mobile" ? "mx-auto w-full max-w-[390px] overflow-hidden rounded-panel border-4 border-slate-300 dark:border-slate-600" : ""}>
            <LessonPreview name={preview.name} order={preview.order} courseId={courseId} sections={preview.sections} miniQuiz={preview.miniQuiz} />
          </div>
        </div>
      </aside>
      </div>

      <div className="sticky bottom-0 z-20 flex items-center justify-end gap-3 rounded-t-2xl border-t border-hairline bg-white/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur xl:hidden dark:border-hairline dark:bg-slate-900/95">
        {dirty ? <UnsavedBadge /> : null}
        <PrimaryButton
          type="submit"
          disabled={saving}
          preicon={Save}
          title={saving ? t.common.saving : t.common.save}
          fontsize="text-xs sm:text-sm"
          py="py-2.5"
          px="px-4"
        />
      </div>
    </form>
    </>
  );
}
