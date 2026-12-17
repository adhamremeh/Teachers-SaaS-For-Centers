import { API_BASE_URL } from "@/core/constants";

interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    studentsUsed?: number;
    studentsMax?: number | null;
  };
}

interface ApiErrorResponse {
  success: false;
  code: string;
  message: string;
  details?: unknown;
}

export class ApiClientError extends Error {
  public readonly code: string;
  public readonly status: number;
  public readonly details?: unknown;

  constructor(
    code: string,
    message: string,
    status: number,
    details?: unknown,
  ) {
    super(message);
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

/** localStorage key of the teacher an assistant is working for (sent as X-Teacher-Id). */
export const ACTIVE_TEACHER_KEY = "lf.activeTeacherId";

// 401 codes from the auth middleware: no / revoked / expired session.
const SESSION_GONE = new Set(["UNAUTHORIZED", "INVALID_TOKEN", "USER_NOT_FOUND"]);
let endingSession = false;

/** Clears the dead cookie before going to login; otherwise the proxy would bounce the user back here. */
async function endSession() {
  if (endingSession) return;
  endingSession = true;
  await fetch(`${API_BASE_URL}/auth/logout`, {
    method: "POST",
    credentials: "include",
    headers: { "X-App": "teacher" },
  }).catch(() => {});
  const home = `/${window.location.pathname.split("/")[1] === "ar" ? "ar" : "en"}`;
  // Already on the public page: don't reload it in a loop.
  if (window.location.pathname.replace(/\/(home)?\/?$/, "") !== home) window.location.href = home;
}

export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<ApiSuccessResponse<T>> {
  const headers = new Headers(options.headers);
  headers.set("X-App", "teacher"); // selects this app's auth cookie
  const activeTeacher = typeof window !== "undefined" ? window.localStorage.getItem(ACTIVE_TEACHER_KEY) : null;
  if (activeTeacher) headers.set("X-Teacher-Id", activeTeacher); // ignored by the API unless you are a linked assistant
  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: "include", // Required for httpOnly JWT cookie auth
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok || !payload?.success) {
    const err = payload as ApiErrorResponse | null;
    if (
      typeof window !== "undefined" &&
      endpoint !== "/auth/login" &&
      response.status === 401 &&
      SESSION_GONE.has(err?.code ?? "")
    ) {
      await endSession();
    }
    throw new ApiClientError(
      err?.code || "REQUEST_FAILED",
      err?.message || `Request failed with status ${response.status}`,
      response.status,
      err?.details,
    );
  }

  return payload as ApiSuccessResponse<T>;
}
