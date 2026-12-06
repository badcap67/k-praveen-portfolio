import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  getSessionTtlSeconds,
  SESSION_COOKIE_NAME,
  verifySessionToken,
  type SessionPayload,
  type SessionRole,
} from "./auth";

const globalForAuth = globalThis as typeof globalThis & {
  __revokedSessionJtis?: Map<string, number>;
};

function getRevokedMap(): Map<string, number> {
  if (!globalForAuth.__revokedSessionJtis) {
    globalForAuth.__revokedSessionJtis = new Map<string, number>();
  }
  return globalForAuth.__revokedSessionJtis;
}

function pruneRevokedTokens(): void {
  const now = Math.floor(Date.now() / 1000);
  const map = getRevokedMap();
  for (const [jti, exp] of map.entries()) {
    if (exp <= now) {
      map.delete(jti);
    }
  }
}

export function revokeSessionJti(jti: string, exp: number): void {
  pruneRevokedTokens();
  getRevokedMap().set(jti, exp);
}

export function isSessionRevoked(jti: string): boolean {
  pruneRevokedTokens();
  return getRevokedMap().has(jti);
}

export function isPasswordConfigured(): boolean {
  return Boolean(
    process.env.PORTFOLIO_PASSWORD && process.env.PORTFOLIO_PASSWORD.length > 0
  );
}

export function isAdminPasswordConfigured(): boolean {
  return Boolean(
    process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.length > 0
  );
}

function timingSafeCompare(expected: string | undefined, candidate: string): boolean {
  if (!expected || expected.length === 0) return false;
  const expectedDigest = crypto.createHash("sha256").update(expected, "utf8").digest();
  const candidateDigest = crypto.createHash("sha256").update(candidate, "utf8").digest();
  return crypto.timingSafeEqual(expectedDigest, candidateDigest);
}

export function verifyPortfolioPassword(candidate: string): boolean {
  return timingSafeCompare(process.env.PORTFOLIO_PASSWORD, candidate);
}

export function verifyAdminPassword(candidate: string): boolean {
  return timingSafeCompare(process.env.ADMIN_PASSWORD, candidate);
}

export function shouldUseSecureCookie(request: NextRequest): boolean {
  if (process.env.COOKIE_SECURE === "true") return true;
  if (process.env.COOKIE_SECURE === "false") return false;

  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const isHttps = forwardedProto === "https" || request.nextUrl.protocol === "https:";
  if (isHttps) return true;

  const host = (request.headers.get("x-forwarded-host") || request.headers.get("host") || "").toLowerCase();
  const isLocalHost =
    host.startsWith("localhost") ||
    host.startsWith("127.0.0.1") ||
    host.startsWith("[::1]");

  return process.env.NODE_ENV === "production" && !isLocalHost;
}

export function verifySameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  const expectedHost = (
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    ""
  ).toLowerCase();
  if (!expectedHost) return false;

  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.host.toLowerCase() === expectedHost;
  } catch {
    return false;
  }
}

async function issueCookieForRole(
  request: NextRequest,
  response: NextResponse,
  role: SessionRole,
  cookieName: string
): Promise<SessionPayload> {
  const { token, payload } = await createSessionToken(role);
  response.cookies.set({
    name: cookieName,
    value: token,
    httpOnly: true,
    secure: shouldUseSecureCookie(request),
    sameSite: "lax",
    path: "/",
    maxAge: getSessionTtlSeconds(),
  });
  return payload;
}

export function issueSessionCookie(
  request: NextRequest,
  response: NextResponse
): Promise<SessionPayload> {
  return issueCookieForRole(
    request,
    response,
    "portfolio_visitor",
    SESSION_COOKIE_NAME
  );
}

export function issueAdminSessionCookie(
  request: NextRequest,
  response: NextResponse
): Promise<SessionPayload> {
  return issueCookieForRole(
    request,
    response,
    "portfolio_owner_admin",
    ADMIN_COOKIE_NAME
  );
}

export function clearSessionCookie(
  request: NextRequest,
  response: NextResponse
): void {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure: shouldUseSecureCookie(request),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    expires: new Date(0),
  });
}

export function clearAdminSessionCookie(
  request: NextRequest,
  response: NextResponse
): void {
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure: shouldUseSecureCookie(request),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    expires: new Date(0),
  });
}

export async function getAdminSessionFromRequest(
  request: NextRequest
): Promise<SessionPayload | null> {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const payload = await verifySessionToken(token, "portfolio_owner_admin");
  if (!payload || isSessionRevoked(payload.jti)) return null;
  return payload;
}

export async function getSessionFromRequest(
  request: NextRequest
): Promise<SessionPayload | null> {
  // Owners authenticated as admin are also authorized to view portfolio pages/APIs
  const adminSession = await getAdminSessionFromRequest(request);
  if (adminSession) return adminSession;

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const payload = await verifySessionToken(token, "portfolio_visitor");
  if (!payload || isSessionRevoked(payload.jti)) return null;
  return payload;
}

export async function getAdminServerSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const payload = await verifySessionToken(token, "portfolio_owner_admin");
  if (!payload || isSessionRevoked(payload.jti)) return null;
  return payload;
}

export async function getServerSession(): Promise<SessionPayload | null> {
  const adminSession = await getAdminServerSession();
  if (adminSession) return adminSession;

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const payload = await verifySessionToken(token, "portfolio_visitor");
  if (!payload || isSessionRevoked(payload.jti)) return null;
  return payload;
}
