"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  FlaskConical,
  FolderGit2,
  Maximize2,
  Radio,
  Star,
  X,
} from "lucide-react";
import type { ProjectItem } from "@/types/portfolio";
import { ThreeViewport } from "./three/ThreeViewport";

interface ProjectsSectionProps {
  projects: ProjectItem[];
}

const TONE_BADGE_MAP: Record<ProjectItem["statusTone"], string> = {
  active: "border-emerald-400/40 bg-emerald-500/12 text-emerald-300",
  prototype: "border-electric-cyan/45 bg-electric-blue/15 text-electric-cyan",
  concept: "border-silver-400/35 bg-silver-400/12 text-silver-300",
  research: "border-hero-red/45 bg-hero-red/15 text-red-200",
};

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  const [expandedProject, setExpandedProject] = useState<ProjectItem | null>(null);
  const [capScanActive, setCapScanActive] = useState(false);

  return (
    <section
      id="projects"
      className="relative scroll-mt-20 border-b border-silver-400/15 py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs tracking-[0.24em] text-electric-cyan uppercase">
              03 // Featured Engineering Work
            </p>
            <h2 className="metallic-text mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Interactive 3D Project Gallery
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-silver-400">
              Drag any 3D model to inspect hardware layouts, sensor interactions,
              miniature ecosystems, and biological pathway visualizations.
            </p>
          </div>

          <span className="self-start rounded-xl border border-electric-blue/35 bg-electric-blue/12 px-3.5 py-2 font-mono text-xs text-electric-cyan md:self-auto">
            {projects.length} Published Projects
          </span>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {projects.map((project, idx) => (
            <motion.article
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: Math.min(idx * 0.08, 0.28) }}
              className="glass-panel glass-panel-hover group flex flex-col overflow-hidden rounded-2xl"
            >
              {/* Interactive 3D Preview Window */}
              <div className="relative h-72 w-full border-b border-silver-400/15 bg-navy-950/85">
                <ThreeViewport
                  sceneKind={project.sceneType}
                  enableOrbit
                  enableZoom={false}
                  options={{
                    scanActive:
                      project.slug === "cap-hostel-attendance" && capScanActive,
                  }}
                  ariaLabel={`Interactive 3D preview for ${project.title}`}
                />

                {/* Top telemetry overlay */}
                <div className="pointer-events-none absolute top-3 right-3 left-3 flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg border border-silver-400/25 bg-navy-950/85 px-2.5 py-1 font-mono text-[11px] tracking-widest text-silver-300 backdrop-blur-md">
                      PROJECT {project.number} // {project.category}
                    </span>
                    {project.featured && (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-amber-400/40 bg-amber-500/15 px-2 py-1 font-mono text-[10px] text-amber-200 backdrop-blur-md">
                        <Star className="h-3 w-3" />
                        Featured
                      </span>
                    )}
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase backdrop-blur-md ${TONE_BADGE_MAP[project.statusTone]}`}
                  >
                    {project.status}
                  </span>
                </div>

                {/* Bottom interactive hints */}
                <div className="pointer-events-none absolute right-3 bottom-3 left-3 flex items-center justify-between gap-2">
                  <span className="rounded-md bg-navy-950/80 px-2.5 py-1 font-mono text-[10px] text-silver-400 backdrop-blur-sm">
                    Drag to rotate 3D model
                  </span>

                  <div className="pointer-events-auto flex items-center gap-2">
                    {project.slug === "cap-hostel-attendance" && (
                      <button
                        type="button"
                        onClick={() => setCapScanActive((s) => !s)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[10px] uppercase transition ${
                          capScanActive
                            ? "border-emerald-400/60 bg-emerald-500/25 text-emerald-200"
                            : "border-electric-cyan/40 bg-navy-950/85 text-electric-cyan hover:bg-electric-blue/25"
                        }`}
                      >
                        <Radio className="h-3 w-3" />
                        {capScanActive ? "PIR Active" : "Simulate PIR"}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setExpandedProject(project)}
                      aria-label={`Quick expand ${project.title}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-silver-400/25 bg-navy-950/85 px-2.5 py-1 font-mono text-[10px] text-silver-200 transition hover:border-electric-cyan/60 hover:text-white"
                    >
                      <Maximize2 className="h-3 w-3" />
                      Quick Inspect
                    </button>
                  </div>
                </div>
              </div>

              {/* Project Body */}
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  {project.achievementBadge && (
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-hero-red/50 bg-hero-red/18 px-3 py-1 font-mono text-[11px] font-medium text-red-200">
                      <Award className="h-3.5 w-3.5 text-red-300" />
                      <span>{project.achievementBadge}</span>
                    </div>
                  )}

                  <h3 className="font-display text-xl font-bold tracking-tight text-white">
                    {project.title}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-electric-cyan">
                    {project.subtitle}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-silver-300">
                    {project.summary}
                  </p>

                  <div className="mt-4 grid gap-3 rounded-xl border border-silver-400/12 bg-navy-950/60 p-4 text-xs">
                    <div>
                      <span className="font-mono text-[10px] tracking-wider text-hero-red-bright uppercase">
                        Problem Statement:{" "}
                      </span>
                      <span className="text-silver-300">
                        {project.problemStatement}
                      </span>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] tracking-wider text-electric-cyan uppercase">
                        Engineering Solution:{" "}
                      </span>
                      <span className="text-silver-300">{project.solution}</span>
                    </div>
                  </div>

                  {project.hardware.length > 0 && project.software.length > 0 && (
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-xl border border-silver-400/10 bg-navy-950/50 p-3">
                        <p className="mb-1.5 font-mono text-[10px] tracking-wider text-electric-cyan uppercase">
                          Hardware Stack
                        </p>
                        <ul className="space-y-1 text-xs text-silver-300">
                          {project.hardware.map((item) => (
                            <li key={item}>• {item}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-xl border border-silver-400/10 bg-navy-950/50 p-3">
                        <p className="mb-1.5 font-mono text-[10px] tracking-wider text-silver-400 uppercase">
                          Software Stack
                        </p>
                        <ul className="space-y-1 text-xs text-silver-300">
                          {project.software.map((item) => (
                            <li key={item}>• {item}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {project.slug === "smartfarm-ai" && (
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/5 p-3">
                        <p className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] tracking-wider text-emerald-300 uppercase">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Prototype Modules
                        </p>
                        <ul className="space-y-1 text-xs text-silver-300">
                          {project.implementedFeatures.slice(0, 3).map((item) => (
                            <li key={item}>• {item}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-xl border border-electric-blue/25 bg-electric-blue/5 p-3">
                        <p className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] tracking-wider text-electric-cyan uppercase">
                          <Clock className="h-3.5 w-3.5" />
                          Planned Roadmap
                        </p>
                        <ul className="space-y-1 text-xs text-silver-300">
                          {project.plannedFeatures.slice(0, 3).map((item) => (
                            <li key={item}>• {item}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {project.researchTopics.length > 0 && (
                    <div className="mt-4 rounded-xl border border-hero-red/25 bg-hero-red/8 p-3.5">
                      <p className="mb-2 flex items-center gap-1.5 font-mono text-[10px] tracking-wider text-red-200 uppercase">
                        <FlaskConical className="h-3.5 w-3.5" />
                        Research Focus Topics (Ongoing Exploration)
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {project.researchTopics.map((topic) => (
                          <span
                            key={topic}
                            className="rounded-md border border-hero-red/30 bg-navy-950/80 px-2 py-0.5 font-mono text-[11px] text-silver-200"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-silver-400/20 bg-navy-900/80 px-2.5 py-1 font-mono text-[11px] text-silver-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action Footer */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-silver-400/15 pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-silver-400/25 bg-navy-900/80 px-3 py-1.5 text-xs font-medium text-silver-200 transition hover:border-electric-cyan/50 hover:text-white"
                      >
                        <FolderGit2 className="h-3.5 w-3.5 text-electric-cyan" />
                        GitHub
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    {project.liveDemoUrl && (
                      <a
                        href={project.liveDemoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-silver-400/25 bg-navy-900/80 px-3 py-1.5 text-xs font-medium text-silver-200 transition hover:border-electric-cyan/50 hover:text-white"
                      >
                        <ExternalLink className="h-3.5 w-3.5 text-electric-cyan" />
                        Live Demo
                      </a>
                    )}
                  </div>

                  <Link
                    href={`/projects/${project.slug}`}
                    className="btn-futuristic ml-auto inline-flex items-center gap-1.5 rounded-xl border border-electric-cyan/45 bg-electric-blue/18 px-4 py-2 font-display text-xs font-semibold tracking-wide text-white transition hover:bg-electric-blue/35"
                  >
                    <span>Project Details</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Quick Inspect Modal */}
      <AnimatePresence>
        {expandedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/85 p-4 backdrop-blur-md"
            onClick={() => setExpandedProject(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={expandedProject.title}
              className="glass-panel relative max-h-[90dvh] w-full max-w-4xl overflow-y-auto rounded-2xl p-6 sm:p-8"
            >
              <button
                type="button"
                onClick={() => setExpandedProject(null)}
                aria-label="Close project quick inspect"
                className="absolute top-5 right-5 rounded-lg border border-silver-400/20 bg-navy-900/80 p-2 text-silver-300 transition hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

              <p className="font-mono text-xs tracking-[0.2em] text-electric-cyan uppercase">
                Project {expandedProject.number} // Quick Engineering View
              </p>
              <h3 className="mt-1 pr-10 font-display text-2xl font-bold text-white">
                {expandedProject.title}
              </h3>
              <p className="text-sm text-silver-400">{expandedProject.subtitle}</p>

              <div className="mt-5 h-72 w-full overflow-hidden rounded-xl border border-silver-400/20 bg-navy-950">
                <ThreeViewport
                  sceneKind={expandedProject.sceneType}
                  enableOrbit
                  enableZoom
                  options={{ scanActive: true }}
                  ariaLabel={`Expanded 3D view for ${expandedProject.title}`}
                />
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-silver-400/15 bg-navy-950/70 p-4">
                  <p className="font-mono text-[11px] text-electric-cyan uppercase">
                    My Contribution
                  </p>
                  <ul className="mt-2 space-y-1.5 text-sm text-silver-300">
                    {expandedProject.myContribution.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-silver-400/15 bg-navy-950/70 p-4">
                  <p className="font-mono text-[11px] text-silver-400 uppercase">
                    Development Status
                  </p>
                  <p className="mt-2 text-sm font-medium text-white">
                    {expandedProject.status}
                  </p>
                  {expandedProject.researchNote && (
                    <p className="mt-2 text-xs text-red-200">
                      {expandedProject.researchNote}
                    </p>
                  )}
                  <div className="mt-4">
                    <Link
                      href={`/projects/${expandedProject.slug}`}
                      onClick={() => setExpandedProject(null)}
                      className="inline-flex items-center gap-2 rounded-lg bg-electric-blue px-4 py-2 font-display text-xs font-semibold text-white transition hover:bg-electric-cyan hover:text-navy-950"
                    >
                      Open Full Dedicated Page
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
