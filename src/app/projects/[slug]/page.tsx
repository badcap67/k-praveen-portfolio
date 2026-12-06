import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ProjectDetailView } from "@/components/ProjectDetailView";
import { readPortfolioData } from "@/lib/portfolioStore";
import { getServerSession } from "@/lib/serverAuth";

export const dynamic = "force-dynamic";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const session = await getServerSession();
  if (!session) {
    return { title: "Protected Project" };
  }
  const { slug } = await params;
  const data = await readPortfolioData({ includeDrafts: false });
  const project = data.projects.find((item) => item.slug === slug);
  return {
    title: project ? project.title : "Project Details",
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const session = await getServerSession();
  const { slug } = await params;

  if (!session) {
    redirect(`/unlock?next=${encodeURIComponent(`/projects/${slug}`)}`);
  }

  const data = await readPortfolioData({ includeDrafts: false });
  const exists = data.projects.some((item) => item.slug === slug);
  if (!exists) {
    notFound();
  }

  return <ProjectDetailView portfolio={data} projectSlug={slug} />;
}
