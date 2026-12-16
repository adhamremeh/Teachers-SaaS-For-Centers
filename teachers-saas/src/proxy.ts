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
function readSession(request: NextRequest, cookieName: string, role: string): { id: string } | null {
  const token = request.cookies.get(cookieName)?.value;
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    if (payload.role !== role || typeof payload.exp !== "number" || payload.exp * 1000 <= Date.now()) return null;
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
    // Logged-in student opening the landing page goes straight to their lessons.
    const [, locale, page, ...rest] = pathname.split("/");
    const isLanding = rest.every((s) => !s) && (!page || page === "home");
    const session = isLanding ? readSession(request, "student_token", "student") : null;
    if (!session) return NextResponse.next();
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}/student/${encodeURIComponent(session.id)}/home/lessons`;
    return NextResponse.redirect(url);
  }

  const url = request.nextUrl.clone();
  url.pathname = `/${getPreferredLocale(request)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
