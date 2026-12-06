"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  BadgeCheck,
  CheckCircle2,
  Cpu,
  ExternalLink,
  FileText,
  FlaskConical,
  FolderGit2,
  GraduationCap,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  User,
  X,
} from "lucide-react";
import { BrandEmblem } from "@/components/BrandEmblem";
import type { PortfolioData } from "@/types/portfolio";
import { AchievementsPanel } from "./AchievementsPanel";
import { CertificationsPanel } from "./CertificationsPanel";
import {
  GithubIntegrationPanel,
  WebsiteSettingsPanel,
} from "./GithubAndSettingsPanel";
import {
  EducationManagementPanel,
  ProfileManagementPanel,
  ResumeManagementPanel,
} from "./ProfileEducationResumePanel";
import { ProjectsPanel } from "./ProjectsPanel";
import { ResearchAndTimelinePanel, SkillsPanel } from "./SkillsResearchPanel";

export type AdminSectionId =
  | "overview"
  | "certifications"
  | "projects"
  | "achievements"
  | "skills"
  | "education"
  | "research"
  | "resume"
  | "profile"
  | "github"
  | "settings";

interface EnvStatus {
  hasPortfolioPassword: boolean;
  hasAdminPassword: boolean;
  hasDatabaseUrl: boolean;
  hasBlobStorage?: boolean;
  hasS3Storage: boolean;
  hasGithubToken: boolean;
  activeStorageMode: string;
}

interface AdminDashboardShellProps {
  initialPortfolio: PortfolioData;
  envStatus: EnvStatus;
}

const SIDEBAR_ITEMS: Array<{
  id: AdminSectionId;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "certifications", label: "Certifications", icon: BadgeCheck },
  { id: "projects", label: "Projects", icon: Layers },
  { id: "achievements", label: "Achievements", icon: Award },
  { id: "skills", label: "Technical Skills", icon: Cpu },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "research", label: "Research & Journey", icon: FlaskConical },
  { id: "resume", label: "Resume Management", icon: FileText },
  { id: "profile", label: "Profile Management", icon: User },
  { id: "github", label: "GitHub Integration", icon: FolderGit2 },
  { id: "settings", label: "Website Settings", icon: Settings },
];

export function AdminDashboardShell({
  initialPortfolio,
  envStatus,
}: AdminDashboardShellProps) {
  const [portfolio, setPortfolio] = useState<PortfolioData>(initialPortfolio);
  const [activeTab, setActiveTab] = useState<AdminSectionId>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [signingOut, setSigningOut] = useState(false);

  function handlePortfolioChange(next: PortfolioData, message: string) {
    setPortfolio(next);
    setToast(message);
    window.setTimeout(() => setToast(""), 3200);
  }

  async function handleAdminLogout() {
    setSigningOut(true);
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
    } finally {
      window.location.assign("/admin/login");
    }
  }

  const publishedCerts = portfolio.certifications.filter(
    (c) => c.visibility === "PUBLISHED"
  ).length;
  const draftCerts = portfolio.certifications.length - publishedCerts;
  const publishedProjects = portfolio.projects.filter(
    (p) => p.visibility === "PUBLISHED"
  ).length;
  const publishedAchievements = portfolio.achievements.filter(
    (a) => a.visibility === "PUBLISHED"
  ).length;

  return (
    <div className="min-h-[100dvh] bg-navy-950 text-slate-100">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-silver-400/15 bg-navy-950/90 backdrop-blur-xl">
        <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((s) => !s)}
              aria-label="Toggle admin sidebar"
              className="rounded-lg border border-silver-400/20 bg-navy-900 p-2 text-silver-300 lg:hidden"
            >
              {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            <BrandEmblem className="h-8 w-8" />
            <div>
              <p className="font-display text-sm font-bold text-white">
                {portfolio.profile.name} // OWNER CMS
              </p>
              <p className="font-mono text-[10px] tracking-[0.2em] text-hero-red-bright uppercase">
                Authenticated Admin Session
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-electric-blue/40 bg-electric-blue/15 px-3 py-2 font-mono text-xs text-electric-cyan transition hover:bg-electric-blue/30 hover:text-white"
            >
              <span>View Portfolio</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => void handleAdminLogout()}
              disabled={signingOut}
              aria-label="Sign out owner admin"
              className="inline-flex items-center gap-1.5 rounded-xl border border-hero-red/45 bg-hero-red/15 px-3 py-2 font-mono text-xs text-red-200 transition hover:bg-hero-red/30 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1600px]">
        {/* Desktop & Mobile Sidebar */}
        <aside
          aria-label="Owner CMS Navigation"
          className={`${
            sidebarOpen ? "fixed inset-y-0 left-0 z-50 block pt-16" : "hidden"
          } w-64 shrink-0 border-r border-silver-400/15 bg-navy-950/95 p-4 lg:static lg:block lg:pt-6`}
        >
          <nav className="space-y-1">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-medium transition ${
                    active
                      ? "border border-electric-cyan/50 bg-gradient-to-r from-electric-blue/25 to-hero-red/15 text-white shadow-md"
                      : "text-silver-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${
                      active ? "text-electric-cyan" : "text-silver-400"
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content Stage */}
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {activeTab === "overview" && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-xs tracking-[0.2em] text-electric-cyan uppercase">
                    Command Overview
                  </p>
                  <h1 className="metallic-text mt-1 font-display text-3xl font-bold">
                    Welcome, {portfolio.profile.name}
                  </h1>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab("certifications")}
                  className="btn-futuristic rounded-xl border border-electric-cyan/60 bg-gradient-to-r from-electric-blue to-hero-red px-5 py-3 font-display text-xs font-bold tracking-wider text-white uppercase"
                >
                  + ADD CERTIFICATION
                </button>
              </div>

              {/* Dynamic Statistics */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="glass-panel rounded-2xl p-5">
                  <p className="font-mono text-[11px] text-silver-400 uppercase">
                    Certifications
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold text-white">
                    {portfolio.certifications.length}
                  </p>
                  <p className="mt-1 font-mono text-xs text-electric-cyan">
                    {publishedCerts} published • {draftCerts} draft
                  </p>
                </div>
                <div className="glass-panel rounded-2xl p-5">
                  <p className="font-mono text-[11px] text-silver-400 uppercase">
                    Projects
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold text-white">
                    {portfolio.projects.length}
                  </p>
                  <p className="mt-1 font-mono text-xs text-emerald-300">
                    {publishedProjects} live on portfolio
                  </p>
                </div>
                <div className="glass-panel rounded-2xl p-5">
                  <p className="font-mono text-[11px] text-silver-400 uppercase">
                    Achievements
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold text-white">
                    {publishedAchievements}
                  </p>
                  <p className="mt-1 font-mono text-xs text-red-300">
                    {portfolio.skillsFlat.length} tracked technical skills
                  </p>
                </div>
                <div className="glass-panel rounded-2xl p-5">
                  <p className="font-mono text-[11px] text-silver-400 uppercase">
                    Resume & Sync
                  </p>
                  <p className="mt-2 font-display text-xl font-bold text-white">
                    {portfolio.contact.resumeUrl ? "Resume Active" : "Resume Pending"}
                  </p>
                  <p className="mt-1 font-mono text-xs text-silver-400">
                    DB:{" "}
                    {envStatus.hasDatabaseUrl ? "PostgreSQL (Prisma)" : "Local Store"}
                  </p>
                </div>
              </div>

              {/* Quick Launch Cards */}
              <div className="grid gap-4 md:grid-cols-3">
                <button
                  type="button"
                  onClick={() => setActiveTab("certifications")}
                  className="glass-panel glass-panel-hover rounded-2xl p-5 text-left"
                >
                  <BadgeCheck className="h-6 w-6 text-electric-cyan" />
                  <h2 className="mt-3 font-display text-base font-bold text-white">
                    Manage Certifications
                  </h2>
                  <p className="mt-1 text-xs text-silver-400">
                    Add credentials, upload certificate PDFs/images, and publish
                    immediately.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("projects")}
                  className="glass-panel glass-panel-hover rounded-2xl p-5 text-left"
                >
                  <Layers className="h-6 w-6 text-electric-cyan" />
                  <h2 className="mt-3 font-display text-base font-bold text-white">
                    Manage Projects & Media
                  </h2>
                  <p className="mt-1 text-xs text-silver-400">
                    Add projects, upload screenshots/videos, and pick 3D scenes.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("github")}
                  className="glass-panel glass-panel-hover rounded-2xl p-5 text-left"
                >
                  <FolderGit2 className="h-6 w-6 text-hero-red-bright" />
                  <h2 className="mt-3 font-display text-base font-bold text-white">
                    GitHub Sync (@badcap67)
                  </h2>
                  <p className="mt-1 text-xs text-silver-400">
                    Connect repository, verify secret exclusions, and push updates.
                  </p>
                </button>
              </div>
            </div>
          )}

          {activeTab === "certifications" && (
            <CertificationsPanel
              certifications={portfolio.certifications}
              onPortfolioChange={handlePortfolioChange}
            />
          )}

          {activeTab === "projects" && (
            <ProjectsPanel
              projects={portfolio.projects}
              onPortfolioChange={handlePortfolioChange}
            />
          )}

          {activeTab === "achievements" && (
            <AchievementsPanel
              achievements={portfolio.achievements}
              onPortfolioChange={handlePortfolioChange}
            />
          )}

          {activeTab === "skills" && (
            <SkillsPanel
              portfolio={portfolio}
              onPortfolioChange={handlePortfolioChange}
            />
          )}

          {activeTab === "education" && (
            <EducationManagementPanel
              portfolio={portfolio}
              onPortfolioChange={handlePortfolioChange}
            />
          )}

          {activeTab === "research" && (
            <ResearchAndTimelinePanel
              portfolio={portfolio}
              onPortfolioChange={handlePortfolioChange}
            />
          )}

          {activeTab === "resume" && (
            <ResumeManagementPanel
              portfolio={portfolio}
              onPortfolioChange={handlePortfolioChange}
            />
          )}

          {activeTab === "profile" && (
            <ProfileManagementPanel
              portfolio={portfolio}
              onPortfolioChange={handlePortfolioChange}
            />
          )}

          {activeTab === "github" && (
            <GithubIntegrationPanel
              portfolio={portfolio}
              onPortfolioChange={handlePortfolioChange}
            />
          )}

          {activeTab === "settings" && (
            <WebsiteSettingsPanel
              portfolio={portfolio}
              envStatus={envStatus}
              onPortfolioChange={handlePortfolioChange}
            />
          )}
        </main>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            role="status"
            className="fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-xl border border-electric-cyan/50 bg-navy-950/95 px-4 py-3 font-mono text-xs text-white shadow-xl"
          >
            <CheckCircle2 className="h-4 w-4 text-electric-cyan" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
