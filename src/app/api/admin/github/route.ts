import { NextResponse, type NextRequest } from "next/server";
import {
  createOrConnectGithubRepo,
  ensureGitInitialized,
  inspectGithubConnection,
  syncAndPushToGithub,
} from "@/lib/githubIntegration";
import { readPortfolioData, sanitizeText } from "@/lib/portfolioStore";
import { getClientIp } from "@/lib/rateLimit";
import { getAdminSessionFromRequest, verifySameOrigin } from "@/lib/serverAuth";

export async function GET(request: NextRequest) {
  const admin = await getAdminSessionFromRequest(request);
  if (!admin) {
    return NextResponse.json(
      { error: "Owner administrative authorization required." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const data = await readPortfolioData({ includeDrafts: true });
  const owner =
    sanitizeText(request.nextUrl.searchParams.get("owner"), 60) ||
    data.siteSettings.githubOwner ||
    "badcap67";
  const repo =
    sanitizeText(request.nextUrl.searchParams.get("repo"), 80) ||
    data.siteSettings.githubRepo ||
    "k-praveen-ece-portfolio";

  const status = await inspectGithubConnection(owner, repo);
  return NextResponse.json(status, {
    status: 200,
    headers: { "Cache-Control": "private, no-store" },
  });
}

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }
  const admin = await getAdminSessionFromRequest(request);
  if (!admin) {
    return NextResponse.json(
      { error: "Owner administrative authorization required." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    action?: string;
    owner?: string;
    repo?: string;
    isPrivate?: boolean;
    commitMessage?: string;
  };

  const data = await readPortfolioData({ includeDrafts: true });
  const owner =
    sanitizeText(body.owner, 60) || data.siteSettings.githubOwner || "badcap67";
  const repo =
    sanitizeText(body.repo, 80) ||
    data.siteSettings.githubRepo ||
    "k-praveen-ece-portfolio";
  const ip = getClientIp(request);

  try {
    if (body.action === "init_git") {
      await ensureGitInitialized(
        data.profile.name,
        data.contact.academicEmail
      );
      const status = await inspectGithubConnection(owner, repo);
      return NextResponse.json(status, {
        status: 200,
        headers: { "Cache-Control": "private, no-store" },
      });
    }

    if (body.action === "create_repo" || body.action === "connect_repo") {
      const status = await createOrConnectGithubRepo({
        mode: body.action === "create_repo" ? "create" : "connect",
        owner,
        repo,
        isPrivate: Boolean(body.isPrivate),
        ipAddress: ip,
      });
      return NextResponse.json(status, {
        status: 200,
        headers: { "Cache-Control": "private, no-store" },
      });
    }

    if (body.action === "sync_push") {
      const status = await syncAndPushToGithub({
        owner,
        repo,
        commitMessage: body.commitMessage,
        ipAddress: ip,
      });
      return NextResponse.json(status, {
        status: 200,
        headers: { "Cache-Control": "private, no-store" },
      });
    }

    return NextResponse.json({ error: "Unsupported GitHub action." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "GitHub integration action failed.",
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }
}
