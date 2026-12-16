import { API_BASE_URL } from "@/core/constants";
import { disableLeaveGuards } from "@/core/services/leaveGuard";
import { clearCachedUser } from "@/feature/home/services/loginService";

// 401 codes from the auth middleware: no / revoked / expired session.
const SESSION_GONE = new Set(["UNAUTHORIZED", "INVALID_TOKEN", "USER_NOT_FOUND"]);
let endingSession = false;

/** Clears the dead cookie before going home; otherwise the proxy would bounce the user back here. */
async function endSession() {
  if (endingSession) return;
  endingSession = true;
  disableLeaveGuards();
  clearCachedUser();
  await fetch(`${API_BASE_URL}/auth/logout`, {
    method: "POST",
    credentials: "include",
    headers: { "X-App": "student" },
  }).catch(() => {});
  const home = `/${window.location.pathname.split("/")[1] === "ar" ? "ar" : "en"}`;
  // Already on the public page: don't reload it in a loop.
  if (window.location.pathname.replace(/\/(home)?\/?$/, "") !== home) window.location.href = home;
}

export async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("X-App", "student"); // selects this app's auth cookie
  if (options.body) headers.set("Content-Type", "application/json");

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: "include", // httpOnly JWT cookie
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.success) {
    // The login popup shows its own errors (blocked / wrong password).
    if (typeof window !== "undefined" && endpoint !== "/auth/login") {
      if (payload?.code === "ACCOUNT_BLOCKED") {
        sessionStorage.setItem("accountBlocked", "1");
        await endSession();
      } else if (response.status === 401 && SESSION_GONE.has(payload?.code)) {
        await endSession();
      }
    }
    throw Object.assign(new Error(payload?.message || `Request failed with status ${response.status}`), {
      status: response.status,
      code: payload?.code as string | undefined,
    });
  }
  return payload.data as T;
}
