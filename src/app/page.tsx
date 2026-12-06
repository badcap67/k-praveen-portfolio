import { redirect } from "next/navigation";
import { PortfolioShell } from "@/components/PortfolioShell";
import { readPortfolioData } from "@/lib/portfolioStore";
import { getServerSession } from "@/lib/serverAuth";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/unlock");
  }

  const data = await readPortfolioData({ includeDrafts: false });
  return <PortfolioShell initialData={data} />;
}
