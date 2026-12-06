import { NextResponse, type NextRequest } from "next/server";
import { persistAssetFile } from "@/lib/objectStorage";
import {
  removeAchievement,
  sanitizeText,
  upsertAchievement,
} from "@/lib/portfolioStore";
import { getClientIp } from "@/lib/rateLimit";
import { getAdminSessionFromRequest, verifySameOrigin } from "@/lib/serverAuth";

async function handleAchievementSave(request: NextRequest, isPatch: boolean) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }
  const admin = await getAdminSessionFromRequest(request);
  if (!admin) {
    return NextResponse.json(
      { error: "Owner administrative authorization required." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const ip = getClientIp(request);
  const contentType = request.headers.get("content-type") || "";

  try {
    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      const fileEntry = form.get("file");
      let uploadedAsset = null;
      if (fileEntry instanceof File && fileEntry.size > 0) {
        uploadedAsset = await persistAssetFile({
          prefix: "ach",
          file: fileEntry,
          maxBytes: 8 * 1024 * 1024,
        });
      }

      const portfolio = await upsertAchievement({
        id: isPatch ? sanitizeText(form.get("id"), 64) : undefined,
        title: sanitizeText(form.get("title"), 160),
        organization: sanitizeText(form.get("organization"), 120),
        eventName: sanitizeText(form.get("eventName"), 120),
        category: sanitizeText(form.get("category"), 80),
        summary: sanitizeText(form.get("summary"), 600),
        positionPrize: sanitizeText(form.get("positionPrize"), 80),
        date: sanitizeText(form.get("date"), 60),
        visibility: form.get("visibility") === "DRAFT" ? "DRAFT" : "PUBLISHED",
        uploadedAsset,
        ipAddress: ip,
      });

      return NextResponse.json(
        { portfolio },
        { status: isPatch ? 200 : 201, headers: { "Cache-Control": "private, no-store" } }
      );
    }

    const body = (await request.json()) as Record<string, unknown>;
    const portfolio = await upsertAchievement({
      id: isPatch ? sanitizeText(body.id, 64) : undefined,
      title: sanitizeText(body.title, 160),
      organization: sanitizeText(body.organization, 120),
      eventName: sanitizeText(body.eventName, 120),
      category: sanitizeText(body.category, 80),
      summary: sanitizeText(body.summary, 600),
      positionPrize: sanitizeText(body.positionPrize, 80),
      date: sanitizeText(body.date, 60),
      visibility: body.visibility === "DRAFT" ? "DRAFT" : "PUBLISHED",
      ipAddress: ip,
    });
    return NextResponse.json(
      { portfolio },
      { status: isPatch ? 200 : 201, headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save achievement." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function POST(request: NextRequest) {
  return handleAchievementSave(request, false);
}

export async function PATCH(request: NextRequest) {
  return handleAchievementSave(request, true);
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
    const portfolio = await removeAchievement(id, getClientIp(request));
    return NextResponse.json(
      { portfolio },
      { status: 200, headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete achievement." },
      { status: 404 }
    );
  }
}
