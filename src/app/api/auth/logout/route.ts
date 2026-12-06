import { NextResponse, type NextRequest } from "next/server";
import {
  clearSessionCookie,
  getSessionFromRequest,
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

  const session = await getSessionFromRequest(request);
  if (session) {
    revokeSessionJti(session.jti, session.exp);
  }

  const response = NextResponse.json(
    { authenticated: false, loggedOut: true },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
  clearSessionCookie(request, response);
  return response;
}
