import { NextResponse, type NextRequest } from "next/server";
import { persistAssetFile } from "@/lib/objectStorage";
import {
  readPortfolioData,
  removeCertification,
  sanitizeText,
  upsertCertification,
} from "@/lib/portfolioStore";
import { getClientIp } from "@/lib/rateLimit";
import { getAdminSessionFromRequest, verifySameOrigin } from "@/lib/serverAuth";
import type { PublishVisibility } from "@/types/portfolio";

export async function GET(request: NextRequest) {
  const admin = await getAdminSessionFromRequest(request);
  if (!admin) {
    return NextResponse.json(
      { error: "Owner administrative authorization required." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const data = await readPortfolioData({ includeDrafts: true });
  return NextResponse.json(
    { certifications: data.certifications },
    { status: 200, headers: { "Cache-Control": "private, no-store" } }
  );
}

async function handleSave(request: NextRequest, isPatch: boolean) {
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
          prefix: "cert",
          file: fileEntry,
          maxBytes: 8 * 1024 * 1024,
        });
      }

      const rawSkills = sanitizeText(form.get("skillsAcquired"), 400);
      const skillsAcquired = rawSkills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const vis =
        form.get("visibility") === "DRAFT" ? "DRAFT" : ("PUBLISHED" as PublishVisibility);

      const result = await upsertCertification({
        id: isPatch ? sanitizeText(form.get("id"), 64) : undefined,
        title: sanitizeText(form.get("title"), 160),
        issuer: sanitizeText(form.get("issuer"), 140),
        issueDate: sanitizeText(form.get("issueDate"), 60),
        expirationDate: sanitizeText(form.get("expirationDate"), 60),
        credentialId: sanitizeText(form.get("credentialId"), 100),
        verificationUrl: sanitizeText(form.get("verificationUrl"), 400),
        skillsAcquired,
        description: sanitizeText(form.get("description"), 800),
        category: sanitizeText(form.get("category"), 80),
        visibility: vis,
        uploadedAsset,
        ipAddress: ip,
      });

      return NextResponse.json(result, {
        status: isPatch ? 200 : 201,
        headers: { "Cache-Control": "private, no-store" },
      });
    }

    const body = (await request.json()) as Record<string, unknown>;
    const result = await upsertCertification({
      id: isPatch ? sanitizeText(body.id, 64) : undefined,
      title: sanitizeText(body.title, 160),
      issuer: sanitizeText(body.issuer, 140),
      issueDate: sanitizeText(body.issueDate, 60),
      expirationDate: sanitizeText(body.expirationDate, 60),
      credentialId: sanitizeText(body.credentialId, 100),
      verificationUrl: sanitizeText(body.verificationUrl, 400),
      skillsAcquired: Array.isArray(body.skillsAcquired)
        ? body.skillsAcquired.map(String)
        : typeof body.skillsAcquired === "string"
          ? body.skillsAcquired.split(",").map((s) => s.trim()).filter(Boolean)
          : [],
      description: sanitizeText(body.description, 800),
      category: sanitizeText(body.category, 80),
      visibility: body.visibility === "DRAFT" ? "DRAFT" : "PUBLISHED",
      ipAddress: ip,
    });

    return NextResponse.json(result, {
      status: isPatch ? 200 : 201,
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to save certification.",
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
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
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const id = sanitizeText(request.nextUrl.searchParams.get("id"), 64);
  if (!id) {
    return NextResponse.json(
      { error: "Certification id is required." },
      { status: 400 }
    );
  }

  try {
    const portfolio = await removeCertification(id, getClientIp(request));
    return NextResponse.json(
      { portfolio },
      { status: 200, headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to delete certification.",
      },
      { status: 404 }
    );
  }
}
