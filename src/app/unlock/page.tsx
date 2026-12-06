import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { UnlockScreen } from "@/components/UnlockScreen";
import { sanitizeNextPath } from "@/lib/auth";
import { getServerSession } from "@/lib/serverAuth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Portfolio Access",
};

interface UnlockPageProps {
  searchParams: Promise<{ next?: string }>;
}

export default async function UnlockPage({ searchParams }: UnlockPageProps) {
  const session = await getServerSession();
  const params = await searchParams;
  const safeNext = sanitizeNextPath(params.next);

  if (session) {
    redirect(safeNext);
  }

  return <UnlockScreen nextPath={safeNext} />;
}
