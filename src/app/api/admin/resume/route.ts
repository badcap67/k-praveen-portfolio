import { NextResponse, type NextRequest } from "next/server";
import { persistAssetFile } from "@/lib/objectStorage";
import { deleteResumeAsset, saveResumeAsset } from "@/lib/portfolioStore";
import { getClientIp } from "@/lib/rateLimit";
import { getAdminSessionFromRequest, verifySameOrigin } from "@/lib/serverAuth";

export async function POST(request: NextRequest) {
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

  const form = await request.formData();
  const fileEntry = form.get("file");
  if (!(fileEntry instanceof File)) {
    return NextResponse.json(
      { error: "Resume PDF file is required." },
      { status: 400 }
    );
  }

  try {
    const uploaded = await persistAssetFile({
      prefix: "resume",
      file: fileEntry,
      maxBytes: 10 * 1024 * 1024,
      pdfOnly: true,
    });
    const portfolio = await saveResumeAsset(uploaded, getClientIp(request));
    return NextResponse.json(
      { portfolio },
      { status: 200, headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to upload resume." },
      { status: 400 }
    );
  }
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

  const portfolio = await deleteResumeAsset(getClientIp(request));
  return NextResponse.json(
    { portfolio },
    { status: 200, headers: { "Cache-Control": "private, no-store" } }
  );
}
