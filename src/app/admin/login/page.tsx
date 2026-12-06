import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminLoginScreen } from "@/components/admin/AdminLoginScreen";
import { sanitizeNextPath } from "@/lib/auth";
import { getAdminServerSession } from "@/lib/serverAuth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Owner CMS Login",
};

interface AdminLoginPageProps {
  searchParams: Promise<{ next?: string }>;
}

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const admin = await getAdminServerSession();
  const params = await searchParams;
  const safeNext = sanitizeNextPath(params.next, "/admin");

  if (admin) {
    redirect(safeNext);
  }

  return <AdminLoginScreen nextPath={safeNext} />;
}
