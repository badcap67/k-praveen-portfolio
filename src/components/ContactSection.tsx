"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileText,
  FolderGit2,
  Globe,
  GraduationCap,
  Linkedin,
  Mail,
  Shield,
} from "lucide-react";
import type { PortfolioData } from "@/types/portfolio";

interface ContactSectionProps {
  contact: PortfolioData["contact"];
  ownerName: string;
  institution: string;
}

export function ContactSection({
  contact,
  ownerName,
  institution,
}: ContactSectionProps) {
  const [copiedKey, setCopiedKey] = useState<string>("");

  async function handleCopy(key: string, value: string) {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(""), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  }

  return (
    <section id="contact" className="relative scroll-mt-20 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs tracking-[0.24em] text-electric-cyan uppercase">
              08 // Connect & Collaborate
            </p>
            <h2 className="metallic-text mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Contact, Profiles & Resume
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-silver-400">
              Verified academic and professional communication channels for{" "}
              <span className="text-white">{ownerName}</span> ({institution}).
            </p>
          </div>

          {/* Animated Hover Social Icon Dock */}
          <div className="flex flex-wrap items-center gap-2.5">
            {contact.academicEmail && (
              <motion.a
                whileHover={{ y: -3, scale: 1.08 }}
                whileTap={{ scale: 0.96 }}
                href={`mailto:${contact.academicEmail}`}
                aria-label="Academic Email"
                title={`Academic Email: ${contact.academicEmail}`}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-electric-blue/40 bg-navy-950/85 text-electric-cyan shadow-lg transition hover:border-electric-cyan hover:bg-electric-blue/25 hover:text-white"
              >
                <GraduationCap className="h-5 w-5" />
              </motion.a>
            )}
            {contact.professionalEmail && (
              <motion.a
                whileHover={{ y: -3, scale: 1.08 }}
                whileTap={{ scale: 0.96 }}
                href={`mailto:${contact.professionalEmail}`}
                aria-label="Professional Email"
                title={`Professional Email: ${contact.professionalEmail}`}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-hero-red/45 bg-navy-950/85 text-red-300 shadow-lg transition hover:border-hero-red-bright hover:bg-hero-red/25 hover:text-white"
              >
                <Mail className="h-5 w-5" />
              </motion.a>
            )}
            {contact.linkedin && (
              <motion.a
                whileHover={{ y: -3, scale: 1.08 }}
                whileTap={{ scale: 0.96 }}
                href={contact.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn Profile"
                title="LinkedIn Profile"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-electric-blue/40 bg-navy-950/85 text-electric-cyan shadow-lg transition hover:border-electric-cyan hover:bg-electric-blue/25 hover:text-white"
              >
                <Linkedin className="h-5 w-5" />
              </motion.a>
            )}
            {contact.github && (
              <motion.a
                whileHover={{ y: -3, scale: 1.08 }}
                whileTap={{ scale: 0.96 }}
                href={contact.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub Profile"
                title="GitHub Profile"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-silver-400/35 bg-navy-950/85 text-silver-200 shadow-lg transition hover:border-white hover:bg-navy-800 hover:text-white"
              >
                <FolderGit2 className="h-5 w-5" />
              </motion.a>
            )}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {/* Academic Email */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            className="glass-panel glass-panel-hover flex flex-col justify-between rounded-2xl p-6"
          >
            <div>
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-electric-blue/40 bg-electric-blue/15 text-electric-cyan">
                <GraduationCap className="h-5 w-5" />
              </div>
              <p className="font-mono text-[10px] tracking-widest text-electric-cyan uppercase">
                Academic Communication
              </p>
              <h3 className="mt-1 font-display text-base font-semibold text-white">
                KPRIET Institutional Email
              </h3>
              <p className="mt-1.5 break-all font-mono text-xs text-silver-300">
                {contact.academicEmail || "Not configured"}
              </p>
            </div>

            {contact.academicEmail && (
              <div className="mt-5 flex flex-wrap gap-2">
                <a
                  href={`mailto:${contact.academicEmail}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-electric-blue px-3.5 py-2 font-mono text-[11px] text-white transition hover:bg-electric-cyan hover:text-navy-950"
                >
                  <Mail className="h-3.5 w-3.5" />
                  Email Campus
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopy("academic", contact.academicEmail)}
                  className="inline-flex items-center gap-1 rounded-lg border border-silver-400/25 px-3 py-2 font-mono text-[11px] text-silver-300 hover:text-white"
                >
                  {copiedKey === "academic" ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            )}
          </motion.div>

          {/* Professional Email */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ delay: 0.05 }}
            className="glass-panel glass-panel-hover flex flex-col justify-between rounded-2xl p-6"
          >
            <div>
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-hero-red/45 bg-hero-red/15 text-red-300">
                <Mail className="h-5 w-5" />
              </div>
              <p className="font-mono text-[10px] tracking-widest text-red-300 uppercase">
                Direct & Collaboration
              </p>
              <h3 className="mt-1 font-display text-base font-semibold text-white">
                Professional Email
              </h3>
              <p className="mt-1.5 break-all font-mono text-xs text-silver-300">
                {contact.professionalEmail || "Not configured"}
              </p>
            </div>

            {contact.professionalEmail && (
              <div className="mt-5 flex flex-wrap gap-2">
                <a
                  href={`mailto:${contact.professionalEmail}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-hero-red px-3.5 py-2 font-mono text-[11px] text-white transition hover:bg-hero-red-bright"
                >
                  <Mail className="h-3.5 w-3.5" />
                  Send Message
                </a>
                <button
                  type="button"
                  onClick={() =>
                    void handleCopy("professional", contact.professionalEmail)
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-silver-400/25 px-3 py-2 font-mono text-[11px] text-silver-300 hover:text-white"
                >
                  {copiedKey === "professional" ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            )}
          </motion.div>

          {/* LinkedIn & GitHub */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ delay: 0.1 }}
            className="glass-panel glass-panel-hover flex flex-col justify-between rounded-2xl p-6"
          >
            <div className="space-y-4">
              <div>
                <p className="font-mono text-[10px] tracking-widest text-electric-cyan uppercase">
                  Social & Code Profiles
                </p>
                <h3 className="mt-1 font-display text-base font-semibold text-white">
                  LinkedIn & GitHub
                </h3>
              </div>

              {contact.linkedin && (
                <a
                  href={contact.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between rounded-xl border border-electric-blue/35 bg-navy-950/75 px-4 py-3 text-xs text-silver-200 transition hover:border-electric-cyan hover:bg-electric-blue/15 hover:text-white"
                >
                  <span className="flex items-center gap-2.5">
                    <Linkedin className="h-4 w-4 text-electric-cyan transition-transform group-hover:scale-110" />
                    <span>LinkedIn Profile</span>
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-silver-400 group-hover:text-white" />
                </a>
              )}

              {contact.github && (
                <a
                  href={contact.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between rounded-xl border border-silver-400/25 bg-navy-950/75 px-4 py-3 text-xs text-silver-200 transition hover:border-white/60 hover:bg-navy-800 hover:text-white"
                >
                  <span className="flex items-center gap-2.5">
                    <FolderGit2 className="h-4 w-4 text-silver-300 transition-transform group-hover:scale-110" />
                    <span>GitHub (@badcap67)</span>
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-silver-400 group-hover:text-white" />
                </a>
              )}

              {contact.otherProfiles.map((prof) => (
                <a
                  key={prof.id}
                  href={prof.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between rounded-xl border border-silver-400/20 bg-navy-950/75 px-4 py-2.5 text-xs text-silver-200 transition hover:border-electric-cyan hover:text-white"
                >
                  <span className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-electric-cyan" />
                    {prof.label}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Downloadable Resume Banner */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          className="glass-panel mt-6 flex flex-col justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-hero-red/40 bg-hero-red/15 text-red-300">
              <FileText className="h-6 w-6" />
            </div>
            <div>
              <p className="font-mono text-[11px] tracking-wider text-electric-cyan uppercase">
                Curriculum Vitae / Resume PDF
              </p>
              <h3 className="font-display text-lg font-bold text-white">
                {contact.resumeUrl
                  ? contact.resumeFilename || "K PRAVEEN — Engineering Resume.pdf"
                  : "Resume Document Slot (Pending Owner Upload)"}
              </h3>
              <p className="mt-1 text-xs text-silver-400">
                {contact.resumeUrl
                  ? "Synced directly from persistent portfolio storage."
                  : "A downloadable PDF resume will appear here as soon as it is uploaded via the Owner CMS."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {contact.resumeUrl ? (
              <>
                <a
                  href={contact.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-electric-cyan/45 bg-electric-blue/15 px-4 py-2.5 font-mono text-xs text-electric-cyan transition hover:bg-electric-blue/30 hover:text-white"
                >
                  <Eye className="h-4 w-4" />
                  Preview Resume
                </a>
                <a
                  href={`${contact.resumeUrl}?download=1`}
                  className="btn-futuristic inline-flex items-center gap-2 rounded-xl border border-hero-red/60 bg-gradient-to-r from-hero-red to-electric-blue px-5 py-2.5 font-display text-xs font-semibold text-white shadow-lg transition hover:scale-[1.02]"
                >
                  <Download className="h-4 w-4" />
                  Download Resume
                </a>
              </>
            ) : (
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 rounded-xl border border-silver-400/25 bg-navy-950/80 px-4 py-2.5 font-mono text-xs text-silver-300 transition hover:border-electric-cyan hover:text-white"
              >
                <Shield className="h-3.5 w-3.5 text-electric-cyan" />
                Upload Resume in /admin
              </Link>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
