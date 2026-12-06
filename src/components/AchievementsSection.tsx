"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Award, Download, Eye, FileBadge2, FileText, X } from "lucide-react";
import type { AchievementItem } from "@/types/portfolio";

interface AchievementsSectionProps {
  achievements: AchievementItem[];
}

export function AchievementsSection({
  achievements,
}: AchievementsSectionProps) {
  const [previewItem, setPreviewItem] = useState<AchievementItem | null>(null);

  return (
    <section
      id="achievements"
      className="relative scroll-mt-20 border-b border-silver-400/15 py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs tracking-[0.24em] text-electric-cyan uppercase">
              06 // Verified Awards & Milestones
            </p>
            <h2 className="metallic-text mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Achievements & Technical Recognitions
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-silver-400">
              Verified hackathon awards, symposium presentations, and technical
              participation records published from the Owner CMS.
            </p>
          </div>
        </div>

        <div className="relative grid gap-6 md:grid-cols-2">
          {achievements.map((item, idx) => {
            const hasUpload = Boolean(item.certificateUrl);
            const isPdf = item.certificateMimeType === "application/pdf";

            return (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: Math.min(idx * 0.06, 0.25) }}
                className="glass-panel glass-panel-hover flex flex-col justify-between overflow-hidden rounded-2xl"
              >
                <div className="relative h-44 border-b border-silver-400/15 bg-navy-950/90">
                  {hasUpload ? (
                    isPdf ? (
                      <div className="flex h-full flex-col items-center justify-center gap-2 p-4 text-center">
                        <FileText className="h-10 w-10 text-electric-cyan" />
                        <p className="max-w-full truncate font-mono text-xs text-white">
                          {item.certificateFilename || "Proof.pdf"}
                        </p>
                        <button
                          type="button"
                          onClick={() => setPreviewItem(item)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-electric-cyan/45 bg-electric-blue/20 px-3 py-1 font-mono text-[11px] text-electric-cyan hover:bg-electric-blue/35"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View Proof PDF
                        </button>
                      </div>
                    ) : (
                      <div className="group relative h-full w-full overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.certificateUrl}
                          alt={`Proof for ${item.title}`}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-navy-950/55 opacity-0 transition group-hover:opacity-100">
                          <button
                            type="button"
                            onClick={() => setPreviewItem(item)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-white/30 bg-navy-900/90 px-3 py-1.5 font-mono text-xs text-white"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Inspect Proof
                          </button>
                        </div>
                      </div>
                    )
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center bg-telemetry-grid p-5 text-center">
                      <FileBadge2 className="h-9 w-9 text-electric-cyan/80" />
                      <p className="mt-2 font-mono text-[11px] tracking-wider text-silver-300 uppercase">
                        {item.eventName || item.category}
                      </p>
                      <p className="mt-1 text-xs text-silver-500">
                        Proof document upload managed via /admin
                      </p>
                    </div>
                  )}

                  <span className="absolute top-3 left-3 rounded-full border border-silver-400/25 bg-navy-950/85 px-2.5 py-0.5 font-mono text-[10px] text-electric-cyan backdrop-blur-md">
                    {String(idx + 1).padStart(2, "0")} // {item.category}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-hero-red/40 bg-hero-red/12 px-2.5 py-0.5 font-mono text-[10px] text-red-200">
                      <Award className="h-3 w-3 text-red-300" />
                      <span>{item.verifiedHighlight}</span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-silver-300">
                      {item.summary}
                    </p>

                    {(item.organization || item.date || item.eventName) && (
                      <dl className="mt-3 space-y-1 rounded-xl border border-silver-400/12 bg-navy-950/60 p-3 font-mono text-[11px]">
                        {item.eventName && (
                          <div className="flex justify-between gap-2">
                            <dt className="text-silver-500">Event:</dt>
                            <dd className="text-silver-200">{item.eventName}</dd>
                          </div>
                        )}
                        {item.organization && (
                          <div className="flex justify-between gap-2">
                            <dt className="text-silver-500">Organization:</dt>
                            <dd className="text-silver-200">{item.organization}</dd>
                          </div>
                        )}
                        {item.date && (
                          <div className="flex justify-between gap-2">
                            <dt className="text-silver-500">Date:</dt>
                            <dd className="text-silver-200">{item.date}</dd>
                          </div>
                        )}
                      </dl>
                    )}
                  </div>

                  {hasUpload && (
                    <div className="mt-4 flex items-center gap-2 border-t border-silver-400/15 pt-4">
                      <button
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-electric-blue/40 bg-electric-blue/15 px-3 py-1.5 font-mono text-[11px] text-electric-cyan hover:bg-electric-blue/30 hover:text-white"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </button>
                      <a
                        href={`${item.certificateUrl}?download=1`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-silver-400/25 bg-navy-900 px-3 py-1.5 font-mono text-[11px] text-silver-200 hover:border-electric-cyan hover:text-white"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download
                      </a>
                    </div>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Proof Lightbox */}
      <AnimatePresence>
        {previewItem && previewItem.certificateUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/90 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={`Certificate preview for ${previewItem.title}`}
              className="glass-panel relative w-full max-w-4xl overflow-hidden rounded-2xl p-5"
            >
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-white">
                    {previewItem.title}
                  </h3>
                  <p className="font-mono text-xs text-silver-400">
                    {previewItem.certificateFilename}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  aria-label="Close proof preview"
                  className="rounded-lg border border-silver-400/20 bg-navy-900 p-2 text-silver-300 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {previewItem.certificateMimeType === "application/pdf" ? (
                <iframe
                  src={previewItem.certificateUrl}
                  title={previewItem.title}
                  className="h-[72dvh] w-full rounded-xl border border-silver-400/20 bg-white"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewItem.certificateUrl}
                  alt={previewItem.title}
                  className="max-h-[75dvh] w-full rounded-xl border border-silver-400/20 bg-navy-950 object-contain"
                />
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
