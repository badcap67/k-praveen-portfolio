export const SESSION_COOKIE_NAME = "portfolio_session";
export const ADMIN_COOKIE_NAME = "portfolio_admin_session";
export const DEFAULT_SESSION_TTL_SECONDS = 60 * 60 * 2; // 2 hours

export type SessionRole = "portfolio_visitor" | "portfolio_owner_admin";

export interface SessionPayload {
  sub: SessionRole;
  iat: number;
  exp: number;
  jti: string;
}

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(input: string): Uint8Array | null {
  try {
    const padded = input.replace(/-/g, "+").replace(/_/g, "/");
    const padLen = (4 - (padded.length % 4)) % 4;
    const normalized = padded + "=".repeat(padLen);
    const binary = atob(normalized);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function getSigningSecretRaw(role: SessionRole): string | null {
  const sessionSecret = process.env.SESSION_SECRET?.trim();
  if (role === "portfolio_owner_admin") {
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword && !sessionSecret) return null;
    if (sessionSecret) {
      return `admin-session-v1:${sessionSecret}:${adminPassword ?? ""}`;
    }
    return `derived-admin-v1:${adminPassword}`;
  }

  if (sessionSecret) {
    return `visitor-session-v1:${sessionSecret}`;
  }
  const portfolioPassword = process.env.PORTFOLIO_PASSWORD;
  if (portfolioPassword && portfolioPassword.length > 0) {
    return `derived-visitor-v1:${portfolioPassword}`;
  }
  return null;
}

async function importHmacKey(role: SessionRole): Promise<CryptoKey | null> {
  const raw = getSigningSecretRaw(role);
  if (!raw) return null;

  const digest = await crypto.subtle.digest("SHA-256", textEncoder.encode(raw));
  return crypto.subtle.importKey(
    "raw",
    digest,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export function getSessionTtlSeconds(): number {
  const parsed = Number.parseInt(process.env.SESSION_TTL_SECONDS ?? "", 10);
  if (Number.isFinite(parsed) && parsed >= 60 && parsed <= 60 * 60 * 24 * 30) {
    return parsed;
  }
  return DEFAULT_SESSION_TTL_SECONDS;
}

export async function createSessionToken(
  role: SessionRole = "portfolio_visitor"
): Promise<{
  token: string;
  payload: SessionPayload;
}> {
  const key = await importHmacKey(role);
  if (!key) {
    throw new Error(
      role === "portfolio_owner_admin"
        ? "Admin authentication is not configured. Set ADMIN_PASSWORD in environment variables."
        : "Server authentication is not configured. Set PORTFOLIO_PASSWORD in environment variables."
    );
  }

  const now = Math.floor(Date.now() / 1000);
  const ttl = getSessionTtlSeconds();
  const jtiBytes = new Uint8Array(16);
  crypto.getRandomValues(jtiBytes);

  const payload: SessionPayload = {
    sub: role,
    iat: now,
    exp: now + ttl,
    jti: toBase64Url(jtiBytes),
  };

  const payloadEncoded = toBase64Url(
    textEncoder.encode(JSON.stringify(payload))
  );
  const sigBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    textEncoder.encode(payloadEncoded)
  );
  const sigEncoded = toBase64Url(new Uint8Array(sigBuffer));

  return {
    token: `${payloadEncoded}.${sigEncoded}`,
    payload,
  };
}

export async function verifySessionToken(
  token: string | undefined | null,
  expectedRole: SessionRole = "portfolio_visitor"
): Promise<SessionPayload | null> {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payloadEncoded, sigEncoded] = parts;
  if (!payloadEncoded || !sigEncoded) return null;

  const key = await importHmacKey(expectedRole);
  if (!key) return null;

  const sigBytes = fromBase64Url(sigEncoded);
  if (!sigBytes) return null;

  const sigArrayBuffer = new ArrayBuffer(sigBytes.byteLength);
  new Uint8Array(sigArrayBuffer).set(sigBytes);

  const isValidSig = await crypto.subtle.verify(
    "HMAC",
    key,
    sigArrayBuffer,
    textEncoder.encode(payloadEncoded)
  );
  if (!isValidSig) return null;

  const payloadBytes = fromBase64Url(payloadEncoded);
  if (!payloadBytes) return null;

  try {
    const parsed = JSON.parse(textDecoder.decode(payloadBytes)) as SessionPayload;
    if (
      parsed.sub !== expectedRole ||
      typeof parsed.iat !== "number" ||
      typeof parsed.exp !== "number" ||
      typeof parsed.jti !== "string"
    ) {
      return null;
    }

    const now = Math.floor(Date.now() / 1000);
    if (parsed.exp <= now) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function sanitizeNextPath(
  rawNext: string | null | undefined,
  defaultPath = "/"
): string {
  if (!rawNext || typeof rawNext !== "string") return defaultPath;
  if (!rawNext.startsWith("/") || rawNext.startsWith("//")) return defaultPath;
  if (
    rawNext.startsWith("/unlock") ||
    rawNext.startsWith("/admin/login") ||
    rawNext.startsWith("/api/")
  ) {
    return defaultPath;
  }
  return rawNext;
}
