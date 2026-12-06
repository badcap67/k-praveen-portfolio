import { NextResponse, type NextRequest } from "next/server";
import { persistAssetFile } from "@/lib/objectStorage";
import { saveResumeAsset } from "@/lib/portfolioStore";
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
  const fileEntry = formData.get("file");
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
      { error: err instanceof Error ? err.message : "Resume upload failed." },
      { status: 400 }
    );
  }
}
