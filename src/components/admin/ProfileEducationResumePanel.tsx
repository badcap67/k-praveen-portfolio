"use client";

import { useState, type FormEvent } from "react";
import { Download, FileText, Save, Trash2, Upload } from "lucide-react";
import type { PortfolioData } from "@/types/portfolio";

interface PanelProps {
  portfolio: PortfolioData;
  onPortfolioChange: (next: PortfolioData, message: string) => void;
}

export function ProfileManagementPanel({
  portfolio,
  onPortfolioChange,
}: PanelProps) {
  const [name, setName] = useState(portfolio.profile.name);
  const [role, setRole] = useState(portfolio.profile.role);
  const [institution, setInstitution] = useState(portfolio.profile.institution);
  const [location, setLocation] = useState(portfolio.profile.location);
  const [headline, setHeadline] = useState(portfolio.profile.headline);
  const [supportingDescription, setSupportingDescription] = useState(
    portfolio.profile.supportingDescription
  );
  const [aboutTitle, setAboutTitle] = useState(portfolio.profile.aboutTitle);
  const [aboutSummary, setAboutSummary] = useState(portfolio.profile.aboutSummary);
  const [aboutHighlights, setAboutHighlights] = useState(
    portfolio.profile.aboutHighlights.join("\n")
  );
  const [academicEmail, setAcademicEmail] = useState(
    portfolio.contact.academicEmail
  );
  const [professionalEmail, setProfessionalEmail] = useState(
    portfolio.contact.professionalEmail
  );
  const [linkedin, setLinkedin] = useState(portfolio.contact.linkedin);
  const [github, setGithub] = useState(portfolio.contact.github);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: {
            name,
            role,
            institution,
            location,
            headline,
            supportingDescription,
            aboutTitle,
            aboutSummary,
            aboutHighlights,
          },
          contact: {
            academicEmail,
            professionalEmail,
            linkedin,
            github,
          },
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { portfolio: PortfolioData };
        onPortfolioChange(data.portfolio, "Profile & contact settings saved.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">
          Profile & Contact Management
        </h2>
        <p className="mt-1 text-sm text-silver-400">
          Update identity, bio highlights, dual email addresses, and social links
          across the live portfolio.
        </p>
      </div>

      <div className="glass-panel grid gap-4 rounded-2xl p-6 sm:grid-cols-2">
        <div>
          <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
            Full Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
            Professional Title
          </label>
          <input
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
            Institution
          </label>
          <input
            type="text"
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
            Location
          </label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
            Academic Email
          </label>
          <input
            type="email"
            value={academicEmail}
            onChange={(e) => setAcademicEmail(e.target.value)}
            className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
            Professional Email
          </label>
          <input
            type="email"
            value={professionalEmail}
            onChange={(e) => setProfessionalEmail(e.target.value)}
            className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
            LinkedIn URL
          </label>
          <input
            type="url"
            value={linkedin}
            onChange={(e) => setLinkedin(e.target.value)}
            className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
            GitHub Profile URL
          </label>
          <input
            type="url"
            value={github}
            onChange={(e) => setGithub(e.target.value)}
            className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
            Hero Headline
          </label>
          <input
            type="text"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
            Supporting Description
          </label>
          <textarea
            rows={2}
            value={supportingDescription}
            onChange={(e) => setSupportingDescription(e.target.value)}
            className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
            About Title
          </label>
          <input
            type="text"
            value={aboutTitle}
            onChange={(e) => setAboutTitle(e.target.value)}
            className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
            About Summary
          </label>
          <textarea
            rows={3}
            value={aboutSummary}
            onChange={(e) => setAboutSummary(e.target.value)}
            className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
            About Highlights (One per line)
          </label>
          <textarea
            rows={4}
            value={aboutHighlights}
            onChange={(e) => setAboutHighlights(e.target.value)}
            className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-xs text-white"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-xl bg-electric-blue px-5 py-2.5 font-display text-xs font-semibold text-white hover:bg-electric-cyan hover:text-navy-950"
      >
        <Save className="h-4 w-4" />
        {saving ? "Saving..." : "Save Profile & Contacts"}
      </button>
    </form>
  );
}

export function EducationManagementPanel({
  portfolio,
  onPortfolioChange,
}: PanelProps) {
  const [institution, setInstitution] = useState(portfolio.education.institution);
  const [location, setLocation] = useState(portfolio.education.location);
  const [degree, setDegree] = useState(portfolio.education.degree);
  const [yearLevel, setYearLevel] = useState(portfolio.education.yearLevel);
  const [academicPeriod, setAcademicPeriod] = useState(
    portfolio.education.academicPeriod
  );
  const [cgpa, setCgpa] = useState(portfolio.education.cgpa);
  const [notes, setNotes] = useState(portfolio.education.academicScoresNote);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/education", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          institution,
          location,
          degree,
          yearLevel,
          academicPeriod,
          cgpa,
          academicScoresNote: notes,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { portfolio: PortfolioData };
        onPortfolioChange(data.portfolio, "Education details saved.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">
          Education Management
        </h2>
        <p className="mt-1 text-sm text-silver-400">
          Keep degree standing, batch dates, and verified CGPA updated.
        </p>
      </div>

      <div className="glass-panel grid gap-4 rounded-2xl p-6 sm:grid-cols-2">
        <div>
          <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
            Institution
          </label>
          <input
            type="text"
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
            Location
          </label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
            Degree Program
          </label>
          <input
            type="text"
            value={degree}
            onChange={(e) => setDegree(e.target.value)}
            className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
            Year Level
          </label>
          <input
            type="text"
            value={yearLevel}
            onChange={(e) => setYearLevel(e.target.value)}
            className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
            Academic Period (Optional)
          </label>
          <input
            type="text"
            value={academicPeriod}
            onChange={(e) => setAcademicPeriod(e.target.value)}
            placeholder="e.g., 2026 – 2030"
            className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
            Verified CGPA (Optional)
          </label>
          <input
            type="text"
            value={cgpa}
            onChange={(e) => setCgpa(e.target.value)}
            placeholder="Leave blank until published"
            className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
            Academic Notes
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-xl bg-electric-blue px-5 py-2.5 font-display text-xs font-semibold text-white hover:bg-electric-cyan hover:text-navy-950"
      >
        <Save className="h-4 w-4" />
        {saving ? "Saving..." : "Save Education"}
      </button>
    </form>
  );
}

export function ResumeManagementPanel({
  portfolio,
  onPortfolioChange,
}: PanelProps) {
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  async function handleUpload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setErrorMsg("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/resume", { method: "POST", body: fd });
      const data = (await res.json()) as {
        portfolio?: PortfolioData;
        error?: string;
      };
      if (!res.ok || !data.portfolio) {
        throw new Error(data.error || "Resume upload failed.");
      }
      onPortfolioChange(data.portfolio, `Uploaded resume "${file.name}".`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function handleRemove() {
    const res = await fetch("/api/admin/resume", { method: "DELETE" });
    if (res.ok) {
      const data = (await res.json()) as { portfolio: PortfolioData };
      onPortfolioChange(data.portfolio, "Removed active resume PDF.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            Resume Management
          </h2>
          <p className="mt-1 text-sm text-silver-400">
            Upload, replace, preview, and download your resume PDF. Automatically
            syncs the public portfolio Download Resume button.
          </p>
        </div>

        <label className="btn-futuristic inline-flex cursor-pointer items-center gap-2 rounded-xl border border-electric-cyan/60 bg-gradient-to-r from-electric-blue to-hero-red px-5 py-3 font-display text-xs font-bold tracking-wider text-white uppercase shadow-lg">
          <Upload className="h-4 w-4" />
          <span>
            {uploading
              ? "Uploading..."
              : portfolio.contact.resumeUrl
                ? "Replace Resume PDF"
                : "Upload Resume"}
          </span>
          <input
            type="file"
            accept="application/pdf"
            disabled={uploading}
            onChange={(e) => {
              void handleUpload(e.target.files?.[0]);
              e.currentTarget.value = "";
            }}
            className="sr-only"
          />
        </label>
      </div>

      {errorMsg && (
        <p role="alert" className="rounded-xl bg-hero-red/20 p-3 text-xs text-red-200">
          {errorMsg}
        </p>
      )}

      {portfolio.contact.resumeUrl ? (
        <div className="glass-panel space-y-4 rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <FileText className="h-6 w-6 text-electric-cyan" />
              <div>
                <p className="font-display text-base font-bold text-white">
                  {portfolio.contact.resumeFilename || "Resume.pdf"}
                </p>
                <p className="font-mono text-xs text-silver-400">
                  {portfolio.contact.resumeSizeBytes
                    ? `${Math.round(portfolio.contact.resumeSizeBytes / 1024)} KB`
                    : "PDF Document"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={`${portfolio.contact.resumeUrl}?download=1`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-electric-blue px-4 py-2 font-mono text-xs text-white"
              >
                <Download className="h-3.5 w-3.5" />
                Download PDF
              </a>
              <button
                type="button"
                onClick={() => void handleRemove()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-hero-red/45 bg-hero-red/15 px-3 py-2 font-mono text-xs text-red-200 hover:bg-hero-red/30"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          </div>

          <iframe
            src={portfolio.contact.resumeUrl}
            title="Resume PDF Preview"
            className="h-[34rem] w-full rounded-xl border border-silver-400/20 bg-white"
          />
        </div>
      ) : (
        <div className="glass-panel rounded-2xl p-10 text-center">
          <FileText className="mx-auto h-10 w-10 text-silver-400" />
          <p className="mt-3 font-display text-lg font-semibold text-white">
            No Resume PDF Uploaded Yet
          </p>
          <p className="mt-1 text-sm text-silver-400">
            Click &ldquo;Upload Resume&rdquo; above to publish a downloadable PDF
            resume.
          </p>
        </div>
      )}
    </div>
  );
}
