import { NextResponse, type NextRequest } from "next/server";
import { updateEducationSection } from "@/lib/portfolioStore";
import { getClientIp } from "@/lib/rateLimit";
import { getAdminSessionFromRequest, verifySameOrigin } from "@/lib/serverAuth";

export async function PUT(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }
  const admin = await getAdminSessionFromRequest(request);
  if (!admin) {
    return NextResponse.json(
      { error: "Owner administrative authorization required." },
      { status: 401 }
    );
  }

  const body = (await request.json()) as Record<string, unknown>;
  const portfolio = await updateEducationSection(body, getClientIp(request));
  return NextResponse.json(
    { portfolio },
    { status: 200, headers: { "Cache-Control": "private, no-store" } }
  );
}
