import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminDashboardShell } from "@/components/admin/AdminDashboardShell";
import {
  getActiveObjectStorageMode,
  isS3Configured,
  isVercelBlobConfigured,
} from "@/lib/objectStorage";
import { readPortfolioData } from "@/lib/portfolioStore";
import { isDatabaseConfigured } from "@/lib/prisma";
import {
  getAdminServerSession,
  isAdminPasswordConfigured,
  isPasswordConfigured,
} from "@/lib/serverAuth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Owner CMS Dashboard",
};

export default async function AdminDashboardPage() {
  const admin = await getAdminServerSession();
  if (!admin) {
    redirect("/admin/login");
  }

  const portfolio = await readPortfolioData({ includeDrafts: true });

  return (
    <AdminDashboardShell
      initialPortfolio={portfolio}
      envStatus={{
        hasPortfolioPassword: isPasswordConfigured(),
        hasAdminPassword: isAdminPasswordConfigured(),
        hasDatabaseUrl: isDatabaseConfigured(),
        hasBlobStorage: isVercelBlobConfigured(),
        hasS3Storage: isS3Configured(),
        hasGithubToken: Boolean(process.env.GITHUB_TOKEN?.trim()),
        activeStorageMode: getActiveObjectStorageMode(),
      }}
    />
  );
}
