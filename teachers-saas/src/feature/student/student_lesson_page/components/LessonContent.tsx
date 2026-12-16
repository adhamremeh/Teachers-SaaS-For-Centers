"use client";

import { useEffect, useState } from "react";
import { ExternalLink, FileDown, FileImage, FileText, Headphones, Image as ImageIcon, Paperclip, Sparkles, Play, type LucideIcon } from "lucide-react";
import { fmt, useTranslations } from "@/i18n/use-translations";
import type { LessonContentItem, LessonSections } from "@/core/models/types";
import { getDownloadUrl } from "@/feature/student/student_home/services/lessonService";

const isHttp = (url: string) => /^https?:\/\//i.test(url);

/** Returns the YouTube video id for watch / youtu.be / embed URLs, else null. */
function youtubeId(url: string): string | null {
  const m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

/** Resolves a MinIO key (or passes a direct URL through). `onError` re-signs once (expired URL). */
function useResolvedUrl(raw: string) {
  const [resolved, setResolved] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!raw || isHttp(raw)) return;
    let cancelled = false;
    getDownloadUrl(raw)
      .then((u) => !cancelled && setResolved(u))
      .catch(() => !cancelled && setResolved(null));
    return () => {
      cancelled = true;
    };
  }, [raw, attempt]);

  const url = isHttp(raw) ? raw : resolved;
  const onError = () => setAttempt((n) => (n === 0 ? 1 : n));
  return { url, onError };
}

function Media({ type, url: raw, title }: { type: "video" | "audio" | "image"; url: string; title: string }) {
  const t = useTranslations().lessonPage;
  const { url, onError } = useResolvedUrl(raw);
  if (!url) {
    return (
      <div role="status" aria-label={t.loadingMedia} className={`w-full shimmer rounded-card bg-slate-200 dark:bg-slate-800 ${type === "audio" ? "h-12" : "aspect-video"}`} />
    );
  }
  if (type === "audio") return <audio controls src={url} onError={onError} className="w-full" />;
  if (type === "image") {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt={title} draggable={false} onError={onError} className="max-h-96 w-full rounded-card border border-hairline object-contain dark:border-hairline" />;
  }
  return (
    <video controls controlsList="nodownload noremoteplayback" disablePictureInPicture onContextMenu={(e) => e.preventDefault()} src={url} onError={onError} className="aspect-video w-full rounded-card bg-black shadow-card" />
  );
}

function ContentSection({
  title,
  icon: Icon,
  className,
  iconClassName,
  children,
}: {
  title: string;
  icon: LucideIcon;
  className: string;
  iconClassName: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className={`mb-2 flex items-center gap-2 text-sm font-semibold sm:text-base ${className.split(" ").at(-1)}`}>
        <Icon aria-hidden="true" className={`h-4 w-4 ${iconClassName}`} />
        {title}
      </h2>
      <div className={`rounded-card border px-4 py-4 text-sm leading-6 sm:text-base sm:leading-7 ${className}`}>{children}</div>
    </section>
  );
}

const SUMMARY_STYLE = "border-hairline bg-slate-50 text-primary-darkest dark:border-hairline dark:bg-slate-800/60 dark:text-slate-100";
const SUCCESS_STYLE = "border-stats-success-light bg-stats-success-light/70 text-stats-success dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300";

function Notes({ text }: { text?: string }) {
  return text ? (
    <p dir="auto" className="max-w-prose whitespace-pre-line text-sm leading-6 text-slate-700 sm:text-base sm:leading-7 dark:text-slate-200">
      {text}
    </p>
  ) : null;
}

function fileExt(key: string) {
  const m = key.split(/[?#]/)[0].match(/\.([A-Za-z0-9]{1,5})$/);
  return m ? m[1].toLowerCase() : "";
}

function FileRow({ title, fileKey }: { title: string; fileKey: string }) {
  const t = useTranslations().lessonPage;
  const [error, setError] = useState(false);
  const ext = fileExt(fileKey);
  const Icon = ["pdf", "doc", "docx"].includes(ext)
    ? FileText
    : ["png", "jpg", "jpeg", "gif", "webp", "svg"].includes(ext)
      ? FileImage
      : FileDown;
  const open = async () => {
    setError(false);
    try {
      const url = isHttp(fileKey) ? fileKey : await getDownloadUrl(fileKey);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch {
      setError(true);
    }
  };
  return (
    <section>
      <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-900 sm:text-base dark:text-white">
        <Paperclip aria-hidden="true" className="h-4 w-4 text-slate-500 dark:text-slate-400" />
        {title}
      </h2>
      <button
        type="button"
        onClick={open}
        className="inline-flex min-h-9 items-center gap-2 rounded-xl border border-hairline bg-slate-50 px-3.5 py-2 text-xs font-medium text-primary-darkest transition-colors hover:cursor-pointer hover:bg-primary-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:border-hairline dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
      >
        <Icon aria-hidden="true" className="h-4 w-4 text-primary dark:text-blue-300" />
        <span>{ext ? fmt(t.openFileExt, { ext: `.${ext}` }) : t.openFile}</span>
      </button>
      {error ? <p role="alert" className="mt-2 text-sm font-semibold text-rose-700 dark:text-rose-300">{t.fileError}</p> : null}
    </section>
  );
}

function Section({ title, item }: { title: string; item: LessonContentItem }) {
  const url = item.url ?? "";
  const text = item.text;

  switch (item.type) {
    case "richText":
      return (
        <ContentSection title={title} icon={Sparkles} className={SUCCESS_STYLE} iconClassName="text-stats-success">
          <Notes text={text} />
        </ContentSection>
      );
    case "video": {
      const yt = youtubeId(url);
      return (
        <section className="flex flex-col gap-2">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900 sm:text-base dark:text-white">
            <Play aria-hidden="true" className="h-4 w-4 text-primary" />
            {title}
          </h2>
          {yt ? (
            <div className="aspect-video w-full overflow-hidden rounded-card bg-black shadow-card">
              <iframe
                className="h-full w-full"
                src={`https://www.youtube-nocookie.com/embed/${yt}`}
                title={title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          ) : url ? (
            <Media type="video" url={url} title={title} />
          ) : null}
          <Notes text={text} />
        </section>
      );
    }
    case "audio":
    case "image":
      return (
        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-slate-900 sm:text-base dark:text-white">{title}</h2>
          {url ? <Media type={item.type} url={url} title={title} /> : null}
          <Notes text={text} />
        </section>
      );
    case "file":
      return (
        <div className="flex flex-col gap-2">
          {url ? <FileRow title={title} fileKey={url} /> : null}
          <Notes text={text} />
        </div>
      );
    case "link":
      return (
        <section className="flex flex-col gap-2">
          {isHttp(url) ? (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 w-fit items-center gap-2 rounded-xl border border-hairline bg-slate-50 px-3.5 py-2 text-xs font-medium text-primary-darkest transition-colors hover:bg-primary-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:border-hairline dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              <ExternalLink aria-hidden="true" className="h-4 w-4 text-primary" />
              {title}
            </a>
          ) : null}
          <Notes text={text} />
        </section>
      );
    default:
      // summary and unknown types
      return (
        <ContentSection title={title} icon={Sparkles} className={SUMMARY_STYLE} iconClassName="text-primary">
          <Notes text={text} />
        </ContentSection>
      );
  }
}

function firstItem(content: unknown): LessonContentItem | null {
  if (typeof content === "string") return { type: "summary", text: content };
  const item = Array.isArray(content) ? content[0] : content;
  return item && typeof item === "object" ? (item as LessonContentItem) : null;
}

const TYPE_ICON: Record<string, LucideIcon> = {
  video: Play,
  audio: Headphones,
  image: ImageIcon,
  file: Paperclip,
  link: ExternalLink,
};

export const sectionIconFor = (type: string): LucideIcon => TYPE_ICON[type] ?? Sparkles;

export const sectionAnchor = (key: string) => `sec-${key}`;

/** Renderable sections in order: key, display title and the content item. */
export function lessonEntries(sections: LessonSections) {
  return Object.entries(sections ?? {}).flatMap(([key, sec]) => {
    const item = firstItem(sec?.content);
    return item ? [{ key, title: item.title || sec.title || key, item }] : [];
  });
}

export default function LessonContent({ sections }: { sections: LessonSections }) {
  const t = useTranslations().lessonPage;
  const entries = lessonEntries(sections);

  if (entries.length === 0) return <p className="text-sm text-slate-500 dark:text-slate-400">{t.noContent}</p>;

  return (
    <div className="flex flex-col gap-5">
      {entries.map(({ key, title, item }) => (
        <div key={key} id={sectionAnchor(key)} className="scroll-mt-24">
          <Section title={title} item={item} />
        </div>
      ))}
    </div>
  );
}
