import { NextResponse } from "next/server";
import { readPortfolioData } from "@/lib/portfolioStore";

export async function GET() {
  const data = await readPortfolioData({ includeDrafts: false });
  return NextResponse.json(data, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}
