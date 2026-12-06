"use client";

import { useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { PortfolioData, SkillStage } from "@/types/portfolio";

interface SkillsPanelProps {
  portfolio: PortfolioData;
  onPortfolioChange: (next: PortfolioData, message: string) => void;
}

export function SkillsPanel({ portfolio, onPortfolioChange }: SkillsPanelProps) {
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("electronics");
  const [stage, setStage] = useState<SkillStage>("Active Prototyping");
  const [signalLevel, setSignalLevel] = useState<1 | 2 | 3 | 4>(3);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          categoryId,
          stage,
          signalLevel,
          note: note.trim(),
          visibility: "PUBLISHED",
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { portfolio: PortfolioData };
        onPortfolioChange(data.portfolio, `Added skill "${name.trim()}".`);
        setName("");
        setNote("");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string, skillName: string) {
    const res = await fetch(`/api/admin/skills?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      const data = (await res.json()) as { portfolio: PortfolioData };
      onPortfolioChange(data.portfolio, `Removed skill "${skillName}".`);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">
          Technical Skills Management
        </h2>
        <p className="mt-1 text-sm text-silver-400">
          Dynamically add or remove electronics hardware, programming languages,
          AI technologies, and software tools.
        </p>
      </div>

      <form onSubmit={handleAdd} className="glass-panel grid gap-3 rounded-2xl p-5 sm:grid-cols-2 lg:grid-cols-5">
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Skill / Tool name"
          className="rounded-xl border border-silver-400/25 bg-navy-950 px-3 py-2 text-xs text-white"
        />
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="rounded-xl border border-silver-400/25 bg-navy-950 px-3 py-2 text-xs text-white"
        >
          <option value="electronics">Electronics & Hardware</option>
          <option value="programming">Programming & Web</option>
          <option value="ai-tech">AI & Intelligent Systems</option>
          <option value="tools">Engineering Tools</option>
        </select>
        <select
          value={stage}
          onChange={(e) => setStage(e.target.value as SkillStage)}
          className="rounded-xl border border-silver-400/25 bg-navy-950 px-3 py-2 text-xs text-white"
        >
          <option value="Core Foundation">Core Foundation</option>
          <option value="Exploring & Learning">Exploring & Learning</option>
          <option value="Active Prototyping">Active Prototyping</option>
          <option value="Applied in Projects">Applied in Projects</option>
        </select>
        <select
          value={signalLevel}
          onChange={(e) => setSignalLevel(Number(e.target.value) as 1 | 2 | 3 | 4)}
          className="rounded-xl border border-silver-400/25 bg-navy-950 px-3 py-2 text-xs text-white"
        >
          <option value={1}>Signal Level 1 / 4</option>
          <option value={2}>Signal Level 2 / 4</option>
          <option value={3}>Signal Level 3 / 4</option>
          <option value={4}>Signal Level 4 / 4</option>
        </select>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-electric-blue px-4 py-2 font-mono text-xs text-white hover:bg-electric-cyan hover:text-navy-950"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Skill
        </button>
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Optional concise note on where this skill is applied..."
          className="rounded-xl border border-silver-400/25 bg-navy-950 px-3 py-2 text-xs text-white sm:col-span-2 lg:col-span-5"
        />
      </form>

      <div className="grid gap-5 md:grid-cols-2">
        {portfolio.skills.map((cat) => (
          <div key={cat.id} className="glass-panel rounded-2xl p-5">
            <h3 className="font-display text-base font-bold text-white">
              {cat.title}
            </h3>
            <div className="mt-3 space-y-2">
              {cat.skills.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-silver-400/15 bg-navy-950/75 px-3.5 py-2.5"
                >
                  <div>
                    <p className="text-sm font-medium text-white">{s.name}</p>
                    <p className="font-mono text-[10px] text-electric-cyan">
                      {s.stage} • Signal {s.signalLevel}/4
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDelete(s.id, s.name)}
                    aria-label={`Delete skill ${s.name}`}
                    className="rounded-lg border border-hero-red/40 p-1.5 text-red-300 hover:bg-hero-red/25"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ResearchAndTimelinePanel({
  portfolio,
  onPortfolioChange,
}: SkillsPanelProps) {
  const [resTitle, setResTitle] = useState("");
  const [resDomain, setResDomain] = useState("");
  const [resSummary, setResSummary] = useState("");
  const [resTopics, setResTopics] = useState("");
  const [resNote, setResNote] = useState(
    "Ongoing research interest — not a published paper."
  );

  const [msTitle, setMsTitle] = useState("");
  const [msPeriod, setMsPeriod] = useState("");
  const [msDesc, setMsDesc] = useState("");
  const [msStatus, setMsStatus] = useState<"completed" | "active" | "upcoming">(
    "active"
  );

  async function addResearch(e: FormEvent) {
    e.preventDefault();
    if (!resTitle.trim() || !resSummary.trim()) return;
    const res = await fetch("/api/admin/research", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: resTitle.trim(),
        domain: resDomain.trim(),
        summary: resSummary.trim(),
        topics: resTopics,
        statusNote: resNote.trim(),
        visibility: "PUBLISHED",
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { portfolio: PortfolioData };
      onPortfolioChange(data.portfolio, `Added research topic "${resTitle}".`);
      setResTitle("");
      setResDomain("");
      setResSummary("");
      setResTopics("");
    }
  }

  async function deleteResearch(id: string) {
    const res = await fetch(`/api/admin/research?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      const data = (await res.json()) as { portfolio: PortfolioData };
      onPortfolioChange(data.portfolio, "Removed research interest.");
    }
  }

  async function addMilestone(e: FormEvent) {
    e.preventDefault();
    if (!msTitle.trim() || !msDesc.trim()) return;
    const res = await fetch("/api/admin/timeline", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: msTitle.trim(),
        period: msPeriod.trim() || "Milestone",
        description: msDesc.trim(),
        status: msStatus,
        visibility: "PUBLISHED",
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { portfolio: PortfolioData };
      onPortfolioChange(data.portfolio, `Added milestone "${msTitle}".`);
      setMsTitle("");
      setMsPeriod("");
      setMsDesc("");
    }
  }

  async function deleteMilestone(id: string) {
    const res = await fetch(`/api/admin/timeline?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      const data = (await res.json()) as { portfolio: PortfolioData };
      onPortfolioChange(data.portfolio, "Removed learning milestone.");
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">
          Research Interests & Learning Milestones
        </h2>
        <p className="mt-1 text-sm text-silver-400">
          Manage ongoing scientific research topics and chronological learning
          milestones.
        </p>
      </div>

      {/* Research Interests */}
      <div className="glass-panel space-y-4 rounded-2xl p-6">
        <h3 className="font-display text-lg font-bold text-white">
          Research Interests
        </h3>
        <form onSubmit={addResearch} className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            required
            value={resTitle}
            onChange={(e) => setResTitle(e.target.value)}
            placeholder="Research Topic Title"
            className="rounded-xl border border-silver-400/25 bg-navy-950 px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            value={resDomain}
            onChange={(e) => setResDomain(e.target.value)}
            placeholder="Scientific Domain"
            className="rounded-xl border border-silver-400/25 bg-navy-950 px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            value={resTopics}
            onChange={(e) => setResTopics(e.target.value)}
            placeholder="Key pathways / tags (comma separated)"
            className="rounded-xl border border-silver-400/25 bg-navy-950 px-3 py-2 text-xs text-white sm:col-span-2"
          />
          <textarea
            required
            rows={2}
            value={resSummary}
            onChange={(e) => setResSummary(e.target.value)}
            placeholder="Research exploration summary..."
            className="rounded-xl border border-silver-400/25 bg-navy-950 px-3 py-2 text-xs text-white sm:col-span-2"
          />
          <input
            type="text"
            value={resNote}
            onChange={(e) => setResNote(e.target.value)}
            className="rounded-xl border border-silver-400/25 bg-navy-950 px-3 py-2 text-xs text-white"
          />
          <button
            type="submit"
            className="rounded-xl bg-electric-blue px-4 py-2 font-mono text-xs text-white hover:bg-electric-cyan hover:text-navy-950"
          >
            + Add Research Topic
          </button>
        </form>

        <div className="space-y-3">
          {portfolio.researchInterests.map((r) => (
            <div
              key={r.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-silver-400/15 bg-navy-950/70 p-4"
            >
              <div>
                <p className="font-mono text-[10px] text-hero-red-bright uppercase">
                  {r.domain}
                </p>
                <p className="font-display text-base font-semibold text-white">
                  {r.title}
                </p>
                <p className="mt-1 text-xs text-silver-300">{r.summary}</p>
              </div>
              <button
                type="button"
                onClick={() => void deleteResearch(r.id)}
                className="rounded-lg border border-hero-red/40 p-1.5 text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Learning Milestones */}
      <div className="glass-panel space-y-4 rounded-2xl p-6">
        <h3 className="font-display text-lg font-bold text-white">
          Learning Journey Milestones
        </h3>
        <form onSubmit={addMilestone} className="grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            value={msTitle}
            onChange={(e) => setMsTitle(e.target.value)}
            placeholder="Milestone title"
            className="rounded-xl border border-silver-400/25 bg-navy-950 px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            value={msPeriod}
            onChange={(e) => setMsPeriod(e.target.value)}
            placeholder="Phase / Period"
            className="rounded-xl border border-silver-400/25 bg-navy-950 px-3 py-2 text-xs text-white"
          />
          <select
            value={msStatus}
            onChange={(e) =>
              setMsStatus(e.target.value as "completed" | "active" | "upcoming")
            }
            className="rounded-xl border border-silver-400/25 bg-navy-950 px-3 py-2 text-xs text-white"
          >
            <option value="completed">Completed</option>
            <option value="active">Active</option>
            <option value="upcoming">Upcoming</option>
          </select>
          <textarea
            required
            rows={2}
            value={msDesc}
            onChange={(e) => setMsDesc(e.target.value)}
            placeholder="Milestone description..."
            className="rounded-xl border border-silver-400/25 bg-navy-950 px-3 py-2 text-xs text-white sm:col-span-2"
          />
          <button
            type="submit"
            className="rounded-xl bg-electric-blue px-4 py-2 font-mono text-xs text-white hover:bg-electric-cyan hover:text-navy-950"
          >
            + Add Milestone
          </button>
        </form>

        <div className="grid gap-3 sm:grid-cols-2">
          {portfolio.journey.map((m) => (
            <div
              key={m.id}
              className="flex items-start justify-between gap-2 rounded-xl border border-silver-400/15 bg-navy-950/70 p-3.5"
            >
              <div>
                <span className="font-mono text-[10px] text-electric-cyan uppercase">
                  {m.period} • {m.status}
                </span>
                <p className="font-display text-sm font-semibold text-white">
                  {m.title}
                </p>
                <p className="mt-1 text-xs text-silver-400">{m.description}</p>
              </div>
              <button
                type="button"
                onClick={() => void deleteMilestone(m.id)}
                className="rounded-lg border border-hero-red/40 p-1.5 text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
