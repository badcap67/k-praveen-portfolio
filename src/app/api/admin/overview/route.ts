import { NextResponse, type NextRequest } from "next/server";
import {
  getActiveObjectStorageMode,
  isS3Configured,
  isVercelBlobConfigured,
} from "@/lib/objectStorage";
import { readPortfolioData } from "@/lib/portfolioStore";
import { isDatabaseConfigured } from "@/lib/prisma";
import {
  getAdminSessionFromRequest,
  isAdminPasswordConfigured,
  isPasswordConfigured,
} from "@/lib/serverAuth";

export async function GET(request: NextRequest) {
  const admin = await getAdminSessionFromRequest(request);
  if (!admin) {
    return NextResponse.json(
      { error: "Owner administrative authorization required." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const portfolio = await readPortfolioData({ includeDrafts: true });

  return NextResponse.json(
    {
      portfolio,
      environmentStatus: {
        hasPortfolioPassword: isPasswordConfigured(),
        hasAdminPassword: isAdminPasswordConfigured(),
        hasDatabaseUrl: isDatabaseConfigured(),
        hasBlobStorage: isVercelBlobConfigured(),
        hasS3Storage: isS3Configured(),
        hasGithubToken: Boolean(process.env.GITHUB_TOKEN?.trim()),
        activeStorageMode: getActiveObjectStorageMode(),
      },
    },
    { status: 200, headers: { "Cache-Control": "private, no-store" } }
  );
}
