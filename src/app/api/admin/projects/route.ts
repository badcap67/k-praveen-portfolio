import { NextResponse, type NextRequest } from "next/server";
import { persistAssetFile } from "@/lib/objectStorage";
import {
  removeProject,
  sanitizeText,
  upsertProject,
} from "@/lib/portfolioStore";
import { getClientIp } from "@/lib/rateLimit";
import { getAdminSessionFromRequest, verifySameOrigin } from "@/lib/serverAuth";

async function handleProjectSave(request: NextRequest, isPatch: boolean) {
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
      let thumbnailUrl = sanitizeText(form.get("thumbnailUrl"), 400);
      let demoVideoUrl = sanitizeText(form.get("demoVideoUrl"), 400);

      const thumbFile = form.get("thumbnailFile");
      if (thumbFile instanceof File && thumbFile.size > 0) {
        const stored = await persistAssetFile({
          prefix: "proj-thumb",
          file: thumbFile,
          maxBytes: 6 * 1024 * 1024,
        });
        thumbnailUrl = stored.publicUrl;
      }

      const videoFile = form.get("demoVideoFile");
      if (videoFile instanceof File && videoFile.size > 0) {
        const stored = await persistAssetFile({
          prefix: "proj-video",
          file: videoFile,
          maxBytes: 25 * 1024 * 1024,
          allowVideo: true,
        });
        demoVideoUrl = stored.publicUrl;
      }

      const existingScreenshotsRaw = sanitizeText(
        form.get("existingScreenshots"),
        2000
      );
      const screenshots = existingScreenshotsRaw
        ? existingScreenshotsRaw
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

      const screenshotFiles = form.getAll("screenshotFiles");
      for (const entry of screenshotFiles) {
        if (entry instanceof File && entry.size > 0) {
          const stored = await persistAssetFile({
            prefix: "proj-shot",
            file: entry,
            maxBytes: 6 * 1024 * 1024,
          });
          screenshots.push(stored.publicUrl);
        }
      }

      const portfolio = await upsertProject(
        {
          id: isPatch ? sanitizeText(form.get("id"), 64) : undefined,
          slug: sanitizeText(form.get("slug"), 80),
          title: form.get("title"),
          shortTitle: form.get("shortTitle"),
          subtitle: form.get("subtitle"),
          category: form.get("category"),
          status: form.get("status"),
          statusTone: form.get("statusTone"),
          achievementBadge: form.get("achievementBadge"),
          sceneType: form.get("sceneType"),
          summary: form.get("summary"),
          problemStatement: form.get("problemStatement"),
          solution: form.get("solution"),
          hardware: form.get("hardware"),
          software: form.get("software"),
          technologies: form.get("technologies"),
          myContribution: form.get("myContribution"),
          implementedFeatures: form.get("implementedFeatures"),
          plannedFeatures: form.get("plannedFeatures"),
          researchTopics: form.get("researchTopics"),
          researchNote: form.get("researchNote"),
          githubUrl: form.get("githubUrl"),
          liveDemoUrl: form.get("liveDemoUrl"),
          thumbnailUrl,
          screenshots,
          demoVideoUrl,
          featured: form.get("featured") === "true",
          visibility: form.get("visibility") === "DRAFT" ? "DRAFT" : "PUBLISHED",
        },
        ip
      );

      return NextResponse.json(
        { portfolio },
        { status: isPatch ? 200 : 201, headers: { "Cache-Control": "private, no-store" } }
      );
    }

    const body = (await request.json()) as Record<string, unknown>;
    const portfolio = await upsertProject(body, ip);
    return NextResponse.json(
      { portfolio },
      { status: isPatch ? 200 : 201, headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save project." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function POST(request: NextRequest) {
  return handleProjectSave(request, false);
}

export async function PATCH(request: NextRequest) {
  return handleProjectSave(request, true);
}

export async function DELETE(request: NextRequest) {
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

  const id = sanitizeText(request.nextUrl.searchParams.get("id"), 64);
  if (!id) {
    return NextResponse.json({ error: "Project id is required." }, { status: 400 });
  }

  try {
    const portfolio = await removeProject(id, getClientIp(request));
    return NextResponse.json(
      { portfolio },
      { status: 200, headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete project." },
      { status: 404 }
    );
  }
}
