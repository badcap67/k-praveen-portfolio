import { NextResponse, type NextRequest } from "next/server";
import { sanitizeNextPath } from "@/lib/auth";
import { recordAdminAudit } from "@/lib/portfolioStore";
import {
  checkLoginRateLimit,
  clearFailedLoginAttempts,
  getClientIp,
  recordFailedLoginAttempt,
} from "@/lib/rateLimit";
import {
  isAdminPasswordConfigured,
  issueAdminSessionCookie,
  verifyAdminPassword,
  verifySameOrigin,
} from "@/lib/serverAuth";

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { error: "Invalid request origin." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!isAdminPasswordConfigured()) {
    return NextResponse.json(
      {
        error:
          "Owner admin password is not configured. Set ADMIN_PASSWORD in environment variables.",
      },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }

  const clientIp = getClientIp(request);
  const limiterKey = `admin:${clientIp}`;
  const currentLimit = checkLoginRateLimit(limiterKey);
  if (!currentLimit.allowed) {
    return NextResponse.json(
      {
        error: `Too many admin authentication attempts. Retry in ${currentLimit.retryAfterSeconds}s.`,
        retryAfterSeconds: currentLimit.retryAfterSeconds,
      },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
          "Retry-After": String(currentLimit.retryAfterSeconds),
        },
      }
    );
  }

  let body: { password?: unknown; next?: unknown };
  try {
    body = (await request.json()) as { password?: unknown; next?: unknown };
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const password = typeof body.password === "string" ? body.password : "";
  if (!password || password.length > 128) {
    return NextResponse.json(
      { error: "Please enter the owner administrative password." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!verifyAdminPassword(password)) {
    const updatedLimit = recordFailedLoginAttempt(limiterKey);
    const status = updatedLimit.allowed ? 401 : 429;
    return NextResponse.json(
      {
        error: updatedLimit.allowed
          ? "Owner authorization denied. Invalid administrative password."
          : `Admin access locked due to repeated failures. Retry in ${updatedLimit.retryAfterSeconds}s.`,
        remainingAttempts: updatedLimit.remaining,
        retryAfterSeconds: updatedLimit.retryAfterSeconds,
      },
      { status, headers: { "Cache-Control": "no-store" } }
    );
  }

  clearFailedLoginAttempts(limiterKey);
  const redirectTo = sanitizeNextPath(
    typeof body.next === "string" ? body.next : "/admin",
    "/admin"
  );

  const response = NextResponse.json(
    { authenticated: true, role: "owner_admin", redirectTo },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );

  await issueAdminSessionCookie(request, response);
  await recordAdminAudit({
    action: "LOGIN",
    entityType: "OwnerSession",
    entityId: "admin",
    summary: "Owner authenticated into /admin dashboard",
    ipAddress: clientIp,
  });

  return response;
}
