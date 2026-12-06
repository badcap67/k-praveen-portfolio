import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  sanitizeNextPath,
  verifySessionToken,
} from "@/lib/auth";

function buildAbsoluteUrl(request: NextRequest, pathAndQuery: string): URL {
  const proto =
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
    request.nextUrl.protocol.replace(":", "") ||
    "http";
  const rawHost =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    request.headers.get("host")?.trim() ||
    request.nextUrl.host;
  const safeHost = /^[a-zA-Z0-9.:\[\]-]+$/.test(rawHost)
    ? rawHost
    : request.nextUrl.host;
  return new URL(pathAndQuery, `${proto}://${safeHost}`);
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (
    pathname.startsWith("/_next/") ||
    pathname === "/favicon.ico" ||
    pathname === "/robots.txt" ||
    pathname === "/icon.svg"
  ) {
    return NextResponse.next();
  }

  // Legacy visitor lock route redirects straight to public homepage
  if (pathname === "/unlock") {
    return NextResponse.redirect(buildAbsoluteUrl(request, "/"), { status: 307 });
  }

  const adminToken = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const adminSession = await verifySessionToken(
    adminToken,
    "portfolio_owner_admin"
  );
  const isAdmin = Boolean(adminSession);

  // Owner Admin Login Route
  if (pathname === "/admin/login") {
    if (isAdmin) {
      const safeNext = sanitizeNextPath(
        request.nextUrl.searchParams.get("next"),
        "/admin"
      );
      const response = NextResponse.redirect(
        buildAbsoluteUrl(request, safeNext),
        { status: 307 }
      );
      response.headers.set("Cache-Control", "private, no-store");
      return response;
    }
    const response = NextResponse.next();
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }

  // Strictly protect /admin and /api/admin/* (plus mutating legacy upload APIs)
  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/api/admin/") ||
    pathname === "/api/certificates" ||
    pathname === "/api/resume"
  ) {
    if (
      pathname === "/api/admin/auth/login" ||
      pathname === "/api/admin/auth/logout" ||
      pathname === "/api/admin/auth/session"
    ) {
      return NextResponse.next();
    }

    if (!isAdmin) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json(
          { error: "Owner administrative authorization required." },
          { status: 401, headers: { "Cache-Control": "no-store" } }
        );
      }

      const requested = `${pathname}${search}`;
      const safeNext = sanitizeNextPath(requested, "/admin");
      const loginLoc =
        safeNext !== "/admin"
          ? `/admin/login?next=${encodeURIComponent(safeNext)}`
          : "/admin/login";

      const response = NextResponse.redirect(
        buildAbsoluteUrl(request, loginLoc),
        { status: 307 }
      );
      response.headers.set("Cache-Control", "no-store");
      return response;
    }

    const response = NextResponse.next();
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }

  // Public portfolio routes (/, /projects/[slug], /api/portfolio, /api/uploads/*, /api/health)
  const response = NextResponse.next();
  if (pathname.startsWith("/api/")) {
    response.headers.set("Cache-Control", "no-store");
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|robots.txt).*)"],
};
