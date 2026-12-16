"use client";

import { useEffect, useState } from "react";
import { requestDownloadUrl } from "@/feature/admin/admin_lesson_page/services/lessonPageService";

/** Shows a question/choice image from a MinIO key. Re-signs the URL once on load error (15-min expiry). */
export default function QuestionImage({
  fileKey,
  alt,
  className = "max-h-64",
}: {
  fileKey: string;
  alt: string;
  className?: string;
}) {
  const [url, setUrl] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    requestDownloadUrl(fileKey)
      .then((r) => !cancelled && setUrl(r.data.downloadUrl))
      .catch(() => !cancelled && setUrl(null));
    return () => {
      cancelled = true;
    };
  }, [fileKey, attempt]);

  if (!url) {
    return <div role="status" aria-label={alt} className={`shimmer h-24 w-32 rounded-lg bg-slate-200 dark:bg-slate-800`} />;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={alt}
      loading="lazy"
      onError={() => setAttempt((n) => (n === 0 ? 1 : n))}
      className={`${className} rounded-lg border border-hairline object-contain`}
    />
  );
}
