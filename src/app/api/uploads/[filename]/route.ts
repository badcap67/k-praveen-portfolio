import { NextResponse, type NextRequest } from "next/server";
import { readStoredAsset } from "@/lib/objectStorage";
import { getSessionFromRequest } from "@/lib/serverAuth";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  const session = await getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { filename } = await context.params;
  const asset = await readStoredAsset(filename);
  if (!asset) {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }

  const downloadMode = request.nextUrl.searchParams.get("download") === "1";
  const safeDownloadName = asset.originalName.replace(/[^\w.\- ()]/g, "_");
  const disposition = downloadMode
    ? `attachment; filename="${safeDownloadName}"`
    : `inline; filename="${safeDownloadName}"`;

  return new NextResponse(new Uint8Array(asset.buffer), {
    status: 200,
    headers: {
      "Content-Type": asset.mimeType,
      "Content-Disposition": disposition,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
