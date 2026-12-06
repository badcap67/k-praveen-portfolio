"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  BookOpen,
  Compass,
  Cpu,
  GraduationCap,
  Layers,
  Shield,
  Sparkles,
} from "lucide-react";
import type { PortfolioData } from "@/types/portfolio";

interface AboutAndEducationSectionProps {
  profile: PortfolioData["profile"];
  education: PortfolioData["education"];
}

export function AboutAndEducationSection({
  profile,
  education,
}: AboutAndEducationSectionProps) {
  return (
    <section
      id="about"
      className="relative scroll-mt-20 border-b border-silver-400/15 py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs tracking-[0.24em] text-electric-cyan uppercase">
              01 // Identity & Foundation
            </p>
            <h2 className="metallic-text mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              About Me & Academic Foundation
            </h2>
          </div>

          <Link
            href="/admin"
            className="inline-flex items-center gap-2 rounded-xl border border-silver-400/20 bg-navy-800/75 px-4 py-2 text-xs font-medium text-silver-300 transition hover:border-electric-cyan/50 hover:text-white"
          >
            <Shield className="h-3.5 w-3.5 text-electric-cyan" />
            <span>Manage in Owner CMS</span>
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* About Me */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="glass-panel glass-panel-hover rounded-2xl p-6 sm:p-8 lg:col-span-7"
          >
            <div className="mb-4 flex items-center gap-2.5 text-electric-cyan">
              <Compass className="h-5 w-5" />
              <h3 className="font-display text-xl font-semibold text-white">
                {profile.aboutTitle}
              </h3>
            </div>

            <p className="leading-relaxed text-silver-300">
              {profile.aboutSummary}
            </p>

            <div className="mt-6 grid gap-3">
              {profile.aboutHighlights.map((item, idx) => (
                <div
                  key={`${idx}-${item.slice(0, 16)}`}
                  className="flex items-start gap-3 rounded-xl border border-silver-400/12 bg-navy-950/60 px-4 py-3"
                >
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-electric-cyan" />
                  <p className="text-sm text-silver-300">{item}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Education */}
          <motion.div
            id="education"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="glass-panel glass-panel-hover flex flex-col justify-between rounded-2xl p-6 sm:p-8 lg:col-span-5"
          >
            <div>
              <div className="mb-5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-electric-blue/35 bg-electric-blue/15 text-electric-cyan">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-mono text-[11px] tracking-[0.2em] text-silver-400 uppercase">
                      Education
                    </p>
                    <h3 className="font-display text-lg font-semibold text-white">
                      Academic Track
                    </h3>
                  </div>
                </div>
                <span className="rounded-full border border-hero-red/45 bg-hero-red/15 px-3 py-1 font-mono text-[11px] text-red-200">
                  {education.yearLevel}
                </span>
              </div>

              <div className="space-y-4">
                <div className="rounded-xl border border-silver-400/15 bg-navy-950/65 p-4">
                  <p className="font-mono text-[11px] tracking-wider text-electric-cyan uppercase">
                    Institution
                  </p>
                  <p className="mt-1 font-display text-base font-semibold text-white">
                    {education.institution}
                  </p>
                  <p className="mt-0.5 text-sm text-silver-400">
                    {education.location}
                  </p>
                </div>

                <div className="rounded-xl border border-silver-400/15 bg-navy-950/65 p-4">
                  <p className="font-mono text-[11px] tracking-wider text-electric-cyan uppercase">
                    Degree Program
                  </p>
                  <p className="mt-1 text-sm font-medium text-white">
                    {education.degree}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-silver-400/15 bg-navy-950/65 p-3.5">
                    <p className="font-mono text-[10px] tracking-wider text-silver-400 uppercase">
                      CGPA / Score
                    </p>
                    <p className="mt-1 text-sm font-medium text-white">
                      {education.cgpa || "Not yet published"}
                    </p>
                  </div>

                  <div className="rounded-xl border border-silver-400/15 bg-navy-950/65 p-3.5">
                    <p className="font-mono text-[10px] tracking-wider text-silver-400 uppercase">
                      Academic Dates
                    </p>
                    <p className="mt-1 text-sm font-medium text-white">
                      {education.academicPeriod || "First Year"}
                    </p>
                  </div>
                </div>

                {education.academicScoresNote && (
                  <div className="rounded-xl border border-silver-400/12 bg-navy-950/55 p-3.5 text-xs text-silver-300">
                    {education.academicScoresNote}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-silver-400/15 pt-4 text-xs text-silver-400">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <Cpu className="h-3.5 w-3.5 text-electric-cyan" />
                  Hardware
                </span>
                <span className="inline-flex items-center gap-1">
                  <Layers className="h-3.5 w-3.5 text-electric-cyan" />
                  Systems
                </span>
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="h-3.5 w-3.5 text-hero-red-bright" />
                  Research
                </span>
              </div>

              <Link
                href="/admin"
                className="font-mono text-[11px] text-electric-cyan underline-offset-4 hover:underline"
              >
                Update in /admin
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
