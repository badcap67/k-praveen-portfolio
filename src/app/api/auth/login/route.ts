import { NextResponse, type NextRequest } from "next/server";
import { sanitizeNextPath } from "@/lib/auth";
import {
  checkLoginRateLimit,
  clearFailedLoginAttempts,
  getClientIp,
  recordFailedLoginAttempt,
} from "@/lib/rateLimit";
import {
  isPasswordConfigured,
  issueSessionCookie,
  verifyPortfolioPassword,
  verifySameOrigin,
} from "@/lib/serverAuth";

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { error: "Invalid request origin." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!isPasswordConfigured()) {
    return NextResponse.json(
      {
        error:
          "Server access password is not configured. Set PORTFOLIO_PASSWORD in environment variables.",
      },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }

  const clientIp = getClientIp(request);
  const currentLimit = checkLoginRateLimit(clientIp);
  if (!currentLimit.allowed) {
    return NextResponse.json(
      {
        error: `Too many authentication attempts. Try again in ${currentLimit.retryAfterSeconds}s.`,
        retryAfterSeconds: currentLimit.retryAfterSeconds,
      },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
          "Retry-After": String(currentLimit.retryAfterSeconds),
          "X-RateLimit-Remaining": "0",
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
      { error: "Please enter a valid access password." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!verifyPortfolioPassword(password)) {
    const updatedLimit = recordFailedLoginAttempt(clientIp);
    const status = updatedLimit.allowed ? 401 : 429;
    const message = updatedLimit.allowed
      ? "Access denied. Invalid security password."
      : `Access temporarily locked due to repeated failures. Retry in ${updatedLimit.retryAfterSeconds}s.`;

    return NextResponse.json(
      {
        error: message,
        remainingAttempts: updatedLimit.remaining,
        retryAfterSeconds: updatedLimit.retryAfterSeconds,
      },
      {
        status,
        headers: {
          "Cache-Control": "no-store",
          "X-RateLimit-Remaining": String(updatedLimit.remaining),
          ...(updatedLimit.retryAfterSeconds > 0
            ? { "Retry-After": String(updatedLimit.retryAfterSeconds) }
            : {}),
        },
      }
    );
  }

  clearFailedLoginAttempts(clientIp);

  const redirectTo = sanitizeNextPath(
    typeof body.next === "string" ? body.next : "/"
  );

  const response = NextResponse.json(
    {
      authenticated: true,
      redirectTo,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "X-RateLimit-Remaining": "5",
      },
    }
  );

  const payload = await issueSessionCookie(request, response);
  response.headers.set("X-Session-Expires", String(payload.exp));
  return response;
}
