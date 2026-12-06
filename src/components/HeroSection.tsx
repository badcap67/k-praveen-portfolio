"use client";

import { motion } from "framer-motion";
import { ArrowDownRight, Award, Cpu, FileBadge2, Mail, MapPin } from "lucide-react";
import type { PortfolioData } from "@/types/portfolio";
import { ThreeViewport } from "./three/ThreeViewport";

interface HeroSectionProps {
  profile: PortfolioData["profile"];
  stats: {
    projectsCount: number;
    certificationsCount: number;
    achievementsCount: number;
  };
}

export function HeroSection({ profile, stats }: HeroSectionProps) {
  function scrollToSection(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <section
      id="hero"
      className="relative min-h-[88dvh] overflow-hidden border-b border-silver-400/15 bg-navy-950"
    >
      <div className="pointer-events-none absolute inset-0 bg-telemetry-grid opacity-75" />
      <div className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-electric-blue/20 blur-[130px]" />
      <div className="pointer-events-none absolute right-0 bottom-0 h-96 w-96 rounded-full bg-hero-red/18 blur-[130px]" />

      {/* Interactive 3D Hero Backdrop */}
      <div className="absolute inset-0 opacity-85">
        <ThreeViewport
          sceneKind="hero"
          enableOrbit={false}
          ariaLabel="Interactive 3D aerospace telemetry grid and orbital nodes"
        />
      </div>

      {/* Subtle gradient legibility scrim on left */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-navy-950/92 via-navy-950/72 to-transparent" />

      <div className="relative z-10 mx-auto flex min-h-[88dvh] max-w-7xl flex-col justify-center px-4 py-16 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl"
        >
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-electric-blue/40 bg-electric-blue/12 px-3.5 py-1 font-mono text-[11px] tracking-[0.2em] text-electric-cyan uppercase">
              <Cpu className="h-3.5 w-3.5" />
              First-Year ECE Portfolio
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-silver-400/20 bg-navy-900/75 px-3 py-1 font-mono text-[11px] text-silver-300">
              <FileBadge2 className="h-3 w-3 text-electric-cyan" />
              {stats.certificationsCount} Certifications • {stats.projectsCount} Projects • {stats.achievementsCount} Achievements
            </span>
          </div>

          <div className="mb-4 space-y-1">
            <p className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {profile.name}
            </p>
            <p className="text-sm font-medium text-electric-cyan sm:text-base">
              {profile.role}
            </p>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-silver-400 sm:text-sm">
              <span>{profile.institution}</span>
              <span aria-hidden="true" className="text-hero-red-bright">
                •
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-silver-400" />
                {profile.location}
              </span>
            </p>
          </div>

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.12 }}
            className="hero-headline-gradient font-display text-4xl leading-[1.05] font-bold tracking-tight sm:text-5xl lg:text-6xl"
          >
            {profile.headline}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.22 }}
            className="mt-5 max-w-2xl text-base leading-relaxed text-silver-300 sm:text-lg"
          >
            {profile.supportingDescription}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.32 }}
            className="mt-8 flex flex-wrap gap-3.5"
          >
            <button
              type="button"
              onClick={() => scrollToSection("projects")}
              className="btn-futuristic inline-flex items-center gap-2 rounded-xl border border-electric-cyan/50 bg-gradient-to-r from-electric-blue to-[#1c59a8] px-5 py-3 font-display text-sm font-semibold tracking-wide text-white shadow-[0_10px_30px_rgba(22,119,210,0.35)] transition hover:scale-[1.02] hover:border-white/60"
            >
              <span>Explore My Projects</span>
              <ArrowDownRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => scrollToSection("achievements")}
              className="inline-flex items-center gap-2 rounded-xl border border-silver-400/25 bg-navy-800/80 px-5 py-3 font-display text-sm font-semibold tracking-wide text-silver-300 backdrop-blur-md transition hover:border-electric-cyan/45 hover:bg-navy-700/80 hover:text-white"
            >
              <Award className="h-4 w-4 text-electric-cyan" />
              <span>View My Achievements</span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection("contact")}
              className="inline-flex items-center gap-2 rounded-xl border border-hero-red/45 bg-hero-red/15 px-5 py-3 font-display text-sm font-semibold tracking-wide text-red-100 backdrop-blur-md transition hover:border-hero-red-bright hover:bg-hero-red/30 hover:text-white"
            >
              <Mail className="h-4 w-4 text-red-300" />
              <span>Contact Me</span>
            </button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
