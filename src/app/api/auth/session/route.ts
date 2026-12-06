import { NextResponse, type NextRequest } from "next/server";
import { getSessionFromRequest } from "@/lib/serverAuth";

export async function GET(request: NextRequest) {
  const session = await getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json(
      { authenticated: false },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    {
      authenticated: true,
      expiresAt: session.exp,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
