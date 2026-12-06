"use client";

import { motion } from "framer-motion";
import { Compass, FlaskConical } from "lucide-react";
import type { JourneyMilestone, ResearchInterestItem } from "@/types/portfolio";

interface JourneySectionProps {
  milestones: JourneyMilestone[];
  researchInterests: ResearchInterestItem[];
}

const STATUS_STYLE: Record<JourneyMilestone["status"], string> = {
  completed: "border-emerald-400/40 bg-emerald-500/12 text-emerald-300",
  active: "border-electric-cyan/45 bg-electric-blue/15 text-electric-cyan",
  upcoming: "border-hero-red/45 bg-hero-red/15 text-red-200",
};

export function JourneySection({
  milestones,
  researchInterests,
}: JourneySectionProps) {
  return (
    <section
      id="journey"
      className="relative scroll-mt-20 border-b border-silver-400/15 bg-navy-950/55 py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <p className="font-mono text-xs tracking-[0.24em] text-electric-cyan uppercase">
            07 // Progression & Scientific Inquiry
          </p>
          <h2 className="metallic-text mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Learning Journey & Research Interests
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-silver-400">
            An evolving engineering timeline from foundational ECE curiosity to
            embedded prototypes, hackathons, and ongoing scientific research.
          </p>
        </div>

        {/* Timeline */}
        <div className="relative space-y-6 before:absolute before:top-3 before:bottom-3 before:left-5 before:w-px before:bg-gradient-to-b before:from-electric-cyan/70 before:via-silver-400/25 before:to-hero-red/60 md:before:left-1/2">
          {milestones.map((item, idx) => {
            const isLeft = idx % 2 === 0;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: Math.min(idx * 0.05, 0.25) }}
                className={`relative flex items-start gap-6 md:justify-between ${
                  isLeft ? "md:flex-row" : "md:flex-row-reverse"
                }`}
              >
                <div className="relative z-10 mt-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-electric-cyan/60 bg-navy-950 font-mono text-xs font-semibold text-electric-cyan shadow-[0_0_20px_rgba(56,189,248,0.3)] md:absolute md:left-1/2 md:-translate-x-1/2">
                  {String(idx + 1).padStart(2, "0")}
                </div>

                <div className="w-full md:w-[45%]">
                  <div className="glass-panel glass-panel-hover rounded-2xl p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-silver-400 uppercase">
                        <Compass className="h-3.5 w-3.5 text-electric-cyan" />
                        {item.period}
                      </span>

                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase ${STATUS_STYLE[item.status]}`}
                      >
                        {item.status}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-lg font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-silver-300">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="hidden md:block md:w-[45%]" />
              </motion.div>
            );
          })}
        </div>

        {/* Dynamic Research Interests */}
        {researchInterests.length > 0 && (
          <div className="mt-16 grid gap-6 md:grid-cols-2">
            {researchInterests.map((res) => (
              <motion.article
                key={res.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                className="glass-panel glass-panel-hover rounded-2xl p-6"
              >
                <div className="flex items-center gap-2 font-mono text-[11px] tracking-wider text-hero-red-bright uppercase">
                  <FlaskConical className="h-4 w-4" />
                  <span>{res.domain}</span>
                </div>
                <h3 className="mt-2 font-display text-xl font-bold text-white">
                  {res.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-silver-300">
                  {res.summary}
                </p>
                {res.topics.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {res.topics.map((t) => (
                      <span
                        key={t}
                        className="rounded-lg border border-hero-red/30 bg-hero-red/10 px-2.5 py-1 font-mono text-[11px] text-red-100"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
                <p className="mt-4 border-t border-silver-400/15 pt-3 text-xs text-silver-400">
                  {res.statusNote}
                </p>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
