import { NextResponse, type NextRequest } from "next/server";
import {
  removeSkillItem,
  sanitizeText,
  upsertSkillItem,
} from "@/lib/portfolioStore";
import { getClientIp } from "@/lib/rateLimit";
import { getAdminSessionFromRequest, verifySameOrigin } from "@/lib/serverAuth";

async function handleSave(request: NextRequest, isPatch: boolean) {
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
  try {
    const body = (await request.json()) as Record<string, unknown>;
    if (!isPatch) delete body.id;
    const portfolio = await upsertSkillItem(body, getClientIp(request));
    return NextResponse.json(
      { portfolio },
      { status: isPatch ? 200 : 201, headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save skill." },
      { status: 400 }
    );
  }
}

export async function POST(request: NextRequest) {
  return handleSave(request, false);
}

export async function PATCH(request: NextRequest) {
  return handleSave(request, true);
}

export async function DELETE(request: NextRequest) {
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
  const id = sanitizeText(request.nextUrl.searchParams.get("id"), 64);
  if (!id) return NextResponse.json({ error: "Id is required." }, { status: 400 });

  try {
    const portfolio = await removeSkillItem(id, getClientIp(request));
    return NextResponse.json(
      { portfolio },
      { status: 200, headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete skill." },
      { status: 404 }
    );
  }
}
