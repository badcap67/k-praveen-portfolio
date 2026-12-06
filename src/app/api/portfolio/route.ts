import { NextResponse, type NextRequest } from "next/server";
import { readPortfolioData } from "@/lib/portfolioStore";
import { getSessionFromRequest } from "@/lib/serverAuth";

export async function GET(request: NextRequest) {
  const session = await getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const data = await readPortfolioData({ includeDrafts: false });
  return NextResponse.json(data, {
    status: 200,
    headers: { "Cache-Control": "private, no-store" },
  });
}
