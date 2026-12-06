import { NextResponse, type NextRequest } from "next/server";
import { persistAssetFile } from "@/lib/objectStorage";
import {
  readPortfolioData,
  sanitizeText,
  upsertAchievement,
} from "@/lib/portfolioStore";
import { getClientIp } from "@/lib/rateLimit";
import { getAdminSessionFromRequest, verifySameOrigin } from "@/lib/serverAuth";

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const admin = await getAdminSessionFromRequest(request);
  if (!admin) {
    return NextResponse.json(
      { error: "Owner administrative authorization required." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const formData = await request.formData();
  const achievementId = sanitizeText(formData.get("achievementId"), 64);
  const fileEntry = formData.get("file");

  if (!achievementId || !(fileEntry instanceof File)) {
    return NextResponse.json(
      { error: "Achievement ID and certificate file are required." },
      { status: 400 }
    );
  }

  const current = await readPortfolioData({ includeDrafts: true });
  const existing = current.achievements.find((a) => a.id === achievementId);
  if (!existing) {
    return NextResponse.json({ error: "Achievement not found." }, { status: 404 });
  }

  try {
    const uploadedAsset = await persistAssetFile({
      prefix: `ach-${achievementId}`,
      file: fileEntry,
      maxBytes: 8 * 1024 * 1024,
    });
    const portfolio = await upsertAchievement({
      id: existing.id,
      title: existing.title,
      organization: existing.organization,
      eventName: existing.eventName,
      category: existing.category,
      summary: existing.summary,
      positionPrize: existing.positionPrize,
      date: existing.date,
      visibility: existing.visibility,
      uploadedAsset,
      ipAddress: getClientIp(request),
    });
    return NextResponse.json(
      { portfolio },
      { status: 200, headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed." },
      { status: 400 }
    );
  }
}
