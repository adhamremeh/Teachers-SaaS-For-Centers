import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, locales } from "@/i18n/routing";

function getPreferredLocale(request: NextRequest) {
  const acceptedLanguages = request.headers
    .get("accept-language")
    ?.split(",")
    .map((language) => language.split(";")[0]?.trim().toLowerCase());

  for (const language of acceptedLanguages ?? []) {
    if (language === "ar" || language?.startsWith("ar-")) return "ar";
    if (language === "en" || language?.startsWith("en-")) return "en";
  }

  return defaultLocale;
}

/** Reads the JWT payload for routing only (no signature check: the backend verifies every API call). */
function readSession(request: NextRequest, cookieName: string, roles: string[]): { id: string; role: string } | null {
  const token = request.cookies.get(cookieName)?.value;
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    if (!roles.includes(payload.role) || typeof payload.exp !== "number" || payload.exp * 1000 <= Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const pathnameHasLocale = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );

  if (pathnameHasLocale) {
    // Logged-in center/teacher/assistant opening the login page goes straight to the admin area.
    const [, locale, ...rest] = pathname.split("/");
    const isLogin = rest.every((s) => !s);
    const session = isLogin ? readSession(request, "teacher_token", ["teacher", "assistant", "center"]) : null;
    if (!session) return NextResponse.next();
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}/admin/${session.role === "center" ? "overview" : "courses"}`;
    return NextResponse.redirect(url);
  }

  const url = request.nextUrl.clone();
  url.pathname = `/${getPreferredLocale(request)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
