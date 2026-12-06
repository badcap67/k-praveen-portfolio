import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectDetailView } from "@/components/ProjectDetailView";
import { readPortfolioData } from "@/lib/portfolioStore";

export const dynamic = "force-dynamic";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await readPortfolioData({ includeDrafts: false });
  const project = data.projects.find((item) => item.slug === slug);
  return {
    title: project ? project.title : "Project Details",
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const data = await readPortfolioData({ includeDrafts: false });
  const exists = data.projects.some((item) => item.slug === slug);
  if (!exists) {
    notFound();
  }

  return <ProjectDetailView portfolio={data} projectSlug={slug} />;
}
