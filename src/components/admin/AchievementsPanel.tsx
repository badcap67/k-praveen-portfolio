"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Award, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import type {
  AchievementItem,
  PortfolioData,
  PublishVisibility,
} from "@/types/portfolio";

interface AchievementsPanelProps {
  achievements: AchievementItem[];
  onPortfolioChange: (next: PortfolioData, message: string) => void;
}

interface AchForm {
  id: string;
  title: string;
  organization: string;
  eventName: string;
  category: string;
  summary: string;
  positionPrize: string;
  date: string;
  visibility: PublishVisibility;
}

const EMPTY_ACH: AchForm = {
  id: "",
  title: "",
  organization: "",
  eventName: "",
  category: "Hackathon / Competition",
  summary: "",
  positionPrize: "",
  date: "",
  visibility: "PUBLISHED",
};

export function AchievementsPanel({
  achievements,
  onPortfolioChange,
}: AchievementsPanelProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<AchForm>(EMPTY_ACH);
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [errMsg, setErrMsg] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AchievementItem | null>(null);

  function openAdd() {
    setForm(EMPTY_ACH);
    setFile(null);
    setErrMsg("");
    setModalOpen(true);
  }

  function openEdit(a: AchievementItem) {
    setForm({
      id: a.id,
      title: a.title,
      organization: a.organization,
      eventName: a.eventName,
      category: a.category,
      summary: a.summary,
      positionPrize: a.positionPrize,
      date: a.date,
      visibility: a.visibility,
    });
    setFile(null);
    setErrMsg("");
    setModalOpen(true);
  }

  async function saveAchievement(vis: PublishVisibility) {
    if (!form.title.trim() || !form.summary.trim()) {
      setErrMsg("Achievement title and description are required.");
      return;
    }
    setSaving(true);
    setErrMsg("");
    try {
      const fd = new FormData();
      if (form.id) fd.append("id", form.id);
      fd.append("title", form.title.trim());
      fd.append("organization", form.organization.trim());
      fd.append("eventName", form.eventName.trim());
      fd.append("category", form.category.trim());
      fd.append("summary", form.summary.trim());
      fd.append("positionPrize", form.positionPrize.trim());
      fd.append("date", form.date.trim());
      fd.append("visibility", vis);
      if (file) fd.append("file", file);

      const res = await fetch("/api/admin/achievements", {
        method: form.id ? "PATCH" : "POST",
        body: fd,
      });
      const data = (await res.json()) as {
        portfolio?: PortfolioData;
        error?: string;
      };
      if (!res.ok || !data.portfolio) {
        throw new Error(data.error || "Failed to save achievement.");
      }

      setModalOpen(false);
      onPortfolioChange(
        data.portfolio,
        `Saved achievement "${form.title}" (${vis}).`
      );
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : "Failed to save.");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const res = await fetch(
      `/api/admin/achievements?id=${encodeURIComponent(deleteTarget.id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      const data = (await res.json()) as { portfolio: PortfolioData };
      const title = deleteTarget.title;
      setDeleteTarget(null);
      onPortfolioChange(data.portfolio, `Deleted achievement "${title}".`);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            Achievements Management
          </h2>
          <p className="mt-1 text-sm text-silver-400">
            Manage hackathon awards, symposium presentations, workshops, and
            proof uploads.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="btn-futuristic inline-flex items-center gap-2 rounded-xl border border-electric-cyan/60 bg-gradient-to-r from-electric-blue to-hero-red px-5 py-3 font-display text-xs font-bold tracking-wider text-white uppercase shadow-lg"
        >
          <Plus className="h-4 w-4" />
          <span>ADD ACHIEVEMENT</span>
        </button>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {achievements.map((item) => (
          <article
            key={item.id}
            className="glass-panel flex flex-col justify-between rounded-2xl p-5"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] text-red-300 uppercase">
                    <Award className="h-3 w-3" />
                    {item.positionPrize || item.category}
                  </span>
                  <h3 className="mt-1 font-display text-lg font-bold text-white">
                    {item.title}
                  </h3>
                  {(item.eventName || item.organization) && (
                    <p className="text-xs text-electric-cyan">
                      {[item.eventName, item.organization].filter(Boolean).join(" • ")}
                    </p>
                  )}
                </div>

                <span
                  className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase ${
                    item.visibility === "PUBLISHED"
                      ? "border-emerald-400/45 bg-emerald-500/15 text-emerald-300"
                      : "border-amber-400/45 bg-amber-500/15 text-amber-200"
                  }`}
                >
                  {item.visibility}
                </span>
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-silver-300">
                {item.summary}
              </p>

              {item.certificateUrl && (
                <p className="mt-2 font-mono text-[11px] text-emerald-300">
                  Proof attached: {item.certificateFilename}
                </p>
              )}
            </div>

            <div className="mt-4 flex items-center gap-2 border-t border-silver-400/15 pt-4">
              <button
                type="button"
                onClick={() => openEdit(item)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-silver-400/25 bg-navy-900 px-3 py-1.5 font-mono text-xs text-silver-200 hover:border-electric-cyan hover:text-white"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(item)}
                className="inline-flex items-center gap-1 rounded-lg border border-hero-red/40 bg-hero-red/12 px-3 py-1.5 font-mono text-xs text-red-200 hover:bg-hero-red/30"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>

      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/85 p-4 backdrop-blur-md"
          >
            <div
              role="dialog"
              aria-modal="true"
              className="glass-panel max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl p-6"
            >
              <div className="mb-4 flex items-center justify-between border-b border-silver-400/15 pb-3">
                <h3 className="font-display text-lg font-bold text-white">
                  {form.id ? "Edit Achievement" : "Add New Achievement"}
                </h3>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-silver-400/20 p-1.5 text-silver-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {errMsg && (
                <p role="alert" className="mb-3 rounded-xl bg-hero-red/20 p-3 text-xs text-red-200">
                  {errMsg}
                </p>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                    Achievement Title *
                  </label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                    className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                    Organization
                  </label>
                  <input
                    type="text"
                    value={form.organization}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, organization: e.target.value }))
                    }
                    className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                    Event Name
                  </label>
                  <input
                    type="text"
                    value={form.eventName}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, eventName: e.target.value }))
                    }
                    className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                    Position / Prize
                  </label>
                  <input
                    type="text"
                    value={form.positionPrize}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, positionPrize: e.target.value }))
                    }
                    placeholder="e.g., First Prize / Finalist"
                    className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                    Date
                  </label>
                  <input
                    type="text"
                    value={form.date}
                    onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                    className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                    Description *
                  </label>
                  <textarea
                    rows={3}
                    value={form.summary}
                    onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
                    className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                    Certificate or Proof Upload
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-silver-400/35 bg-navy-950 px-3.5 py-2.5 text-xs text-silver-300">
                    <Upload className="h-4 w-4 text-electric-cyan" />
                    <span>{file ? file.name : "Upload PNG, JPG, WEBP, or PDF"}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,application/pdf"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              <div className="mt-5 flex justify-end gap-2 border-t border-silver-400/15 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-silver-400/25 px-4 py-2 text-xs text-silver-300"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void saveAchievement("DRAFT")}
                  className="rounded-xl border border-amber-400/45 bg-amber-500/15 px-4 py-2 text-xs font-semibold text-amber-200"
                >
                  Save Draft
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void saveAchievement("PUBLISHED")}
                  className="rounded-xl bg-electric-blue px-5 py-2 text-xs font-semibold text-white"
                >
                  {saving ? "Saving..." : "Publish Achievement"}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/85 p-4">
          <div className="glass-panel w-full max-w-md rounded-2xl border-hero-red/50 p-6">
            <h3 className="font-display text-lg font-bold text-white">
              Delete Achievement
            </h3>
            <p className="mt-2 text-sm text-silver-300">
              Delete <strong>{deleteTarget.title}</strong>?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-silver-400/25 px-4 py-2 text-xs text-silver-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void confirmDelete()}
                className="rounded-xl bg-hero-red px-4 py-2 text-xs font-semibold text-white"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
