"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BadgeCheck,
  Calendar,
  Download,
  ExternalLink,
  Eye,
  FileBadge2,
  FileText,
  Search,
  X,
} from "lucide-react";
import type { CertificationItem } from "@/types/portfolio";

interface CertificationsSectionProps {
  certifications: CertificationItem[];
}

export function CertificationsSection({
  certifications,
}: CertificationsSectionProps) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [previewCert, setPreviewCert] = useState<CertificationItem | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>();
    certifications.forEach((c) => {
      if (c.category) set.add(c.category);
    });
    return ["ALL", ...Array.from(set)];
  }, [certifications]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return certifications.filter((c) => {
      const catMatch =
        selectedCategory === "ALL" || c.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.issuer.toLowerCase().includes(q) ||
        c.skillsAcquired.some((s) => s.toLowerCase().includes(q)) ||
        c.credentialId.toLowerCase().includes(q)
      );
    });
  }, [certifications, query, selectedCategory]);

  return (
    <section
      id="certifications"
      className="relative scroll-mt-20 border-b border-silver-400/15 py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-xs tracking-[0.24em] text-electric-cyan uppercase">
              05 // Digital Credentials Gallery
            </p>
            <h2 className="metallic-text mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Certifications & Verified Credentials
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-silver-400">
              Published certifications managed through the Owner CMS. View
              uploaded documents, download credential scans, or verify external
              credential links.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-silver-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search credentials..."
                aria-label="Search published certifications"
                className="w-56 rounded-xl border border-silver-400/20 bg-navy-950/80 py-2 pr-3 pl-9 text-xs text-white placeholder:text-silver-500 focus:border-electric-cyan focus:outline-none"
              />
            </div>

            <span className="rounded-xl border border-electric-blue/35 bg-electric-blue/12 px-3 py-2 font-mono text-xs text-electric-cyan">
              {certifications.length} Published
            </span>
          </div>
        </div>

        {categories.length > 2 && (
          <div className="mb-8 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-xl px-3.5 py-1.5 font-mono text-xs transition ${
                  selectedCategory === cat
                    ? "border border-electric-cyan/60 bg-electric-blue/25 text-white"
                    : "border border-silver-400/20 bg-navy-950/65 text-silver-400 hover:text-white"
                }`}
              >
                {cat === "ALL" ? "All Categories" : cat}
              </button>
            ))}
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center">
            <FileBadge2 className="mx-auto h-10 w-10 text-electric-cyan/70" />
            <p className="mt-3 font-display text-lg font-semibold text-white">
              No matching certifications
            </p>
            <p className="mt-1 text-sm text-silver-400">
              Try adjusting your filter or publish new credentials from the Owner
              CMS.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((cert, idx) => {
              const hasFile = Boolean(cert.fileUrl);
              const isPdf = cert.fileMimeType === "application/pdf";

              return (
                <motion.article
                  key={cert.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, delay: Math.min(idx * 0.05, 0.25) }}
                  className="glass-panel glass-panel-hover flex flex-col justify-between overflow-hidden rounded-2xl"
                >
                  {/* Visual Certificate Preview Frame */}
                  <div className="relative h-44 border-b border-silver-400/15 bg-navy-950/90">
                    {hasFile ? (
                      isPdf ? (
                        <div className="flex h-full flex-col items-center justify-center gap-2 p-4 text-center">
                          <FileText className="h-10 w-10 text-electric-cyan" />
                          <p className="max-w-full truncate font-mono text-xs text-white">
                            {cert.fileName || "Certificate.pdf"}
                          </p>
                          <button
                            type="button"
                            onClick={() => setPreviewCert(cert)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-electric-cyan/45 bg-electric-blue/20 px-3 py-1 font-mono text-[11px] text-electric-cyan hover:bg-electric-blue/35"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Preview PDF
                          </button>
                        </div>
                      ) : (
                        <div className="group relative h-full w-full overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={cert.fileUrl}
                            alt={`Certificate for ${cert.title}`}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 flex items-center justify-center bg-navy-950/55 opacity-0 transition group-hover:opacity-100">
                            <button
                              type="button"
                              onClick={() => setPreviewCert(cert)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-white/30 bg-navy-900/90 px-3 py-1.5 font-mono text-xs text-white"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Inspect Credential
                            </button>
                          </div>
                        </div>
                      )
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center bg-telemetry-grid p-5 text-center">
                        <BadgeCheck className="h-9 w-9 text-electric-cyan" />
                        <p className="mt-2 font-mono text-[11px] tracking-wider text-silver-300 uppercase">
                          Digital Credential Record
                        </p>
                        <p className="mt-1 text-xs text-silver-500">
                          {cert.issuer}
                        </p>
                      </div>
                    )}

                    <span className="absolute top-3 left-3 rounded-full border border-silver-400/25 bg-navy-950/85 px-2.5 py-0.5 font-mono text-[10px] text-electric-cyan backdrop-blur-md">
                      {cert.category}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h3 className="font-display text-lg font-bold text-white">
                        {cert.title}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-electric-cyan">
                        {cert.issuer}
                      </p>

                      {cert.issueDate && (
                        <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-[11px] text-silver-400">
                          <Calendar className="h-3.5 w-3.5 text-electric-cyan" />
                          Issued: {cert.issueDate}
                          {cert.expirationDate ? ` • Exp: ${cert.expirationDate}` : ""}
                        </p>
                      )}

                      {cert.credentialId && (
                        <p className="mt-1 font-mono text-[11px] text-silver-400">
                          ID: <span className="text-silver-200">{cert.credentialId}</span>
                        </p>
                      )}

                      {cert.description && (
                        <p className="mt-3 text-xs leading-relaxed text-silver-300">
                          {cert.description}
                        </p>
                      )}

                      {cert.skillsAcquired.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {cert.skillsAcquired.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-md border border-silver-400/20 bg-navy-950/75 px-2 py-0.5 font-mono text-[10px] text-silver-300"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-silver-400/15 pt-4">
                      {hasFile && (
                        <>
                          <button
                            type="button"
                            onClick={() => setPreviewCert(cert)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-electric-blue/40 bg-electric-blue/15 px-3 py-1.5 font-mono text-[11px] text-electric-cyan transition hover:bg-electric-blue/30 hover:text-white"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </button>
                          <a
                            href={`${cert.fileUrl}?download=1`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-silver-400/25 bg-navy-900 px-3 py-1.5 font-mono text-[11px] text-silver-200 transition hover:border-electric-cyan hover:text-white"
                          >
                            <Download className="h-3.5 w-3.5" />
                            Download
                          </a>
                        </>
                      )}

                      {cert.verificationUrl && (
                        <a
                          href={cert.verificationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ml-auto inline-flex items-center gap-1 rounded-lg border border-emerald-400/35 bg-emerald-500/12 px-3 py-1.5 font-mono text-[11px] text-emerald-300 transition hover:bg-emerald-500/25"
                        >
                          Verify
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      {/* Credential Lightbox */}
      <AnimatePresence>
        {previewCert && previewCert.fileUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewCert(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/90 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={`Certificate preview for ${previewCert.title}`}
              className="glass-panel relative w-full max-w-4xl overflow-hidden rounded-2xl p-5"
            >
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-white">
                    {previewCert.title}
                  </h3>
                  <p className="font-mono text-xs text-silver-400">
                    {previewCert.issuer} • {previewCert.fileName}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={`${previewCert.fileUrl}?download=1`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-electric-blue px-3 py-1.5 font-mono text-xs text-white"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </a>
                  <button
                    type="button"
                    onClick={() => setPreviewCert(null)}
                    aria-label="Close credential preview"
                    className="rounded-lg border border-silver-400/20 bg-navy-900 p-2 text-silver-300 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {previewCert.fileMimeType === "application/pdf" ? (
                <iframe
                  src={previewCert.fileUrl}
                  title={previewCert.title}
                  className="h-[72dvh] w-full rounded-xl border border-silver-400/20 bg-white"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewCert.fileUrl}
                  alt={previewCert.title}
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
