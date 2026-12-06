"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  ExternalLink,
  FolderGit2,
  GitBranch,
  HardDrive,
  RefreshCw,
  Save,
  ShieldCheck,
  UploadCloud,
} from "lucide-react";
import type { PortfolioData } from "@/types/portfolio";

interface EnvStatus {
  hasPortfolioPassword: boolean;
  hasAdminPassword: boolean;
  hasDatabaseUrl: boolean;
  hasBlobStorage?: boolean;
  hasS3Storage: boolean;
  hasGithubToken: boolean;
  activeStorageMode: string;
}

interface GithubStatusResponse {
  tokenConfigured: boolean;
  authenticatedUser: string | null;
  repoExists: boolean;
  repoEmpty: boolean;
  repoHtmlUrl: string;
  defaultBranch: string;
  git: {
    initialized: boolean;
    branch: string;
    remoteUrl: string;
    headCommit: string;
    pendingChangesCount: number;
    secretsSafe: boolean;
    exposedFiles: string[];
  };
}

interface GithubPanelProps {
  portfolio: PortfolioData;
  onPortfolioChange: (next: PortfolioData, message: string) => void;
}

export function GithubIntegrationPanel({
  portfolio,
  onPortfolioChange,
}: GithubPanelProps) {
  const [owner, setOwner] = useState(
    portfolio.siteSettings.githubOwner || "badcap67"
  );
  const [repo, setRepo] = useState(
    portfolio.siteSettings.githubRepo || "k-praveen-portfolio"
  );
  const [isPrivate, setIsPrivate] = useState(false);
  const [commitMessage, setCommitMessage] = useState(
    "Sync portfolio source code"
  );
  const [status, setStatus] = useState<GithubStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  async function refreshStatus() {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch(
        `/api/admin/github?owner=${encodeURIComponent(owner)}&repo=${encodeURIComponent(repo)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        setStatus((await res.json()) as GithubStatusResponse);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refreshStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function runGithubAction(
    action: "init_git" | "create_repo" | "connect_repo" | "sync_push"
  ) {
    setBusyAction(action);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/admin/github", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          owner,
          repo,
          isPrivate,
          commitMessage,
        }),
      });
      const data = (await res.json()) as GithubStatusResponse & {
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "GitHub action failed.");
      }
      setStatus(data);
      setSuccessMsg(
        action === "init_git"
          ? "Local Git repository initialized safely."
          : action === "create_repo"
            ? `Created GitHub repository ${owner}/${repo} and configured remote.`
            : action === "connect_repo"
              ? `Connected remote repository ${owner}/${repo}.`
              : `Synchronized source code to https://github.com/${owner}/${repo}.`
      );
      const ovRes = await fetch("/api/admin/overview", { cache: "no-store" });
      if (ovRes.ok) {
        const ov = (await ovRes.json()) as { portfolio: PortfolioData };
        onPortfolioChange(ov.portfolio, "GitHub status updated.");
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setBusyAction("");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            GitHub Repository Integration
          </h2>
          <p className="mt-1 text-sm text-silver-400">
            Source-code version control and backup for{" "}
            <a
              href="https://github.com/badcap67"
              target="_blank"
              rel="noopener noreferrer"
              className="text-electric-cyan hover:underline"
            >
              https://github.com/badcap67
            </a>
            . Secrets, `.env` files, and private uploaded files are automatically
            excluded.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refreshStatus()}
          className="inline-flex items-center gap-2 rounded-xl border border-silver-400/25 bg-navy-900 px-4 py-2 font-mono text-xs text-silver-200 hover:text-white"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh Status
        </button>
      </div>

      {errorMsg && (
        <div role="alert" className="rounded-xl border border-hero-red/60 bg-hero-red/15 p-4 text-xs text-red-200">
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div className="rounded-xl border border-emerald-400/50 bg-emerald-500/15 p-4 text-xs text-emerald-200">
          {successMsg}
        </div>
      )}

      {/* Status Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center gap-2 text-electric-cyan">
            <GitBranch className="h-4 w-4" />
            <span className="font-mono text-[11px] uppercase">Local Git</span>
          </div>
          <p className="mt-2 font-display text-lg font-bold text-white">
            {status?.git.initialized ? `Initialized (${status.git.branch})` : "Not Initialized"}
          </p>
          <p className="mt-1 font-mono text-xs text-silver-400">
            {status?.git.headCommit
              ? `HEAD: ${status.git.headCommit} • ${status.git.pendingChangesCount} pending`
              : "Initialize Git to prepare clean source tracking"}
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center gap-2 text-electric-cyan">
            <FolderGit2 className="h-4 w-4" />
            <span className="font-mono text-[11px] uppercase">GitHub Auth</span>
          </div>
          <p className="mt-2 font-display text-lg font-bold text-white">
            {status?.tokenConfigured
              ? `Connected (${status.authenticatedUser || "Token Set"})`
              : "Token Not Configured"}
          </p>
          <p className="mt-1 font-mono text-xs text-silver-400">
            {status?.repoExists
              ? `Repo exists (${status.repoEmpty ? "Empty" : "Has Commits"})`
              : "Configure GITHUB_TOKEN on server to push"}
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center gap-2 text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            <span className="font-mono text-[11px] uppercase">Secret Safety</span>
          </div>
          <p className="mt-2 font-display text-lg font-bold text-white">
            {status?.git.secretsSafe !== false ? "All Secrets Excluded" : "Warning"}
          </p>
          <p className="mt-1 text-xs text-silver-400">
            `.env*`, `.data/`, `node_modules/`, `.next/` blocked from staging
          </p>
        </div>
      </div>

      {/* Instructions if token missing */}
      {status && !status.tokenConfigured && (
        <div className="glass-panel rounded-2xl border-amber-400/40 p-6">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
            <div className="space-y-2 text-xs text-silver-200">
              <p className="font-display text-sm font-bold text-white">
                GitHub Authentication Setup Required for Remote Push
              </p>
              <p>
                No <code className="text-electric-cyan">GITHUB_TOKEN</code> is set
                in your server environment yet. To enable repository creation and
                pushing to <strong>badcap67</strong>:
              </p>
              <ol className="list-inside list-decimal space-y-1 text-silver-300">
                <li>
                  Open GitHub → Settings → Developer settings → Fine-grained
                  personal access tokens.
                </li>
                <li>
                  Create a least-privilege token with{" "}
                  <strong>Contents: Read and write</strong> (plus{" "}
                  <strong>Administration: Read and write</strong> if creating a new
                  repo via this panel).
                </li>
                <li>
                  Add{" "}
                  <code className="text-electric-cyan">
                    GITHUB_TOKEN=github_pat_...
                  </code>{" "}
                  to <code className="text-electric-cyan">.env.local</code> (or host
                  environment variables) and restart the server.
                </li>
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* Repository Controls */}
      <div className="glass-panel space-y-4 rounded-2xl p-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
              GitHub Username
            </label>
            <input
              type="text"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
              Repository Name
            </label>
            <input
              type="text"
              value={repo}
              onChange={(e) => setRepo(e.target.value)}
              className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
              Visibility (When Creating)
            </label>
            <select
              value={isPrivate ? "private" : "public"}
              onChange={(e) => setIsPrivate(e.target.value === "private")}
              className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2 text-sm text-white"
            >
              <option value="public">Public Repository</option>
              <option value="private">Private Repository</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block font-mono text-[11px] text-silver-400 uppercase">
            Commit Message (For Source Sync)
          </label>
          <input
            type="text"
            value={commitMessage}
            onChange={(e) => setCommitMessage(e.target.value)}
            className="w-full rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2 text-sm text-white"
          />
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            disabled={Boolean(busyAction)}
            onClick={() => void runGithubAction("init_git")}
            className="inline-flex items-center gap-2 rounded-xl border border-silver-400/30 bg-navy-900 px-4 py-2.5 font-mono text-xs text-white hover:border-electric-cyan"
          >
            <GitBranch className="h-3.5 w-3.5 text-electric-cyan" />
            {busyAction === "init_git" ? "Initializing..." : "1. Initialize Local Git"}
          </button>

          <button
            type="button"
            disabled={Boolean(busyAction) || !status?.tokenConfigured}
            onClick={() => void runGithubAction("create_repo")}
            className="inline-flex items-center gap-2 rounded-xl border border-electric-blue/45 bg-electric-blue/20 px-4 py-2.5 font-mono text-xs text-electric-cyan hover:bg-electric-blue/35 hover:text-white disabled:opacity-45"
          >
            <FolderGit2 className="h-3.5 w-3.5" />
            {busyAction === "create_repo" ? "Creating..." : "2a. Create New Repo"}
          </button>

          <button
            type="button"
            disabled={Boolean(busyAction) || !status?.tokenConfigured}
            onClick={() => void runGithubAction("connect_repo")}
            className="inline-flex items-center gap-2 rounded-xl border border-silver-400/30 bg-navy-900 px-4 py-2.5 font-mono text-xs text-silver-200 hover:border-electric-cyan disabled:opacity-45"
          >
            {busyAction === "connect_repo"
              ? "Connecting..."
              : "2b. Connect Existing Repo"}
          </button>

          <button
            type="button"
            disabled={Boolean(busyAction) || !status?.tokenConfigured}
            onClick={() => void runGithubAction("sync_push")}
            className="btn-futuristic inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-electric-blue to-hero-red px-5 py-2.5 font-display text-xs font-semibold text-white disabled:opacity-45"
          >
            <UploadCloud className="h-4 w-4" />
            {busyAction === "sync_push" ? "Pushing..." : "3. Push Source to GitHub"}
          </button>
        </div>

        {(status?.repoHtmlUrl || portfolio.siteSettings.lastGithubCommitSha) && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-silver-400/15 pt-4 text-xs text-silver-300">
            <span>
              Last Sync:{" "}
              {portfolio.siteSettings.lastGithubSyncAt
                ? new Date(portfolio.siteSettings.lastGithubSyncAt).toLocaleString()
                : "Not synced yet"}{" "}
              {portfolio.siteSettings.lastGithubCommitSha &&
                `(${portfolio.siteSettings.lastGithubCommitSha})`}
            </span>
            {status?.repoHtmlUrl && (
              <a
                href={status.repoHtmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-electric-cyan hover:underline"
              >
                Open on GitHub
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function WebsiteSettingsPanel({
  portfolio,
  envStatus,
  onPortfolioChange,
}: {
  portfolio: PortfolioData;
  envStatus: EnvStatus;
  onPortfolioChange: (next: PortfolioData, message: string) => void;
}) {
  const [siteTitle, setSiteTitle] = useState(portfolio.siteSettings.siteTitle);
  const [saving, setSaving] = useState(false);

  async function saveSettings() {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteTitle }),
      });
      if (res.ok) {
        const data = (await res.json()) as { portfolio: PortfolioData };
        onPortfolioChange(data.portfolio, "Website settings saved.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">
          Website Settings & Infrastructure Status
        </h2>
        <p className="mt-1 text-sm text-silver-400">
          Inspect active PostgreSQL/Prisma connectivity, persistent object storage,
          dual authentication guards, and recent audit activity.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center gap-2 text-electric-cyan">
            <Database className="h-4 w-4" />
            <span className="font-mono text-[11px] uppercase">Database Engine</span>
          </div>
          <p className="mt-2 font-display text-base font-bold text-white">
            {envStatus.hasDatabaseUrl
              ? "PostgreSQL (Prisma ORM)"
              : "Local Persistent Store"}
          </p>
          <p className="mt-1 text-xs text-silver-400">
            {envStatus.hasDatabaseUrl
              ? "Connected to DATABASE_URL"
              : "Set DATABASE_URL & run npx prisma db push && npx prisma db seed for PostgreSQL"}
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center gap-2 text-electric-cyan">
            <HardDrive className="h-4 w-4" />
            <span className="font-mono text-[11px] uppercase">Object Storage</span>
          </div>
          <p className="mt-2 font-display text-base font-bold text-white">
            {envStatus.hasBlobStorage
              ? "Vercel Blob Cloud Storage"
              : envStatus.hasS3Storage
                ? "S3 / Cloudflare R2 Bucket"
                : envStatus.hasDatabaseUrl
                  ? "PostgreSQL BYTEA Storage"
                  : "Local Disk (.data/uploads)"}
          </p>
          <p className="mt-1 text-xs text-silver-400">
            Configure BLOB_READ_WRITE_TOKEN or S3_* for external cloud object storage
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center gap-2 text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            <span className="font-mono text-[11px] uppercase">Security Layers</span>
          </div>
          <ul className="mt-2 space-y-1 text-xs text-silver-300">
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Public Portfolio: Open (No Login)
            </li>
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Owner Auth (/admin): {envStatus.hasAdminPassword ? "Active" : "Missing"}
            </li>
          </ul>
        </div>
      </div>

      <div className="glass-panel space-y-3 rounded-2xl p-6">
        <label className="block font-mono text-[11px] text-silver-400 uppercase">
          Website Metadata Title
        </label>
        <div className="flex flex-wrap gap-3">
          <input
            type="text"
            value={siteTitle}
            onChange={(e) => setSiteTitle(e.target.value)}
            className="flex-1 rounded-xl border border-silver-400/25 bg-navy-950 px-3.5 py-2.5 text-sm text-white"
          />
          <button
            type="button"
            disabled={saving}
            onClick={() => void saveSettings()}
            className="inline-flex items-center gap-2 rounded-xl bg-electric-blue px-5 py-2.5 font-display text-xs font-semibold text-white"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </div>

      <div className="glass-panel rounded-2xl p-6">
        <h3 className="font-display text-base font-bold text-white">
          Admin Audit Log
        </h3>
        <div className="mt-3 space-y-2">
          {(portfolio.auditLogs ?? []).slice(0, 12).map((log) => (
            <div
              key={log.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-silver-400/12 bg-navy-950/75 px-3.5 py-2 text-xs"
            >
              <div>
                <span className="mr-2 rounded bg-electric-blue/20 px-1.5 py-0.5 font-mono text-[10px] text-electric-cyan">
                  {log.action}
                </span>
                <span className="text-silver-200">{log.summary}</span>
              </div>
              <span className="font-mono text-[10px] text-silver-500">
                {new Date(log.createdAt).toLocaleString()}
              </span>
            </div>
          ))}
          {(portfolio.auditLogs ?? []).length === 0 && (
            <p className="text-xs text-silver-500">
              No administrative operations logged yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
