import { NextResponse, type NextRequest } from "next/server";
import { readStoredAsset } from "@/lib/objectStorage";
import { isAssetPubliclyPublished } from "@/lib/portfolioStore";
import { getAdminSessionFromRequest } from "@/lib/serverAuth";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  const publicUrl = `/api/uploads/${filename}`;
  const isPublishedAsset = await isAssetPubliclyPublished(publicUrl);

  if (!isPublishedAsset) {
    const admin = await getAdminSessionFromRequest(request);
    if (!admin) {
      return NextResponse.json(
        { error: "Authorization required to view draft or private assets." },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }
  }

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
      "Cache-Control": isPublishedAsset
        ? "public, max-age=60, stale-while-revalidate=300"
        : "private, no-store",
    },
  });
}
