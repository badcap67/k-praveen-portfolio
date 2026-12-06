import { NextResponse, type NextRequest } from "next/server";
import { recordAdminAudit } from "@/lib/portfolioStore";
import { getClientIp } from "@/lib/rateLimit";
import {
  clearAdminSessionCookie,
  getAdminSessionFromRequest,
  revokeSessionJti,
  verifySameOrigin,
} from "@/lib/serverAuth";

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { error: "Invalid request origin." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const session = await getAdminSessionFromRequest(request);
  if (session) {
    revokeSessionJti(session.jti, session.exp);
    await recordAdminAudit({
      action: "LOGOUT",
      entityType: "OwnerSession",
      entityId: "admin",
      summary: "Owner signed out of /admin dashboard",
      ipAddress: getClientIp(request),
    });
  }

  const response = NextResponse.json(
    { authenticated: false, loggedOut: true },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
  clearAdminSessionCookie(request, response);
  return response;
}
