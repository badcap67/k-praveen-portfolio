import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  sanitizeNextPath,
  SESSION_COOKIE_NAME,
  verifySessionToken,
} from "@/lib/auth";

const PUBLIC_PATHS = new Set([
  "/unlock",
  "/admin/login",
  "/api/auth/login",
  "/api/auth/logout",
  "/api/auth/session",
  "/api/admin/auth/login",
  "/api/admin/auth/logout",
  "/api/admin/auth/session",
  "/api/health",
  "/favicon.ico",
  "/robots.txt",
]);

function isPublicStaticAsset(pathname: string): boolean {
  if (pathname.startsWith("/_next/")) return true;
  if (PUBLIC_PATHS.has(pathname)) return true;
  return false;
}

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
    pathname === "/robots.txt"
  ) {
    return NextResponse.next();
  }

  const visitorToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const adminToken = request.cookies.get(ADMIN_COOKIE_NAME)?.value;

  const [visitorSession, adminSession] = await Promise.all([
    verifySessionToken(visitorToken, "portfolio_visitor"),
    verifySessionToken(adminToken, "portfolio_owner_admin"),
  ]);

  const isAdmin = Boolean(adminSession);
  const isViewer = Boolean(visitorSession) || isAdmin;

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

  // Protected Owner Dashboard & Admin APIs — visitor password is NEVER sufficient
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin/")) {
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

  // Visitor Unlock Route
  if (pathname === "/unlock") {
    if (isViewer) {
      const safeNext = sanitizeNextPath(request.nextUrl.searchParams.get("next"));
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

  if (isPublicStaticAsset(pathname)) {
    return NextResponse.next();
  }

  // Protected Portfolio Viewing Routes
  if (!isViewer) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    const requestedPath = `${pathname}${search}`;
    const safeNext = sanitizeNextPath(requestedPath);
    const unlockLocation =
      safeNext !== "/"
        ? `/unlock?next=${encodeURIComponent(safeNext)}`
        : "/unlock";

    const response = NextResponse.redirect(
      buildAbsoluteUrl(request, unlockLocation),
      { status: 307 }
    );
    response.headers.set("Cache-Control", "no-store");
    return response;
  }

  const response = NextResponse.next();
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|robots.txt).*)"],
};
