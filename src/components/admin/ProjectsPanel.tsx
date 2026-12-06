"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pencil, Plus, Star, Trash2, Upload, X } from "lucide-react";
import type {
  PortfolioData,
  ProjectItem,
  ProjectSceneType,
  PublishVisibility,
} from "@/types/portfolio";

interface ProjectsPanelProps {
  projects: ProjectItem[];
  onPortfolioChange: (next: PortfolioData, message: string) => void;
}

interface ProjectFormState {
  id: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  category: string;
  status: string;
  statusTone: ProjectItem["statusTone"];
  sceneType: ProjectSceneType;
  summary: string;
  problemStatement: string;
  solution: string;
  technologies: string;
  myContribution: string;
  implementedFeatures: string;
  plannedFeatures: string;
  githubUrl: string;
  liveDemoUrl: string;
  featured: boolean;
  visibility: PublishVisibility;
  existingScreenshots: string;
}

const EMPTY_PROJECT: ProjectFormState = {
  id: "",
  title: "",
  shortTitle: "",
  subtitle: "",
  category: "Hardware & IoT",
  status: "Active Prototype",
  statusTone: "prototype",
  sceneType: "esp32",
  summary: "",
  problemStatement: "",
  solution: "",
  technologies: "",
  myContribution: "",
  implementedFeatures: "",
  plannedFeatures: "",
  githubUrl: "",
  liveDemoUrl: "",
  featured: true,
  visibility: "PUBLISHED",
  existingScreenshots: "",
};

export function ProjectsPanel({
  projects,
  onPortfolioChange,
}: ProjectsPanelProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<ProjectFormState>(EMPTY_PROJECT);
  const [thumbFile, setThumbFile] = useState<File | null>(null);
  const [shotFiles, setShotFiles] = useState<FileList | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ProjectItem | null>(null);

  function openAdd() {
    setForm(EMPTY_PROJECT);
    setThumbFile(null);
    setShotFiles(null);
    setVideoFile(null);
    setErrorMsg("");
    setModalOpen(true);
  }

  function openEdit(proj: ProjectItem) {
    setForm({
      id: proj.id,
      title: proj.title,
      shortTitle: proj.shortTitle,
      subtitle: proj.subtitle,
      category: proj.category,
      status: proj.status,
      statusTone: proj.statusTone,
      sceneType: proj.sceneType,
      summary: proj.summary,
      problemStatement: proj.problemStatement,
      solution: proj.solution,
      technologies: proj.technologies.join(", "),
      myContribution: proj.myContribution.join("\n"),
      implementedFeatures: proj.implementedFeatures.join("\n"),
      plannedFeatures: proj.plannedFeatures.join("\n"),
      githubUrl: proj.githubUrl,
      liveDemoUrl: proj.liveDemoUrl,
      featured: proj.featured,
      visibility: proj.visibility,
      existingScreenshots: proj.screenshots.join("\n"),
    });
    setThumbFile(null);
    setShotFiles(null);
    setVideoFile(null);
    setErrorMsg("");
    setModalOpen(true);
  }

  async function saveProject(vis: PublishVisibility) {
    if (!form.title.trim() || !form.summary.trim()) {
      setErrorMsg("Project title and description are required.");
      return;
    }
    setSaving(true);
    setErrorMsg("");
    try {
      const fd = new FormData();
      if (form.id) fd.append("id", form.id);
      fd.append("title", form.title.trim());
      fd.append("shortTitle", form.shortTitle.trim());
      fd.append("subtitle", form.subtitle.trim());
      fd.append("category", form.category.trim());
      fd.append("status", form.status.trim());
      fd.append("statusTone", form.statusTone);
      fd.append("sceneType", form.sceneType);
      fd.append("summary", form.summary.trim());
      fd.append("problemStatement", form.problemStatement.trim());
      fd.append("solution", form.solution.trim());
      fd.append("technologies", form.technologies.trim());
      fd.append("myContribution", form.myContribution.trim());
      fd.append("implementedFeatures", form.implementedFeatures.trim());
      fd.append("plannedFeatures", form.plannedFeatures.trim());
      fd.append("githubUrl", form.githubUrl.trim());
      fd.append("liveDemoUrl", form.liveDemoUrl.trim());
      fd.append("featured", String(form.featured));
      fd.append("visibility", vis);
      fd.append("existingScreenshots", form.existingScreenshots);
      if (thumbFile) fd.append("thumbnailFile", thumbFile);
      if (videoFile) fd.append("demoVideoFile", videoFile);
      if (shotFiles) {
        for (const f of Array.from(shotFiles)) {
          fd.append("screenshotFiles", f);
        }
      }

      const res = await fetch("/api/admin/projects", {
        method: form.id ? "PATCH" : "POST",
        body: fd,
      });
      const data = (await res.json()) as {
        portfolio?: PortfolioData;
        error?: string;
      };
      if (!res.ok || !data.portfolio) {
        throw new Error(data.error || "Failed to save project.");
      }

      setModalOpen(false);
      onPortfolioChange(
        data.portfolio,
        vis === "PUBLISHED"
          ? `Published project "${form.title}" to portfolio.`
          : `Saved project "${form.title}" as draft.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const res = await fetch(
      `/api/admin/projects?id=${encodeURIComponent(deleteTarget.id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      const data = (await res.json()) as { portfolio: PortfolioData };
      const name = deleteTarget.title;
      setDeleteTarget(null);
      onPortfolioChange(data.portfolio, `Deleted project "${name}".`);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            Projects Management
          </h2>
          <p className="mt-1 text-sm text-silver-400">
            Create, edit, draft, or publish projects with 3D model presets,
            screenshots, demo videos, and repository links.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="btn-futuristic inline-flex items-center gap-2 rounded-xl border border-electric-cyan/60 bg-gradient-to-r from-electric-blue to-hero-red px-5 py-3 font-display text-xs font-bold tracking-wider text-white uppercase shadow-lg"
        >
          <Plus className="h-4 w-4" />
          <span>ADD PROJECT</span>
        </button>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {projects.map((proj) => (
          <article
            key={proj.id}
            className="glass-panel flex flex-col justify-between rounded-2xl p-5"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] tracking-wider text-electric-cyan uppercase">
                    Project {proj.number} // {proj.category}
                  </span>
                  <h3 className="mt-0.5 font-display text-lg font-bold text-white">
                    {proj.title}
                  </h3>
                  <p className="text-xs text-silver-400">{proj.subtitle}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  {proj.featured && (
                    <span className="rounded-full border border-amber-400/40 bg-amber-500/15 p-1 text-amber-200">
                      <Star className="h-3.5 w-3.5" />
                    </span>
                  )}
                  <span
                    className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase ${
                      proj.visibility === "PUBLISHED"
                        ? "border-emerald-400/45 bg-emerald-500/15 text-emerald-300"
                        : "border-amber-400/45 bg-amber-500/15 text-amber-200"
                    }`}
                  >
                    {proj.visibility}
                  </span>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-silver-300">
                {proj.summary}
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {proj.technologies.slice(0, 6).map((t) => (
                  <span
                    key={t}
                    className="rounded-md border border-silver-400/15 bg-navy-950 px-2 py-0.5 font-mono text-[10px] text-silver-300"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-silver-400/15 pt-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(proj)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-silver-400/25 bg-navy-900 px-3 py-1.5 font-mono text-xs text-silver-200 hover:border-electric-cyan hover:text-white"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(proj)}
                  className="inline-flex items-center gap-1 rounded-lg border border-hero-red/40 bg-hero-red/12 px-3 py-1.5 font-mono text-xs text-red-200 hover:bg-hero-red/30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
              <span className="font-mono text-[10px] text-silver-400">
                3D: {proj.sceneType}
              </span>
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
              className="glass-panel max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-2xl p-6 sm:p-8"
            >
              <div className="mb-5 flex items-center justify-between border-b border-silver-400/15 pb-4">
                <h3 className="font-display text-xl font-bold text-white">
                  {form.id ? "Edit Project" : "Add New Project"}
                </h3>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close project modal"
                  className="rounded-lg border border-silver-400/20 p-2 text-silver-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {errorMsg && (
                <p role="alert" className="mb-4 rounded-xl bg-hero-red/20 p-3 text-xs text-red-200">
                  {errorMsg}
                </p>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                    Project Title *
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
                    Subtitle / Tagline
                  </label>
                  <input
                    type="text"
                    value={form.subtitle}
                    onChange={(e) => setForm((f) => ({ ...f, subtitle: e.target.value }))}
                    className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                    Category
                  </label>
                  <input
                    type="text"
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                    Interactive 3D Model Preset
                  </label>
                  <select
                    value={form.sceneType}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        sceneType: e.target.value as ProjectSceneType,
                      }))
                    }
                    className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2 text-sm text-white"
                  >
                    <option value="esp32">ESP32 Microcontroller</option>
                    <option value="cap-gate">CAP Gate Controller</option>
                    <option value="smartfarm">Smart Agriculture Miniature</option>
                    <option value="forestguard">ForestGuard Sensor Canopy</option>
                    <option value="robotics">Robotics Rover Concept</option>
                    <option value="pcb">Multi-Layer PCB</option>
                    <option value="regenerative-switch">Neural Pathway Model</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                    Project Description *
                  </label>
                  <textarea
                    rows={2}
                    value={form.summary}
                    onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
                    className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                    Problem Statement
                  </label>
                  <textarea
                    rows={2}
                    value={form.problemStatement}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, problemStatement: e.target.value }))
                    }
                    className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                    Solution
                  </label>
                  <textarea
                    rows={2}
                    value={form.solution}
                    onChange={(e) => setForm((f) => ({ ...f, solution: e.target.value }))}
                    className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                    Technologies (Comma separated)
                  </label>
                  <input
                    type="text"
                    value={form.technologies}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, technologies: e.target.value }))
                    }
                    className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                    Project Status Label
                  </label>
                  <input
                    type="text"
                    value={form.status}
                    onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                    className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                    GitHub Repository URL
                  </label>
                  <input
                    type="url"
                    value={form.githubUrl}
                    onChange={(e) => setForm((f) => ({ ...f, githubUrl: e.target.value }))}
                    placeholder="https://github.com/badcap67/..."
                    className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                    Live Demonstration URL
                  </label>
                  <input
                    type="url"
                    value={form.liveDemoUrl}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, liveDemoUrl: e.target.value }))
                    }
                    placeholder="https://..."
                    className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                    My Contribution (One per line)
                  </label>
                  <textarea
                    rows={2}
                    value={form.myContribution}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, myContribution: e.target.value }))
                    }
                    className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                    Thumbnail Image Upload
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-silver-400/35 bg-navy-950 px-3 py-2 text-xs text-silver-300">
                    <Upload className="h-3.5 w-3.5 text-electric-cyan" />
                    <span className="truncate">
                      {thumbFile ? thumbFile.name : "Upload PNG/JPG/WEBP"}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => setThumbFile(e.target.files?.[0] || null)}
                      className="sr-only"
                    />
                  </label>
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                    Demo Video Upload (MP4/WEBM)
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-silver-400/35 bg-navy-950 px-3 py-2 text-xs text-silver-300">
                    <Upload className="h-3.5 w-3.5 text-electric-cyan" />
                    <span className="truncate">
                      {videoFile ? videoFile.name : "Upload MP4 / WEBM"}
                    </span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm"
                      onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                      className="sr-only"
                    />
                  </label>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
                    Screenshots Multi-Upload
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-silver-400/35 bg-navy-950 px-3 py-2 text-xs text-silver-300">
                    <Upload className="h-3.5 w-3.5 text-electric-cyan" />
                    <span>
                      {shotFiles?.length
                        ? `${shotFiles.length} screenshot(s) selected`
                        : "Select screenshots (PNG/JPG/WEBP)"}
                    </span>
                    <input
                      type="file"
                      multiple
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => setShotFiles(e.target.files)}
                      className="sr-only"
                    />
                  </label>
                </div>

                <label className="flex items-center gap-2 text-xs text-silver-200 sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, featured: e.target.checked }))
                    }
                    className="h-4 w-4 accent-electric-blue"
                  />
                  Mark as Featured Project
                </label>
              </div>

              <div className="mt-6 flex justify-end gap-3 border-t border-silver-400/15 pt-4">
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
                  onClick={() => void saveProject("DRAFT")}
                  className="rounded-xl border border-amber-400/45 bg-amber-500/15 px-4 py-2 text-xs font-semibold text-amber-200"
                >
                  Save Draft
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void saveProject("PUBLISHED")}
                  className="rounded-xl bg-electric-blue px-5 py-2 text-xs font-semibold text-white hover:bg-electric-cyan hover:text-navy-950"
                >
                  {saving ? "Saving..." : "Publish Project"}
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
              Delete Project
            </h3>
            <p className="mt-2 text-sm text-silver-300">
              Delete <strong>{deleteTarget.title}</strong> permanently?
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
