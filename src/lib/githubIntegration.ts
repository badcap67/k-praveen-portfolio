import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import {
  readPortfolioData,
  recordAdminAudit,
  sanitizeText,
  updateSiteSettingsRecord,
} from "./portfolioStore";

const execFileAsync = promisify(execFile);

const FORBIDDEN_TRACKED_PATTERNS = [
  /^\.env($|\.)/i,
  /^\.data\//i,
  /^node_modules\//i,
  /^\.next\//i,
  /\.pem$/i,
  /\.key$/i,
];

async function runGit(args: string[]): Promise<{ stdout: string; stderr: string }> {
  return execFileAsync("git", args, {
    cwd: process.cwd(),
    windowsHide: true,
    maxBuffer: 2 * 1024 * 1024,
  });
}

export async function isGitInitialized(): Promise<boolean> {
  try {
    await fs.access(path.join(process.cwd(), ".git"));
    return true;
  } catch {
    return false;
  }
}

export async function ensureGitInitialized(ownerName: string, email: string) {
  const initialized = await isGitInitialized();
  if (!initialized) {
    await runGit(["init", "-b", "main"]);
  }

  // Ensure local git user metadata is set so commits work cleanly
  const nameOut = await runGit(["config", "--get", "user.name"]).catch(() => ({
    stdout: "",
  }));
  if (!nameOut.stdout.trim()) {
    await runGit(["config", "user.name", ownerName || "K PRAVEEN"]);
  }
  const emailOut = await runGit(["config", "--get", "user.email"]).catch(() => ({
    stdout: "",
  }));
  if (!emailOut.stdout.trim()) {
    await runGit(["config", "user.email", email || "26ec375@kpriet.ac.in"]);
  }
}

export async function getGitStatusSummary() {
  const initialized = await isGitInitialized();
  if (!initialized) {
    return {
      initialized: false,
      branch: "",
      remoteUrl: "",
      headCommit: "",
      pendingChangesCount: 0,
      secretsSafe: true,
      exposedFiles: [] as string[],
    };
  }

  const branchOut = await runGit(["branch", "--show-current"]).catch(() => ({
    stdout: "main",
  }));
  const remoteOut = await runGit(["remote", "get-url", "origin"]).catch(() => ({
    stdout: "",
  }));
  const headOut = await runGit(["rev-parse", "--short", "HEAD"]).catch(() => ({
    stdout: "",
  }));
  const statusOut = await runGit(["status", "--porcelain"]).catch(() => ({
    stdout: "",
  }));
  const trackedOut = await runGit(["ls-files"]).catch(() => ({ stdout: "" }));

  const trackedFiles = trackedOut.stdout
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  const exposedFiles = trackedFiles.filter((file) =>
    FORBIDDEN_TRACKED_PATTERNS.some((rx) => rx.test(file))
  );

  // Strip any accidental credentials if a remote URL ever had embedded auth
  let safeRemote = remoteOut.stdout.trim();
  if (safeRemote) {
    try {
      const parsed = new URL(safeRemote);
      parsed.username = "";
      parsed.password = "";
      safeRemote = parsed.toString();
    } catch {
      // keep ssh/other clean remote
    }
  }

  const pendingLines = statusOut.stdout
    .split(/\r?\n/)
    .map((l) => l.trimEnd())
    .filter(Boolean);

  return {
    initialized: true,
    branch: branchOut.stdout.trim() || "main",
    remoteUrl: safeRemote,
    headCommit: headOut.stdout.trim(),
    pendingChangesCount: pendingLines.length,
    secretsSafe: exposedFiles.length === 0,
    exposedFiles,
  };
}

export async function inspectGithubConnection(owner: string, repo: string) {
  const token = process.env.GITHUB_TOKEN?.trim();
  const git = await getGitStatusSummary();

  if (!token) {
    return {
      tokenConfigured: false,
      authenticatedUser: null,
      repoExists: false,
      repoEmpty: true,
      repoHtmlUrl: "",
      defaultBranch: "main",
      git,
    };
  }

  const headers = {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "k-praveen-portfolio-cms",
  };

  let authenticatedUser: string | null = null;
  const userRes = await fetch("https://api.github.com/user", { headers });
  if (userRes.ok) {
    const userJson = (await userRes.json()) as { login?: string };
    authenticatedUser = userJson.login || null;
  }

  const repoRes = await fetch(
    `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
    { headers }
  );

  if (!repoRes.ok) {
    return {
      tokenConfigured: true,
      authenticatedUser,
      repoExists: false,
      repoEmpty: true,
      repoHtmlUrl: "",
      defaultBranch: "main",
      git,
    };
  }

  const repoJson = (await repoRes.json()) as {
    html_url?: string;
    default_branch?: string;
    size?: number;
  };

  const commitsRes = await fetch(
    `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/commits?per_page=1`,
    { headers }
  );
  const repoEmpty = commitsRes.status === 409;

  return {
    tokenConfigured: true,
    authenticatedUser,
    repoExists: true,
    repoEmpty,
    repoHtmlUrl: repoJson.html_url || `https://github.com/${owner}/${repo}`,
    defaultBranch: repoJson.default_branch || "main",
    git,
  };
}

export async function createOrConnectGithubRepo(params: {
  mode: "create" | "connect";
  owner: string;
  repo: string;
  isPrivate: boolean;
  ipAddress?: string;
}) {
  const token = process.env.GITHUB_TOKEN?.trim();
  if (!token) {
    throw new Error(
      "GITHUB_TOKEN is not configured in server environment variables."
    );
  }

  const owner = sanitizeText(params.owner, 60) || "badcap67";
  const repo = sanitizeText(params.repo, 80) || "k-praveen-ece-portfolio";
  const headers = {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "k-praveen-portfolio-cms",
  };

  const currentInfo = await inspectGithubConnection(owner, repo);

  if (params.mode === "create") {
    if (currentInfo.repoExists) {
      throw new Error(
        `Repository ${owner}/${repo} already exists on GitHub. Choose "Connect Existing Repo" or pick a different repository name.`
      );
    }

    const createRes = await fetch("https://api.github.com/user/repos", {
      method: "POST",
      headers,
      body: JSON.stringify({
        name: repo,
        private: params.isPrivate,
        description:
          "K PRAVEEN — Electronics and Communication Engineering Portfolio & Owner CMS",
        auto_init: false,
      }),
    });

    if (!createRes.ok) {
      const errBody = (await createRes.json().catch(() => ({}))) as {
        message?: string;
      };
      throw new Error(
        errBody.message || `GitHub API returned ${createRes.status} creating repository.`
      );
    }
  } else {
    if (!currentInfo.repoExists) {
      throw new Error(`Repository ${owner}/${repo} was not found on GitHub.`);
    }
    if (!currentInfo.repoEmpty) {
      throw new Error(
        `Repository ${owner}/${repo} already contains commits. To prevent overwriting existing work, please inspect the repository on GitHub or create a fresh repository name.`
      );
    }
  }

  const portfolio = await readPortfolioData({ includeDrafts: true });
  await ensureGitInitialized(
    portfolio.profile.name,
    portfolio.contact.academicEmail
  );

  const remoteUrl = `https://github.com/${owner}/${repo}.git`;
  const existingRemote = await runGit(["remote", "get-url", "origin"]).catch(
    () => ({ stdout: "" })
  );
  if (existingRemote.stdout.trim()) {
    await runGit(["remote", "set-url", "origin", remoteUrl]);
  } else {
    await runGit(["remote", "add", "origin", remoteUrl]);
  }

  await updateSiteSettingsRecord(
    { githubOwner: owner, githubRepo: repo },
    params.ipAddress
  );

  return inspectGithubConnection(owner, repo);
}

export async function syncAndPushToGithub(params: {
  owner: string;
  repo: string;
  commitMessage?: string;
  ipAddress?: string;
}) {
  const token = process.env.GITHUB_TOKEN?.trim();
  if (!token) {
    throw new Error(
      "GITHUB_TOKEN is not configured. Add GITHUB_TOKEN in .env.local to push source code."
    );
  }

  const portfolio = await readPortfolioData({ includeDrafts: true });
  await ensureGitInitialized(
    portfolio.profile.name,
    portfolio.contact.academicEmail
  );

  // Stage safe source files (respects .gitignore excluding .env*, .data/, node_modules/, .next/)
  await runGit(["add", "-A"]);

  // Secret pre-flight verification on staged files
  const stagedOut = await runGit(["diff", "--cached", "--name-only"]);
  const stagedFiles = stagedOut.stdout
    .split(/\r?\n/)
    .map((f) => f.trim())
    .filter(Boolean);
  const blocked = stagedFiles.filter((f) =>
    FORBIDDEN_TRACKED_PATTERNS.some((rx) => rx.test(f))
  );
  if (blocked.length > 0) {
    await runGit(["reset", "HEAD", "--", ...blocked]).catch(() => {});
    throw new Error(
      `Security gate blocked staging sensitive files: ${blocked.join(", ")}`
    );
  }

  if (stagedFiles.length > 0) {
    const message =
      sanitizeText(params.commitMessage, 120) ||
      `Sync portfolio source (${new Date().toISOString().slice(0, 10)})`;
    await runGit(["commit", "-m", message]);
  }

  const owner = sanitizeText(params.owner, 60) || "badcap67";
  const repo = sanitizeText(params.repo, 80) || "k-praveen-ece-portfolio";
  const remoteUrl = `https://github.com/${owner}/${repo}.git`;

  const existingRemote = await runGit(["remote", "get-url", "origin"]).catch(
    () => ({ stdout: "" })
  );
  if (existingRemote.stdout.trim()) {
    await runGit(["remote", "set-url", "origin", remoteUrl]);
  } else {
    await runGit(["remote", "add", "origin", remoteUrl]);
  }

  // Pass token ephemerally via HTTP header argument so token is NEVER stored in .git/config
  const basicAuth = Buffer.from(`x-access-token:${token}`, "utf8").toString(
    "base64"
  );
  await runGit([
    "-c",
    `http.https://github.com/.extraheader=AUTHORIZATION: basic ${basicAuth}`,
    "push",
    "-u",
    "origin",
    "main",
  ]);

  const headSha = (
    await runGit(["rev-parse", "--short", "HEAD"]).catch(() => ({ stdout: "" }))
  ).stdout.trim();

  await updateSiteSettingsRecord(
    {
      githubOwner: owner,
      githubRepo: repo,
      lastGithubSyncAt: new Date(),
      lastGithubCommitSha: headSha,
    },
    params.ipAddress
  );

  await recordAdminAudit({
    action: "GITHUB_PUSH",
    entityType: "Repository",
    entityId: `${owner}/${repo}`,
    summary: `Pushed source commit ${headSha} to https://github.com/${owner}/${repo}`,
    ipAddress: params.ipAddress,
  });

  return inspectGithubConnection(owner, repo);
}
