"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Brain, Code2, Cpu, Wrench } from "lucide-react";
import type { SkillCategory } from "@/types/portfolio";

interface SkillsSectionProps {
  categories: SkillCategory[];
}

const CATEGORY_ICONS: Record<string, typeof Cpu> = {
  electronics: Cpu,
  programming: Code2,
  "ai-tech": Brain,
  tools: Wrench,
};

export function SkillsSection({ categories }: SkillsSectionProps) {
  const [selectedId, setSelectedId] = useState<string>("all");

  const visibleCategories =
    selectedId === "all"
      ? categories
      : categories.filter((cat) => cat.id === selectedId);

  return (
    <section
      id="skills"
      className="relative scroll-mt-20 border-b border-silver-400/15 bg-navy-950/50 py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs tracking-[0.24em] text-electric-cyan uppercase">
              02 // Technical Stack
            </p>
            <h2 className="metallic-text mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Technical Skills & Tools
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-silver-400">
              Qualitative progression across electronics, embedded prototyping,
              software development, and AI tools—reflecting hands-on usage rather
              than arbitrary scores.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter technical skill categories"
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedId === "all"}
              onClick={() => setSelectedId("all")}
              className={`rounded-xl px-3.5 py-2 font-mono text-xs transition ${
                selectedId === "all"
                  ? "border border-electric-cyan/60 bg-electric-blue/25 text-white"
                  : "border border-silver-400/20 bg-navy-900/75 text-silver-400 hover:text-white"
              }`}
            >
              All Domains
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={selectedId === cat.id}
                onClick={() => setSelectedId(cat.id)}
                className={`rounded-xl px-3.5 py-2 font-mono text-xs transition ${
                  selectedId === cat.id
                    ? "border border-electric-cyan/60 bg-electric-blue/25 text-white"
                    : "border border-silver-400/20 bg-navy-900/75 text-silver-400 hover:text-white"
                }`}
              >
                {cat.title.split(" ")[0]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {visibleCategories.map((category, idx) => {
            const Icon = CATEGORY_ICONS[category.id] || Cpu;
            const accentBorder =
              category.accent === "red"
                ? "border-hero-red/35 text-red-300 bg-hero-red/12"
                : category.accent === "silver"
                  ? "border-silver-400/35 text-silver-300 bg-silver-400/12"
                  : "border-electric-blue/40 text-electric-cyan bg-electric-blue/12";

            return (
              <motion.article
                key={category.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                className="glass-panel glass-panel-hover rounded-2xl p-6"
              >
                <div className="mb-5 flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl border ${accentBorder}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-semibold text-white">
                        {category.title}
                      </h3>
                      <p className="text-xs text-silver-400">
                        {category.subtitle}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  {category.skills.map((skill) => (
                    <div
                      key={skill.name}
                      className="rounded-xl border border-silver-400/12 bg-navy-950/70 px-4 py-3 transition hover:border-electric-cyan/35"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-medium text-white">
                          {skill.name}
                        </span>
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-[10px] tracking-wider text-silver-400 uppercase">
                            {skill.stage}
                          </span>
                          {/* Qualitative 4-segment LED telemetry bar (never percentages) */}
                          <div
                            className="flex items-center gap-1"
                            aria-label={`${skill.name}: ${skill.stage}`}
                          >
                            {[1, 2, 3, 4].map((seg) => (
                              <span
                                key={seg}
                                className={`h-2.5 w-1.5 rounded-sm transition-all ${
                                  seg <= skill.signalLevel
                                    ? category.accent === "red"
                                      ? "bg-hero-red-bright shadow-[0_0_8px_rgba(225,45,71,0.55)]"
                                      : "bg-electric-cyan shadow-[0_0_8px_rgba(56,189,248,0.55)]"
                                    : "bg-silver-400/15"
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                      {skill.note && (
                        <p className="mt-1.5 text-xs text-silver-400">
                          {skill.note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
