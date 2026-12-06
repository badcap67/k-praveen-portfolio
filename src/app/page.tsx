import { PortfolioShell } from "@/components/PortfolioShell";
import { readPortfolioData } from "@/lib/portfolioStore";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await readPortfolioData({ includeDrafts: false });
  return <PortfolioShell initialData={data} />;
}
