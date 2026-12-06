"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BadgeCheck,
  Calendar,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type {
  CertificationItem,
  PortfolioData,
  PublishVisibility,
} from "@/types/portfolio";

interface CertificationsPanelProps {
  certifications: CertificationItem[];
  onPortfolioChange: (next: PortfolioData, message: string) => void;
}

interface CertFormState {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  expirationDate: string;
  credentialId: string;
  verificationUrl: string;
  skillsAcquired: string;
  description: string;
  category: string;
  visibility: PublishVisibility;
  existingFileUrl: string;
  existingFileName: string;
}

const EMPTY_FORM: CertFormState = {
  id: "",
  title: "",
  issuer: "",
  issueDate: "",
  expirationDate: "",
  credentialId: "",
  verificationUrl: "",
  skillsAcquired: "",
  description: "",
  category: "Technical Certification",
  visibility: "PUBLISHED",
  existingFileUrl: "",
  existingFileName: "",
};

export function CertificationsPanel({
  certifications,
  onPortfolioChange,
}: CertificationsPanelProps) {
  const [search, setSearch] = useState("");
  const [orgFilter, setOrgFilter] = useState("ALL");
  const [catFilter, setCatFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState<"date-desc" | "date-asc" | "title">(
    "date-desc"
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [form, setForm] = useState<CertFormState>(EMPTY_FORM);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const [deleteTarget, setDeleteTarget] = useState<CertificationItem | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const issuers = useMemo(() => {
    const s = new Set<string>();
    certifications.forEach((c) => {
      if (c.issuer) s.add(c.issuer);
    });
    return ["ALL", ...Array.from(s)];
  }, [certifications]);

  const categories = useMemo(() => {
    const s = new Set<string>();
    certifications.forEach((c) => {
      if (c.category) s.add(c.category);
    });
    return ["ALL", ...Array.from(s)];
  }, [certifications]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = certifications.filter((c) => {
      if (orgFilter !== "ALL" && c.issuer !== orgFilter) return false;
      if (catFilter !== "ALL" && c.category !== catFilter) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.issuer.toLowerCase().includes(q) ||
        c.credentialId.toLowerCase().includes(q) ||
        c.skillsAcquired.some((sk) => sk.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "title") return a.title.localeCompare(b.title);
      const da = a.issueDate || a.createdAt;
      const db = b.issueDate || b.createdAt;
      return sortBy === "date-asc" ? da.localeCompare(db) : db.localeCompare(da);
    });
  }, [certifications, search, orgFilter, catFilter, sortBy]);

  function openAddModal() {
    setForm(EMPTY_FORM);
    setSelectedFile(null);
    setPreviewMode(false);
    setFormError("");
    setModalOpen(true);
  }

  function openEditModal(cert: CertificationItem) {
    setForm({
      id: cert.id,
      title: cert.title,
      issuer: cert.issuer,
      issueDate: cert.issueDate,
      expirationDate: cert.expirationDate,
      credentialId: cert.credentialId,
      verificationUrl: cert.verificationUrl,
      skillsAcquired: cert.skillsAcquired.join(", "),
      description: cert.description,
      category: cert.category,
      visibility: cert.visibility,
      existingFileUrl: cert.fileUrl,
      existingFileName: cert.fileName,
    });
    setSelectedFile(null);
    setPreviewMode(false);
    setFormError("");
    setModalOpen(true);
  }

  async function submitCertification(targetVisibility: PublishVisibility) {
    if (!form.title.trim() || !form.issuer.trim()) {
      setFormError(
        "Certification Name and Issuing Organization are required."
      );
      return;
    }

    setSubmitting(true);
    setFormError("");

    try {
      const fd = new FormData();
      if (form.id) fd.append("id", form.id);
      fd.append("title", form.title.trim());
      fd.append("issuer", form.issuer.trim());
      fd.append("issueDate", form.issueDate.trim());
      fd.append("expirationDate", form.expirationDate.trim());
      fd.append("credentialId", form.credentialId.trim());
      fd.append("verificationUrl", form.verificationUrl.trim());
      fd.append("skillsAcquired", form.skillsAcquired.trim());
      fd.append("description", form.description.trim());
      fd.append("category", form.category.trim() || "Technical Certification");
      fd.append("visibility", targetVisibility);
      if (selectedFile) {
        fd.append("file", selectedFile);
      }

      const res = await fetch("/api/admin/certifications", {
        method: form.id ? "PATCH" : "POST",
        body: fd,
      });

      const payload = (await res.json()) as {
        portfolio?: PortfolioData;
        error?: string;
      };
      if (!res.ok || !payload.portfolio) {
        throw new Error(payload.error || "Failed to save certification.");
      }

      setModalOpen(false);
      onPortfolioChange(
        payload.portfolio,
        targetVisibility === "PUBLISHED"
          ? `Published certification "${form.title}" to live portfolio.`
          : `Saved certification "${form.title}" as draft.`
      );
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to save certification."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleStatus(cert: CertificationItem) {
    const nextVis: PublishVisibility =
      cert.visibility === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    const res = await fetch("/api/admin/certifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: cert.id,
        title: cert.title,
        issuer: cert.issuer,
        issueDate: cert.issueDate,
        expirationDate: cert.expirationDate,
        credentialId: cert.credentialId,
        verificationUrl: cert.verificationUrl,
        skillsAcquired: cert.skillsAcquired,
        description: cert.description,
        category: cert.category,
        visibility: nextVis,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { portfolio: PortfolioData };
      onPortfolioChange(
        data.portfolio,
        `"${cert.title}" switched to ${nextVis}.`
      );
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/certifications?id=${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        const data = (await res.json()) as { portfolio: PortfolioData };
        const deletedName = deleteTarget.title;
        setDeleteTarget(null);
        onPortfolioChange(
          data.portfolio,
          `Deleted certification "${deletedName}".`
        );
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            Certifications Management
          </h2>
          <p className="mt-1 text-sm text-silver-400">
            Publish verified credentials, upload certificate PDFs/images, and
            control live gallery visibility.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="btn-futuristic inline-flex items-center gap-2 rounded-xl border border-electric-cyan/60 bg-gradient-to-r from-electric-blue to-hero-red px-5 py-3 font-display text-xs font-bold tracking-wider text-white uppercase shadow-lg transition hover:scale-[1.02]"
        >
          <Plus className="h-4 w-4" />
          <span>+ ADD CERTIFICATION</span>
        </button>
      </div>

      {/* Search, Filters & Sort */}
      <div className="glass-panel grid gap-3 rounded-2xl p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-silver-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, skill, ID..."
            className="w-full rounded-xl border border-silver-400/20 bg-navy-950 py-2.5 pr-3 pl-9 text-xs text-white focus:border-electric-cyan focus:outline-none"
          />
        </div>

        <select
          value={orgFilter}
          onChange={(e) => setOrgFilter(e.target.value)}
          aria-label="Filter by issuing organization"
          className="rounded-xl border border-silver-400/20 bg-navy-950 px-3 py-2.5 text-xs text-white focus:border-electric-cyan focus:outline-none"
        >
          {issuers.map((org) => (
            <option key={org} value={org}>
              {org === "ALL" ? "All Organizations" : org}
            </option>
          ))}
        </select>

        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          aria-label="Filter by category"
          className="rounded-xl border border-silver-400/20 bg-navy-950 px-3 py-2.5 text-xs text-white focus:border-electric-cyan focus:outline-none"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat === "ALL" ? "All Categories" : cat}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) =>
            setSortBy(e.target.value as "date-desc" | "date-asc" | "title")
          }
          aria-label="Sort certifications"
          className="rounded-xl border border-silver-400/20 bg-navy-950 px-3 py-2.5 text-xs text-white focus:border-electric-cyan focus:outline-none"
        >
          <option value="date-desc">Sort: Newest Date</option>
          <option value="date-asc">Sort: Oldest Date</option>
          <option value="title">Sort: Alphabetical</option>
        </select>
      </div>

      {/* Certifications List */}
      <div className="grid gap-5 md:grid-cols-2">
        {filtered.map((cert) => (
          <article
            key={cert.id}
            className="glass-panel flex flex-col justify-between rounded-2xl p-5"
          >
            <div>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] tracking-wider text-electric-cyan uppercase">
                    {cert.category}
                  </span>
                  <h3 className="mt-0.5 font-display text-lg font-bold text-white">
                    {cert.title}
                  </h3>
                  <p className="text-xs text-silver-300">{cert.issuer}</p>
                </div>

                <button
                  type="button"
                  onClick={() => void toggleStatus(cert)}
                  className={`rounded-full border px-3 py-1 font-mono text-[10px] uppercase transition ${
                    cert.visibility === "PUBLISHED"
                      ? "border-emerald-400/45 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                      : "border-amber-400/45 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25"
                  }`}
                >
                  {cert.visibility}
                </button>
              </div>

              {(cert.issueDate || cert.credentialId) && (
                <div className="mt-3 flex flex-wrap gap-3 font-mono text-[11px] text-silver-400">
                  {cert.issueDate && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-electric-cyan" />
                      {cert.issueDate}
                    </span>
                  )}
                  {cert.credentialId && <span>ID: {cert.credentialId}</span>}
                </div>
              )}

              {cert.description && (
                <p className="mt-2.5 text-xs leading-relaxed text-silver-300">
                  {cert.description}
                </p>
              )}

              {cert.skillsAcquired.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {cert.skillsAcquired.map((sk) => (
                    <span
                      key={sk}
                      className="rounded-md border border-silver-400/15 bg-navy-950 px-2 py-0.5 font-mono text-[10px] text-silver-300"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              )}

              {cert.fileUrl && (
                <div className="mt-3 flex items-center justify-between rounded-xl border border-electric-blue/30 bg-navy-950/80 px-3 py-2 text-xs">
                  <span className="flex items-center gap-2 truncate text-silver-200">
                    <FileText className="h-4 w-4 shrink-0 text-electric-cyan" />
                    <span className="truncate">{cert.fileName}</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <a
                      href={cert.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-[11px] text-electric-cyan hover:underline"
                    >
                      View
                    </a>
                    <a
                      href={`${cert.fileUrl}?download=1`}
                      className="text-silver-300 hover:text-white"
                      aria-label={`Download ${cert.fileName}`}
                    >
                      <Download className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-silver-400/15 pt-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEditModal(cert)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-silver-400/25 bg-navy-900 px-3 py-1.5 font-mono text-xs text-silver-200 hover:border-electric-cyan hover:text-white"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit / Replace File
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(cert)}
                  aria-label={`Delete ${cert.title}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-hero-red/40 bg-hero-red/12 px-3 py-1.5 font-mono text-xs text-red-200 hover:bg-hero-red/30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>

              {cert.verificationUrl && (
                <a
                  href={cert.verificationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-300 hover:underline"
                >
                  Verify URL
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </article>
        ))}
      </div>

      {/* Add / Edit Certification Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              role="dialog"
              aria-modal="true"
              aria-label="Certification Form"
              className="glass-panel relative max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-2xl p-6 sm:p-8"
            >
              <div className="mb-5 flex items-center justify-between gap-4 border-b border-silver-400/15 pb-4">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] text-electric-cyan uppercase">
                    Digital Credentials CMS
                  </p>
                  <h3 className="font-display text-xl font-bold text-white">
                    {form.id ? "Edit Certification" : "Add New Certification"}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewMode((p) => !p)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-electric-cyan/45 bg-electric-blue/15 px-3 py-1.5 font-mono text-xs text-electric-cyan"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    {previewMode ? "Back to Form" : "Preview Card"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    aria-label="Close certification modal"
                    className="rounded-lg border border-silver-400/20 p-2 text-silver-300 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {formError && (
                <p
                  role="alert"
                  className="mb-4 rounded-xl border border-hero-red/60 bg-hero-red/15 px-4 py-2.5 text-xs text-red-200"
                >
                  {formError}
                </p>
              )}

              {previewMode ? (
                <div className="mx-auto max-w-md rounded-2xl border border-electric-cyan/40 bg-navy-950 p-6">
                  <span className="rounded-full border border-silver-400/25 px-2.5 py-0.5 font-mono text-[10px] text-electric-cyan">
                    {form.category || "Technical Certification"}
                  </span>
                  <div className="mt-4 flex items-center gap-2 text-electric-cyan">
                    <BadgeCheck className="h-5 w-5" />
                    <span className="font-mono text-xs uppercase">
                      Preview Credential Card
                    </span>
                  </div>
                  <h4 className="mt-2 font-display text-xl font-bold text-white">
                    {form.title || "Certification Name"}
                  </h4>
                  <p className="text-sm text-electric-cyan">
                    {form.issuer || "Issuing Organization"}
                  </p>
                  {form.issueDate && (
                    <p className="mt-2 font-mono text-xs text-silver-400">
                      Issued: {form.issueDate}
                      {form.expirationDate ? ` • Exp: ${form.expirationDate}` : ""}
                    </p>
                  )}
                  {form.credentialId && (
                    <p className="mt-1 font-mono text-xs text-silver-400">
                      ID: {form.credentialId}
                    </p>
                  )}
                  <p className="mt-3 text-xs text-silver-300">
                    {form.description || "Certification description preview."}
                  </p>
                  {selectedFile && (
                    <p className="mt-3 font-mono text-[11px] text-emerald-300">
                      Attached File: {selectedFile.name}
                    </p>
                  )}
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                      Certification Name *
                    </label>
                    <input
                      type="text"
                      value={form.title}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, title: e.target.value }))
                      }
                      placeholder="e.g., Embedded Systems Design"
                      className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white focus:border-electric-cyan focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                      Issuing Organization *
                    </label>
                    <input
                      type="text"
                      value={form.issuer}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, issuer: e.target.value }))
                      }
                      placeholder="e.g., MathWorks / Google / Coursera"
                      className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white focus:border-electric-cyan focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                      Issue Date
                    </label>
                    <input
                      type="text"
                      value={form.issueDate}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, issueDate: e.target.value }))
                      }
                      placeholder="e.g., 2026-11 or Nov 2026"
                      className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white focus:border-electric-cyan focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                      Expiration Date (Optional)
                    </label>
                    <input
                      type="text"
                      value={form.expirationDate}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          expirationDate: e.target.value,
                        }))
                      }
                      placeholder="Leave blank if non-expiring"
                      className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white focus:border-electric-cyan focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                      Certificate ID (Optional)
                    </label>
                    <input
                      type="text"
                      value={form.credentialId}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, credentialId: e.target.value }))
                      }
                      placeholder="Optional credential code"
                      className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white focus:border-electric-cyan focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                      Credential Verification URL (Optional)
                    </label>
                    <input
                      type="url"
                      value={form.verificationUrl}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          verificationUrl: e.target.value,
                        }))
                      }
                      placeholder="https://..."
                      className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white focus:border-electric-cyan focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                      Category
                    </label>
                    <input
                      type="text"
                      value={form.category}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, category: e.target.value }))
                      }
                      className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white focus:border-electric-cyan focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                      Visibility
                    </label>
                    <select
                      value={form.visibility}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          visibility: e.target.value as PublishVisibility,
                        }))
                      }
                      className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white focus:border-electric-cyan focus:outline-none"
                    >
                      <option value="PUBLISHED">Published (Visible on Portfolio)</option>
                      <option value="DRAFT">Draft (Hidden from Portfolio)</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                      Skills Acquired (Comma separated)
                    </label>
                    <input
                      type="text"
                      value={form.skillsAcquired}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          skillsAcquired: e.target.value,
                        }))
                      }
                      placeholder="ESP32, Embedded C, IoT Telemetry"
                      className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white focus:border-electric-cyan focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      value={form.description}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, description: e.target.value }))
                      }
                      placeholder="Summarize what this certification covers..."
                      className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white focus:border-electric-cyan focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block font-mono text-[11px] text-silver-400 uppercase">
                      Certificate Image / PDF Upload
                    </label>
                    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-dashed border-electric-cyan/45 bg-navy-950/80 px-4 py-3 text-xs text-silver-300 transition hover:border-electric-cyan hover:text-white">
                      <span className="flex items-center gap-2.5">
                        <Upload className="h-4 w-4 text-electric-cyan" />
                        <span>
                          {selectedFile
                            ? `Selected: ${selectedFile.name}`
                            : form.existingFileName
                              ? `Current file: ${form.existingFileName} (click to replace)`
                              : "Choose PNG, JPG, WEBP, or PDF certificate (max 8 MB)"}
                        </span>
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,application/pdf"
                        onChange={(e) =>
                          setSelectedFile(e.target.files?.[0] || null)
                        }
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-silver-400/15 pt-5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-silver-400/25 px-4 py-2.5 text-xs text-silver-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void submitCertification("DRAFT")}
                  className="rounded-xl border border-amber-400/45 bg-amber-500/15 px-4 py-2.5 font-display text-xs font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-50"
                >
                  Save Draft
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void submitCertification("PUBLISHED")}
                  className="btn-futuristic rounded-xl bg-electric-blue px-5 py-2.5 font-display text-xs font-semibold text-white hover:bg-electric-cyan hover:text-navy-950 disabled:opacity-50"
                >
                  {submitting ? "Saving..." : "Publish Certification"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/85 p-4 backdrop-blur-sm"
          >
            <div
              role="dialog"
              aria-modal="true"
              className="glass-panel w-full max-w-md rounded-2xl border-hero-red/50 p-6"
            >
              <h3 className="font-display text-lg font-bold text-white">
                Confirm Certification Deletion
              </h3>
              <p className="mt-2 text-sm text-silver-300">
                Permanently remove <strong>{deleteTarget.title}</strong> and any
                uploaded certificate file from storage?
              </p>
              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="rounded-xl border border-silver-400/25 px-4 py-2 text-xs text-silver-300"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => void confirmDelete()}
                  className="rounded-xl bg-hero-red px-4 py-2 font-display text-xs font-semibold text-white hover:bg-hero-red-bright"
                >
                  {deleting ? "Deleting..." : "Confirm Delete"}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
