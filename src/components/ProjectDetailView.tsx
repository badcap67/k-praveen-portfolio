"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  FlaskConical,
  FolderGit2,
  Radio,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { PortfolioData, ProjectItem } from "@/types/portfolio";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { ThreeViewport, type ThreeViewportHandle } from "./three/ThreeViewport";

interface ProjectDetailViewProps {
  portfolio: PortfolioData;
  projectSlug: string;
}

export function ProjectDetailView({
  portfolio,
  projectSlug,
}: ProjectDetailViewProps) {
  const [wireframe, setWireframe] = useState(false);
  const [scanActive, setScanActive] = useState(false);

  const projectIndex = portfolio.projects.findIndex(
    (item) => item.slug === projectSlug
  );
  const project: ProjectItem =
    portfolio.projects[projectIndex >= 0 ? projectIndex : 0];
  const prevProject =
    projectIndex > 0 ? portfolio.projects[projectIndex - 1] : null;
  const nextProject =
    projectIndex >= 0 && projectIndex < portfolio.projects.length - 1
      ? portfolio.projects[projectIndex + 1]
      : null;

  const handleRef = useRef<ThreeViewportHandle | null>(null);

  return (
    <div className="min-h-[100dvh] bg-navy-900 text-slate-100">
      <Navbar ownerName={portfolio.profile.name} />

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/#projects"
            className="inline-flex items-center gap-2 rounded-xl border border-silver-400/20 bg-navy-950/75 px-4 py-2 font-mono text-xs text-silver-300 transition hover:border-electric-cyan/50 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Project Gallery</span>
          </Link>

          <span className="rounded-full border border-electric-blue/40 bg-electric-blue/15 px-3.5 py-1 font-mono text-xs text-electric-cyan">
            PROJECT {project.number} // {project.category}
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="space-y-8"
        >
          {/* Header */}
          <div className="glass-panel rounded-2xl p-6 sm:p-8">
            {project.achievementBadge && (
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-hero-red/50 bg-hero-red/18 px-3.5 py-1 font-mono text-xs text-red-200">
                <Award className="h-4 w-4 text-red-300" />
                <span>{project.achievementBadge}</span>
              </div>
            )}

            <h1 className="metallic-text font-display text-3xl font-bold tracking-tight sm:text-4xl">
              {project.title}
            </h1>
            <p className="mt-2 text-base font-medium text-electric-cyan">
              {project.subtitle}
            </p>
            <p className="mt-4 max-w-4xl leading-relaxed text-silver-300">
              {project.summary}
            </p>

            {/* Status & Link Actions */}
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-silver-400/15 pt-5">
              <span className="rounded-lg border border-silver-400/25 bg-navy-950/80 px-3 py-1.5 font-mono text-xs text-silver-200">
                Status: {project.status}
              </span>

              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-electric-blue px-3.5 py-1.5 font-mono text-xs text-white transition hover:bg-electric-cyan hover:text-navy-950"
                >
                  <FolderGit2 className="h-3.5 w-3.5" />
                  GitHub Repository
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}

              {project.liveDemoUrl && (
                <a
                  href={project.liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-electric-cyan/45 bg-electric-blue/15 px-3.5 py-1.5 font-mono text-xs text-electric-cyan transition hover:bg-electric-blue/30 hover:text-white"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Live Demo
                </a>
              )}
            </div>
          </div>

          {/* Interactive 3D Inspection Stage */}
          <div className="glass-panel overflow-hidden rounded-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-silver-400/15 px-6 py-4">
              <p className="font-mono text-xs tracking-widest text-electric-cyan uppercase">
                Interactive 3D System Model
              </p>

              <div className="flex flex-wrap items-center gap-2">
                {project.slug === "cap-hostel-attendance" && (
                  <button
                    type="button"
                    onClick={() => setScanActive((s) => !s)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs transition ${
                      scanActive
                        ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                        : "border-electric-cyan/45 bg-electric-blue/15 text-electric-cyan"
                    }`}
                  >
                    <Radio className="h-3.5 w-3.5" />
                    {scanActive ? "PIR Detection Active" : "Trigger PIR Scan"}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setWireframe((w) => !w)}
                  className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition ${
                    wireframe
                      ? "border-electric-cyan bg-electric-blue/25 text-white"
                      : "border-silver-400/20 bg-navy-900 text-silver-300"
                  }`}
                >
                  {wireframe ? "Solid View" : "Wireframe"}
                </button>

                <button
                  type="button"
                  onClick={() => handleRef.current?.zoomIn()}
                  aria-label="Zoom in"
                  className="rounded-lg border border-silver-400/20 bg-navy-900 p-1.5 text-silver-300 hover:text-white"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleRef.current?.zoomOut()}
                  aria-label="Zoom out"
                  className="rounded-lg border border-silver-400/20 bg-navy-900 p-1.5 text-silver-300 hover:text-white"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleRef.current?.resetView()}
                  aria-label="Reset camera"
                  className="rounded-lg border border-silver-400/20 bg-navy-900 p-1.5 text-silver-300 hover:text-white"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="h-[24rem] w-full bg-navy-950 sm:h-[30rem]">
              <ThreeViewport
                sceneKind={project.sceneType}
                enableOrbit
                enableZoom
                options={{ wireframe, scanActive }}
                ariaLabel={`Detailed interactive 3D view of ${project.title}`}
                onControllerReady={(h) => {
                  handleRef.current = h;
                }}
              />
            </div>
          </div>

          {/* Optional Uploaded Media (Thumbnail / Screenshots / Demo Video) */}
          {(project.thumbnailUrl ||
            project.screenshots.length > 0 ||
            project.demoVideoUrl) && (
            <div className="glass-panel space-y-5 rounded-2xl p-6">
              <p className="font-mono text-xs tracking-wider text-electric-cyan uppercase">
                Uploaded Media & Demonstration
              </p>
              {project.demoVideoUrl && (
                <video
                  src={project.demoVideoUrl}
                  controls
                  className="max-h-96 w-full rounded-xl border border-silver-400/20 bg-navy-950"
                />
              )}
              {(project.thumbnailUrl || project.screenshots.length > 0) && (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {project.thumbnailUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={project.thumbnailUrl}
                      alt={`${project.title} thumbnail`}
                      className="h-48 w-full rounded-xl border border-silver-400/20 object-cover"
                    />
                  )}
                  {project.screenshots.map((shot, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={shot}
                      src={shot}
                      alt={`${project.title} screenshot ${i + 1}`}
                      className="h-48 w-full rounded-xl border border-silver-400/20 object-cover"
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Problem & Solution */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="glass-panel rounded-2xl p-6">
              <p className="font-mono text-xs tracking-wider text-hero-red-bright uppercase">
                Problem Statement
              </p>
              <p className="mt-3 leading-relaxed text-silver-300">
                {project.problemStatement}
              </p>
            </div>

            <div className="glass-panel rounded-2xl p-6">
              <p className="font-mono text-xs tracking-wider text-electric-cyan uppercase">
                Solution Architecture
              </p>
              <p className="mt-3 leading-relaxed text-silver-300">
                {project.solution}
              </p>
            </div>
          </div>

          {project.hardware.length > 0 && project.software.length > 0 && (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="glass-panel rounded-2xl p-6">
                <h2 className="font-display text-lg font-bold text-white">
                  Hardware Components
                </h2>
                <ul className="mt-3 space-y-2 text-sm text-silver-300">
                  {project.hardware.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
              <div className="glass-panel rounded-2xl p-6">
                <h2 className="font-display text-lg font-bold text-white">
                  Software & Integration
                </h2>
                <ul className="mt-3 space-y-2 text-sm text-silver-300">
                  {project.software.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {(project.implementedFeatures.length > 0 ||
            project.plannedFeatures.length > 0) && (
            <div className="grid gap-6 md:grid-cols-2">
              {project.implementedFeatures.length > 0 && (
                <div className="glass-panel rounded-2xl p-6">
                  <h2 className="flex items-center gap-2 font-display text-lg font-bold text-emerald-300">
                    <CheckCircle2 className="h-5 w-5" />
                    Implemented Prototype Modules
                  </h2>
                  <ul className="mt-3 space-y-2 text-sm text-silver-300">
                    {project.implementedFeatures.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {project.plannedFeatures.length > 0 && (
                <div className="glass-panel rounded-2xl p-6">
                  <h2 className="flex items-center gap-2 font-display text-lg font-bold text-electric-cyan">
                    <Clock className="h-5 w-5" />
                    Planned / Conceptual Features
                  </h2>
                  <ul className="mt-3 space-y-2 text-sm text-silver-300">
                    {project.plannedFeatures.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {project.researchTopics.length > 0 && (
            <div className="glass-panel rounded-2xl p-6">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
                <FlaskConical className="h-5 w-5 text-hero-red-bright" />
                Research Scope & Signalling Focus
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {project.researchTopics.map((topic) => (
                  <span
                    key={topic}
                    className="rounded-xl border border-hero-red/35 bg-hero-red/12 px-3.5 py-1.5 font-mono text-xs text-red-100"
                  >
                    {topic}
                  </span>
                ))}
              </div>
              {project.researchNote && (
                <p className="mt-4 rounded-xl border border-silver-400/15 bg-navy-950/75 p-4 text-sm text-silver-300">
                  {project.researchNote}
                </p>
              )}
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-2">
            <div className="glass-panel rounded-2xl p-6">
              <h2 className="font-display text-lg font-bold text-white">
                My Contribution
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-silver-300">
                {project.myContribution.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>

            <div className="glass-panel rounded-2xl p-6">
              <h2 className="font-display text-lg font-bold text-white">
                Technologies & Stack
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-xl border border-silver-400/20 bg-navy-950/80 px-3 py-1.5 font-mono text-xs text-silver-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-silver-400/15 pt-8">
            {prevProject ? (
              <Link
                href={`/projects/${prevProject.slug}`}
                className="inline-flex items-center gap-2 rounded-xl border border-silver-400/20 bg-navy-950/75 px-4 py-3 text-xs text-silver-300 transition hover:border-electric-cyan/50 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Previous: {prevProject.shortTitle}</span>
              </Link>
            ) : (
              <div />
            )}

            {nextProject && (
              <Link
                href={`/projects/${nextProject.slug}`}
                className="inline-flex items-center gap-2 rounded-xl border border-electric-cyan/40 bg-electric-blue/15 px-4 py-3 text-xs text-electric-cyan transition hover:bg-electric-blue/30 hover:text-white"
              >
                <span>Next: {nextProject.shortTitle}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </motion.div>
      </main>

      <Footer
        ownerName={portfolio.profile.name}
        institution={portfolio.profile.institution}
        contact={portfolio.contact}
      />
    </div>
  );
}
