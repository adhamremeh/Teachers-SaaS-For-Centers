import { apiFetch } from "@/core/services/api";
import type { Lesson, LessonMiniQuizQuestion, LessonSections } from "@/core/models/types";

interface UploadUrlResponse {
  uploadUrl: string;
  fileKey: string;
  bucket: string;
  expiresIn: number;
}

interface DownloadUrlResponse {
  downloadUrl: string;
  fileKey: string;
  expiresIn: number;
}

export async function fetchLesson(lessonId: string) {
  return apiFetch<Lesson>(`/lessons/${lessonId}`);
}

export async function updateLessonDetails(
  lessonId: string,
  payload: {
    name?: string;
    order?: number;
    isVisible?: boolean;
    sections?: LessonSections;
    miniQuiz?: LessonMiniQuizQuestion[];
  }
) {
  return apiFetch<Lesson>(`/lessons/${lessonId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

async function requestUploadUrl(payload: {
  filename: string;
  contentType: string;
  fileSize: number;
  folder?: "lessons" | "materials" | "homework" | "questions";
}) {
  return apiFetch<UploadUrlResponse>("/files/upload-url", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function requestDownloadUrl(fileKey: string) {
  return apiFetch<DownloadUrlResponse>(
    `/files/download-url?fileKey=${encodeURIComponent(fileKey)}`
  );
}

function putWithProgress(url: string, file: File, contentType: string, onProgress?: (pct: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", contentType);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(new Error(`MinIO upload failed with status ${xhr.status}`));
    xhr.onerror = () => reject(new Error("MinIO upload failed"));
    xhr.send(file);
  });
}

export const MAX_LESSON_FILE_BYTES = 20 * 1024 * 1024;

export async function uploadFileToMinio(
  file: File,
  onProgress?: (pct: number) => void,
  folder: "lessons" | "questions" = "lessons",
): Promise<string> {
  const { data } = await requestUploadUrl({
    filename: file.name,
    contentType: file.type || "application/octet-stream",
    fileSize: file.size,
    folder,
  });

  await putWithProgress(data.uploadUrl, file, file.type || "application/octet-stream", onProgress);

  return data.fileKey;
}
