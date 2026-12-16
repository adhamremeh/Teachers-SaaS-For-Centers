import { ApiClientError } from "@/core/services/api";

/** ISO -> value for <input type="datetime-local"> (local time, YYYY-MM-DDTHH:mm). */
export function toLocalInput(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** datetime-local value -> ISO, empty -> null. */
export function fromLocalInput(value: string): string | null {
  return value ? new Date(value).toISOString() : null;
}

export function formatDateTime(iso: string | null | undefined, locale: string): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString(locale === "ar" ? "ar-EG" : "en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

/** Readable message: a translated map entry by error code, else the server message, else fallback. */
export function errorMessage(err: unknown, fallback: string, map?: Record<string, string>): string {
  if (err instanceof ApiClientError) return map?.[err.code] ?? err.message;
  return fallback;
}
