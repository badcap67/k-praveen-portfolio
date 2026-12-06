import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { PublishStatus } from "@prisma/client";
import { DEFAULT_PORTFOLIO_DATA, groupSkillsByCategory } from "@/data/defaultPortfolio";
import type {
  AchievementItem,
  AdminAuditLogItem,
  CertificationItem,
  JourneyMilestone,
  OtherProfileLink,
  PortfolioData,
  ProjectItem,
  ProjectSceneType,
  PublishVisibility,
  ResearchInterestItem,
  SkillItem,
  SkillStage,
} from "@/types/portfolio";
import {
  getActiveObjectStorageMode,
  removeStoredAssetByUrl,
  type StoredAssetResult,
} from "./objectStorage";
import { getPrisma } from "./prisma";
import { clearPrismaUploadsOnCert, readFromPrisma } from "./prismaStore";

let resolvedDataDir: string | null = null;

export async function getStorageDir(): Promise<string> {
  if (resolvedDataDir) return resolvedDataDir;
  const primaryDir = path.join(process.cwd(), ".data");
  try {
    await fs.mkdir(path.join(primaryDir, "uploads"), { recursive: true });
    resolvedDataDir = primaryDir;
    return primaryDir;
  } catch {
    const fallbackDir = path.join(os.tmpdir(), "ece-portfolio-data");
    await fs.mkdir(path.join(fallbackDir, "uploads"), { recursive: true });
    resolvedDataDir = fallbackDir;
    return fallbackDir;
  }
}

export function sanitizeText(value: unknown, maxLength = 500): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

export function sanitizeStringArray(value: unknown, maxItems = 25): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => sanitizeText(item, 220))
      .filter(Boolean)
      .slice(0, maxItems);
  }
  if (typeof value === "string") {
    return value
      .split(/[\n,]/)
      .map((item) => item.trim().slice(0, 220))
      .filter(Boolean)
      .slice(0, maxItems);
  }
  return [];
}

export function sanitizeSafeUrl(value: unknown, allowMailto = false): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim().slice(0, 500);
  if (!trimmed) return "";
  if (trimmed.startsWith("/api/uploads/")) return trimmed;
  if (allowMailto && /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 72) || `item-${Date.now()}`
  );
}

function cloneDefaultData(): PortfolioData {
  return JSON.parse(JSON.stringify(DEFAULT_PORTFOLIO_DATA)) as PortfolioData;
}

async function readLocalDb(): Promise<PortfolioData> {
  const dir = await getStorageDir();
  const filePath = path.join(dir, "portfolio-v2.json");

  // Clean up deprecated v1 store file if present so stale [YOUR NAME] never lingers
  await fs.unlink(path.join(dir, "portfolio.json")).catch(() => {});

  try {
    const raw = await fs.readFile(filePath, "utf8");
    const parsed = JSON.parse(raw) as Partial<PortfolioData>;
    const defaults = cloneDefaultData();
    const skillsFlat = Array.isArray(parsed.skillsFlat)
      ? parsed.skillsFlat
      : defaults.skillsFlat;

    return {
      ...defaults,
      ...parsed,
      profile: { ...defaults.profile, ...(parsed.profile ?? {}) },
      education: { ...defaults.education, ...(parsed.education ?? {}) },
      contact: {
        ...defaults.contact,
        ...(parsed.contact ?? {}),
        otherProfiles: Array.isArray(parsed.contact?.otherProfiles)
          ? parsed.contact.otherProfiles
          : defaults.contact.otherProfiles,
      },
      certifications: Array.isArray(parsed.certifications)
        ? parsed.certifications
        : defaults.certifications,
      skillsFlat,
      skills: groupSkillsByCategory(skillsFlat),
      projects: Array.isArray(parsed.projects)
        ? parsed.projects
        : defaults.projects,
      achievements: Array.isArray(parsed.achievements)
        ? parsed.achievements
        : defaults.achievements,
      researchInterests: Array.isArray(parsed.researchInterests)
        ? parsed.researchInterests
        : defaults.researchInterests,
      journey: Array.isArray(parsed.journey) ? parsed.journey : defaults.journey,
      siteSettings: {
        ...defaults.siteSettings,
        ...(parsed.siteSettings ?? {}),
      },
      auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
      storageInfo: {
        databaseEngine: "local-json",
        objectStorage: getActiveObjectStorageMode(),
      },
      updatedAt: parsed.updatedAt || defaults.updatedAt,
    };
  } catch {
    const initial = cloneDefaultData();
    initial.auditLogs = [];
    initial.storageInfo = {
      databaseEngine: "local-json",
      objectStorage: getActiveObjectStorageMode(),
    };
    await writeLocalDb(initial).catch(() => {});
    return initial;
  }
}

async function writeLocalDb(data: PortfolioData): Promise<PortfolioData> {
  const dir = await getStorageDir();
  const filePath = path.join(dir, "portfolio-v2.json");
  const normalized: PortfolioData = {
    ...data,
    skills: groupSkillsByCategory(data.skillsFlat),
    storageInfo: {
      databaseEngine: "local-json",
      objectStorage: getActiveObjectStorageMode(),
    },
    updatedAt: new Date().toISOString(),
  };
  await fs.writeFile(filePath, JSON.stringify(normalized, null, 2), "utf8");
  return normalized;
}

function filterPublishedOnly(data: PortfolioData): PortfolioData {
  const publishedSkills = data.skillsFlat.filter(
    (s) => s.visibility === "PUBLISHED"
  );
  return {
    ...data,
    certifications: data.certifications.filter(
      (c) => c.visibility === "PUBLISHED"
    ),
    projects: data.projects.filter((p) => p.visibility === "PUBLISHED"),
    achievements: data.achievements.filter(
      (a) => a.visibility === "PUBLISHED"
    ),
    skillsFlat: publishedSkills,
    skills: groupSkillsByCategory(publishedSkills),
    researchInterests: data.researchInterests.filter(
      (r) => r.visibility === "PUBLISHED"
    ),
    journey: data.journey.filter((j) => j.visibility === "PUBLISHED"),
    auditLogs: undefined,
  };
}

export async function readPortfolioData(options?: {
  includeDrafts?: boolean;
}): Promise<PortfolioData> {
  const includeDrafts = Boolean(options?.includeDrafts);
  const prisma = getPrisma();
  if (prisma) {
    return readFromPrisma(prisma, includeDrafts);
  }
  const local = await readLocalDb();
  return includeDrafts ? local : filterPublishedOnly(local);
}

export async function recordAdminAudit(params: {
  action: string;
  entityType: string;
  entityId?: string;
  summary: string;
  ipAddress?: string;
}): Promise<void> {
  const prisma = getPrisma();
  if (prisma) {
    await prisma.adminAuditLog
      .create({
        data: {
          action: sanitizeText(params.action, 60),
          entityType: sanitizeText(params.entityType, 60),
          entityId: sanitizeText(params.entityId ?? "", 80),
          summary: sanitizeText(params.summary, 300),
          ipAddress: sanitizeText(params.ipAddress ?? "", 80),
        },
      })
      .catch(() => {});
    return;
  }

  const local = await readLocalDb();
  const entry: AdminAuditLogItem = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    action: sanitizeText(params.action, 60),
    entityType: sanitizeText(params.entityType, 60),
    entityId: sanitizeText(params.entityId ?? "", 80),
    summary: sanitizeText(params.summary, 300),
    ipAddress: sanitizeText(params.ipAddress ?? "", 80),
    createdAt: new Date().toISOString(),
  };
  local.auditLogs = [entry, ...(local.auditLogs ?? [])].slice(0, 50);
  await writeLocalDb(local);
}

export async function updateProfileSection(
  patch: Record<string, unknown>,
  ipAddress?: string
): Promise<PortfolioData> {
  const current = await readPortfolioData({ includeDrafts: true });
  const p = (patch.profile as Record<string, unknown>) || patch;
  const c = (patch.contact as Record<string, unknown>) || patch;

  const nextProfile = {
    name: sanitizeText(p.name, 100) || current.profile.name,
    role: sanitizeText(p.role, 140) || current.profile.role,
    institution: sanitizeText(p.institution, 180) || current.profile.institution,
    location: sanitizeText(p.location, 140) || current.profile.location,
    headline: sanitizeText(p.headline, 160) || current.profile.headline,
    supportingDescription:
      sanitizeText(p.supportingDescription, 360) ||
      current.profile.supportingDescription,
    aboutTitle: sanitizeText(p.aboutTitle, 160) || current.profile.aboutTitle,
    aboutSummary:
      sanitizeText(p.aboutSummary, 1500) || current.profile.aboutSummary,
    aboutHighlights:
      "aboutHighlights" in p
        ? sanitizeStringArray(p.aboutHighlights, 12)
        : current.profile.aboutHighlights,
  };

  const validEmail = (val: unknown, fallback: string) => {
    if (val === undefined) return fallback;
    const str = sanitizeText(val, 160);
    return !str ? "" : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str) ? str : fallback;
  };

  const nextOtherProfiles: OtherProfileLink[] = Array.isArray(c.otherProfiles)
    ? c.otherProfiles
        .slice(0, 10)
        .map((item, idx): OtherProfileLink | null => {
          if (!item || typeof item !== "object") return null;
          const r = item as Record<string, unknown>;
          const label = sanitizeText(r.label, 60);
          const url = sanitizeSafeUrl(r.url);
          if (!label || !url) return null;
          return {
            id: sanitizeText(r.id, 40) || `prof-${idx + 1}`,
            label,
            url,
          };
        })
        .filter((x): x is OtherProfileLink => Boolean(x))
    : current.contact.otherProfiles;

  const nextContact = {
    academicEmail: validEmail(c.academicEmail, current.contact.academicEmail),
    professionalEmail: validEmail(
      c.professionalEmail,
      current.contact.professionalEmail
    ),
    linkedin:
      "linkedin" in c ? sanitizeSafeUrl(c.linkedin) : current.contact.linkedin,
    github: "github" in c ? sanitizeSafeUrl(c.github) : current.contact.github,
    otherProfiles: nextOtherProfiles,
  };

  const prisma = getPrisma();
  if (prisma) {
    await prisma.profile.upsert({
      where: { id: "primary" },
      update: {
        fullName: nextProfile.name,
        role: nextProfile.role,
        institution: nextProfile.institution,
        location: nextProfile.location,
        headline: nextProfile.headline,
        supportingDescription: nextProfile.supportingDescription,
        aboutTitle: nextProfile.aboutTitle,
        aboutSummary: nextProfile.aboutSummary,
        aboutHighlights: nextProfile.aboutHighlights,
        academicEmail: nextContact.academicEmail,
        professionalEmail: nextContact.professionalEmail,
        linkedinUrl: nextContact.linkedin,
        githubUrl: nextContact.github,
        otherProfiles: JSON.parse(JSON.stringify(nextContact.otherProfiles)),
      },
      create: {
        id: "primary",
        fullName: nextProfile.name,
        role: nextProfile.role,
        institution: nextProfile.institution,
        location: nextProfile.location,
        headline: nextProfile.headline,
        supportingDescription: nextProfile.supportingDescription,
        aboutTitle: nextProfile.aboutTitle,
        aboutSummary: nextProfile.aboutSummary,
        aboutHighlights: nextProfile.aboutHighlights,
        academicEmail: nextContact.academicEmail,
        professionalEmail: nextContact.professionalEmail,
        linkedinUrl: nextContact.linkedin,
        githubUrl: nextContact.github,
        otherProfiles: JSON.parse(JSON.stringify(nextContact.otherProfiles)),
      },
    });
  } else {
    current.profile = nextProfile;
    current.contact = { ...current.contact, ...nextContact };
    await writeLocalDb(current);
  }

  await recordAdminAudit({
    action: "UPDATE",
    entityType: "Profile",
    entityId: "primary",
    summary: `Updated profile & contact details for ${nextProfile.name}`,
    ipAddress,
  });

  return readPortfolioData({ includeDrafts: true });
}

export async function updateEducationSection(
  patch: Record<string, unknown>,
  ipAddress?: string
): Promise<PortfolioData> {
  const current = await readPortfolioData({ includeDrafts: true });
  const nextEdu = {
    institution:
      sanitizeText(patch.institution, 180) || current.education.institution,
    location: sanitizeText(patch.location, 140) || current.education.location,
    degree: sanitizeText(patch.degree, 180) || current.education.degree,
    yearLevel: sanitizeText(patch.yearLevel, 80) || current.education.yearLevel,
    academicPeriod:
      "academicPeriod" in patch
        ? sanitizeText(patch.academicPeriod, 80)
        : current.education.academicPeriod,
    cgpa: "cgpa" in patch ? sanitizeText(patch.cgpa, 40) : current.education.cgpa,
    academicScoresNote:
      "academicScoresNote" in patch
        ? sanitizeText(patch.academicScoresNote, 300)
        : current.education.academicScoresNote,
  };

  const prisma = getPrisma();
  if (prisma) {
    await prisma.education.upsert({
      where: { id: "primary" },
      update: nextEdu,
      create: { id: "primary", ...nextEdu },
    });
  } else {
    current.education = nextEdu;
    await writeLocalDb(current);
  }

  await recordAdminAudit({
    action: "UPDATE",
    entityType: "Education",
    entityId: "primary",
    summary: `Updated academic standing (${nextEdu.yearLevel})`,
    ipAddress,
  });

  return readPortfolioData({ includeDrafts: true });
}

export async function upsertCertification(params: {
  id?: string;
  title: string;
  issuer: string;
  issueDate: string;
  expirationDate?: string;
  credentialId?: string;
  verificationUrl?: string;
  skillsAcquired?: string[];
  description?: string;
  category?: string;
  visibility?: PublishVisibility;
  uploadedAsset?: StoredAssetResult | null;
  ipAddress?: string;
}): Promise<{ portfolio: PortfolioData; certification: CertificationItem }> {
  const title = sanitizeText(params.title, 160);
  const issuer = sanitizeText(params.issuer, 140);
  if (!title || !issuer) {
    throw new Error("Certification Name and Issuing Organization are required.");
  }

  const visibility: PublishVisibility =
    params.visibility === "DRAFT" ? "DRAFT" : "PUBLISHED";
  const issueDate = sanitizeText(params.issueDate, 60);
  const expirationDate = sanitizeText(params.expirationDate ?? "", 60);
  const credentialId = sanitizeText(params.credentialId ?? "", 100);
  const verificationUrl = sanitizeSafeUrl(params.verificationUrl ?? "");
  const skillsAcquired = sanitizeStringArray(params.skillsAcquired ?? [], 20);
  const description = sanitizeText(params.description ?? "", 800);
  const category =
    sanitizeText(params.category ?? "", 80) || "Technical Certification";

  const prisma = getPrisma();
  let targetId = params.id ? sanitizeText(params.id, 64) : "";

  if (prisma) {
    if (targetId) {
      await prisma.certification.update({
        where: { id: targetId },
        data: {
          title,
          issuer,
          issueDate,
          expirationDate,
          credentialId,
          verificationUrl,
          skillsAcquired,
          description,
          category,
          visibility: visibility as PublishStatus,
        },
      });
    } else {
      const created = await prisma.certification.create({
        data: {
          title,
          issuer,
          issueDate,
          expirationDate,
          credentialId,
          verificationUrl,
          skillsAcquired,
          description,
          category,
          visibility: visibility as PublishStatus,
          sortOrder: 0,
        },
      });
      targetId = created.id;
    }

    if (params.uploadedAsset) {
      await clearPrismaUploadsOnCert(prisma, targetId);
      await prisma.certificateFile.create({
        data: {
          certificationId: targetId,
          assetId: params.uploadedAsset.id,
          filename: params.uploadedAsset.originalName,
          mimeType: params.uploadedAsset.mimeType,
          sizeBytes: params.uploadedAsset.sizeBytes,
        },
      });
    }
  } else {
    const local = await readLocalDb();
    const now = new Date().toISOString();
    const existing = targetId
      ? local.certifications.find((c) => c.id === targetId)
      : undefined;

    if (existing) {
      if (params.uploadedAsset && existing.fileUrl) {
        await removeStoredAssetByUrl(existing.fileUrl);
      }
      existing.title = title;
      existing.issuer = issuer;
      existing.issueDate = issueDate;
      existing.expirationDate = expirationDate;
      existing.credentialId = credentialId;
      existing.verificationUrl = verificationUrl;
      existing.skillsAcquired = skillsAcquired;
      existing.description = description;
      existing.category = category;
      existing.visibility = visibility;
      if (params.uploadedAsset) {
        existing.fileUrl = params.uploadedAsset.publicUrl;
        existing.fileName = params.uploadedAsset.originalName;
        existing.fileMimeType = params.uploadedAsset.mimeType;
        existing.fileSizeBytes = params.uploadedAsset.sizeBytes;
      }
      existing.updatedAt = now;
    } else {
      targetId = `cert-${Date.now()}`;
      local.certifications.unshift({
        id: targetId,
        title,
        issuer,
        issueDate,
        expirationDate,
        credentialId,
        verificationUrl,
        skillsAcquired,
        description,
        category,
        visibility,
        sortOrder: 0,
        fileUrl: params.uploadedAsset?.publicUrl || "",
        fileName: params.uploadedAsset?.originalName || "",
        fileMimeType: params.uploadedAsset?.mimeType || "",
        fileSizeBytes: params.uploadedAsset?.sizeBytes || 0,
        createdAt: now,
        updatedAt: now,
      });
    }
    await writeLocalDb(local);
  }

  await recordAdminAudit({
    action: params.id ? "UPDATE" : "CREATE",
    entityType: "Certification",
    entityId: targetId,
    summary: `${visibility === "PUBLISHED" ? "Published" : "Saved draft"} certification: ${title}`,
    ipAddress: params.ipAddress,
  });

  const portfolio = await readPortfolioData({ includeDrafts: true });
  const certification = portfolio.certifications.find((c) => c.id === targetId)!;
  return { portfolio, certification };
}

export async function removeCertification(
  id: string,
  ipAddress?: string
): Promise<PortfolioData> {
  const safeId = sanitizeText(id, 64);
  const prisma = getPrisma();
  let deletedTitle = safeId;

  if (prisma) {
    const existing = await prisma.certification.findUnique({
      where: { id: safeId },
    });
    if (!existing) throw new Error("Certification not found.");
    deletedTitle = existing.title;
    await clearPrismaUploadsOnCert(prisma, safeId);
    await prisma.certification.delete({ where: { id: safeId } });
  } else {
    const local = await readLocalDb();
    const existing = local.certifications.find((c) => c.id === safeId);
    if (!existing) throw new Error("Certification not found.");
    deletedTitle = existing.title;
    if (existing.fileUrl) {
      await removeStoredAssetByUrl(existing.fileUrl);
    }
    local.certifications = local.certifications.filter((c) => c.id !== safeId);
    await writeLocalDb(local);
  }

  await recordAdminAudit({
    action: "DELETE",
    entityType: "Certification",
    entityId: safeId,
    summary: `Deleted certification: ${deletedTitle}`,
    ipAddress,
  });

  return readPortfolioData({ includeDrafts: true });
}

export async function upsertProject(
  payload: Record<string, unknown>,
  ipAddress?: string
): Promise<PortfolioData> {
  const title = sanitizeText(payload.title, 160);
  const summary = sanitizeText(payload.summary, 800);
  if (!title || !summary) {
    throw new Error("Project title and description are required.");
  }

  const existingId = sanitizeText(payload.id, 64);
  const visibility: PublishVisibility =
    payload.visibility === "DRAFT" ? "DRAFT" : "PUBLISHED";
  const featured = Boolean(payload.featured ?? true);
  const validTones = new Set(["active", "prototype", "concept", "research"]);
  const toneRaw = sanitizeText(payload.statusTone, 30);
  const statusTone = validTones.has(toneRaw)
    ? (toneRaw as ProjectItem["statusTone"])
    : "prototype";
  const validScenes = new Set([
    "cap-gate",
    "smartfarm",
    "forestguard",
    "regenerative-switch",
    "esp32",
    "robotics",
    "pcb",
  ]);
  const sceneRaw = sanitizeText(payload.sceneType, 40);
  const sceneType = validScenes.has(sceneRaw)
    ? (sceneRaw as ProjectSceneType)
    : "esp32";

  const implementedFeatures = sanitizeStringArray(
    payload.implementedFeatures,
    20
  );
  const plannedFeatures = sanitizeStringArray(payload.plannedFeatures, 20);
  const current = await readPortfolioData({ includeDrafts: true });
  const existing = existingId
    ? current.projects.find((p) => p.id === existingId)
    : undefined;

  let slug = existing?.slug || slugify(sanitizeText(payload.slug, 80) || title);
  if (!existing && current.projects.some((p) => p.slug === slug)) {
    slug = `${slug}-${Date.now().toString().slice(-4)}`;
  }

  const nextProject: ProjectItem = {
    id: existing?.id || `proj-${Date.now()}`,
    slug,
    number:
      sanitizeText(payload.number, 8) ||
      existing?.number ||
      String(current.projects.length + 1).padStart(2, "0"),
    title,
    shortTitle:
      sanitizeText(payload.shortTitle, 60) ||
      existing?.shortTitle ||
      title.slice(0, 28),
    subtitle: sanitizeText(payload.subtitle, 160) || "Engineering Project",
    category: sanitizeText(payload.category, 80) || "Hardware & Software",
    status: sanitizeText(payload.status, 100) || "Prototype",
    statusTone,
    achievementBadge: sanitizeText(payload.achievementBadge, 140),
    sceneType,
    summary,
    problemStatement:
      sanitizeText(payload.problemStatement, 800) || "Problem framing documented.",
    solution:
      sanitizeText(payload.solution, 800) || "Engineering solution documented.",
    hardware: sanitizeStringArray(payload.hardware, 20),
    software: sanitizeStringArray(payload.software, 20),
    technologies: sanitizeStringArray(payload.technologies, 25),
    myContribution: sanitizeStringArray(payload.myContribution, 15),
    implementedFeatures,
    plannedFeatures,
    researchTopics: sanitizeStringArray(payload.researchTopics, 15),
    researchNote: sanitizeText(payload.researchNote, 400),
    thumbnailUrl: sanitizeSafeUrl(payload.thumbnailUrl),
    screenshots: Array.isArray(payload.screenshots)
      ? payload.screenshots
          .map((u) => sanitizeSafeUrl(u))
          .filter(Boolean)
          .slice(0, 12)
      : existing?.screenshots || [],
    demoVideoUrl: sanitizeSafeUrl(payload.demoVideoUrl),
    githubUrl: sanitizeSafeUrl(payload.githubUrl),
    liveDemoUrl: sanitizeSafeUrl(payload.liveDemoUrl),
    featured,
    visibility,
    sortOrder: existing?.sortOrder ?? current.projects.length + 1,
  };

  const prisma = getPrisma();
  if (prisma) {
    if (existing) {
      await prisma.projectFeature.deleteMany({ where: { projectId: existing.id } });
      await prisma.project.update({
        where: { id: existing.id },
        data: {
          title: nextProject.title,
          shortTitle: nextProject.shortTitle,
          subtitle: nextProject.subtitle,
          category: nextProject.category,
          statusLabel: nextProject.status,
          statusTone: nextProject.statusTone,
          achievementBadge: nextProject.achievementBadge,
          sceneType: nextProject.sceneType,
          summary: nextProject.summary,
          problemStatement: nextProject.problemStatement,
          solution: nextProject.solution,
          hardware: nextProject.hardware,
          software: nextProject.software,
          technologies: nextProject.technologies,
          myContribution: nextProject.myContribution,
          thumbnailUrl: nextProject.thumbnailUrl,
          screenshots: nextProject.screenshots,
          demoVideoUrl: nextProject.demoVideoUrl,
          githubUrl: nextProject.githubUrl,
          liveDemoUrl: nextProject.liveDemoUrl,
          researchTopics: nextProject.researchTopics,
          researchNote: nextProject.researchNote,
          featured: nextProject.featured,
          visibility: nextProject.visibility as PublishStatus,
          features: {
            create: [
              ...implementedFeatures.map((text, idx) => ({
                kind: "IMPLEMENTED",
                text,
                sortOrder: idx + 1,
              })),
              ...plannedFeatures.map((text, idx) => ({
                kind: "PLANNED",
                text,
                sortOrder: idx + 1,
              })),
            ],
          },
        },
      });
    } else {
      await prisma.project.create({
        data: {
          slug: nextProject.slug,
          number: nextProject.number,
          title: nextProject.title,
          shortTitle: nextProject.shortTitle,
          subtitle: nextProject.subtitle,
          category: nextProject.category,
          statusLabel: nextProject.status,
          statusTone: nextProject.statusTone,
          achievementBadge: nextProject.achievementBadge,
          sceneType: nextProject.sceneType,
          summary: nextProject.summary,
          problemStatement: nextProject.problemStatement,
          solution: nextProject.solution,
          hardware: nextProject.hardware,
          software: nextProject.software,
          technologies: nextProject.technologies,
          myContribution: nextProject.myContribution,
          thumbnailUrl: nextProject.thumbnailUrl,
          screenshots: nextProject.screenshots,
          demoVideoUrl: nextProject.demoVideoUrl,
          githubUrl: nextProject.githubUrl,
          liveDemoUrl: nextProject.liveDemoUrl,
          researchTopics: nextProject.researchTopics,
          researchNote: nextProject.researchNote,
          featured: nextProject.featured,
          visibility: nextProject.visibility as PublishStatus,
          sortOrder: nextProject.sortOrder,
          features: {
            create: [
              ...implementedFeatures.map((text, idx) => ({
                kind: "IMPLEMENTED",
                text,
                sortOrder: idx + 1,
              })),
              ...plannedFeatures.map((text, idx) => ({
                kind: "PLANNED",
                text,
                sortOrder: idx + 1,
              })),
            ],
          },
        },
      });
    }
  } else {
    const idx = current.projects.findIndex((p) => p.id === nextProject.id);
    if (idx >= 0) {
      current.projects[idx] = nextProject;
    } else {
      current.projects.push(nextProject);
    }
    await writeLocalDb(current);
  }

  await recordAdminAudit({
    action: existing ? "UPDATE" : "CREATE",
    entityType: "Project",
    entityId: nextProject.slug,
    summary: `${visibility === "PUBLISHED" ? "Published" : "Saved draft"} project: ${nextProject.title}`,
    ipAddress,
  });

  return readPortfolioData({ includeDrafts: true });
}

export async function removeProject(
  id: string,
  ipAddress?: string
): Promise<PortfolioData> {
  const safeId = sanitizeText(id, 64);
  const prisma = getPrisma();
  let deletedTitle = safeId;

  if (prisma) {
    const existing = await prisma.project.findUnique({ where: { id: safeId } });
    if (!existing) throw new Error("Project not found.");
    deletedTitle = existing.title;
    if (existing.thumbnailUrl) await removeStoredAssetByUrl(existing.thumbnailUrl);
    if (existing.demoVideoUrl) await removeStoredAssetByUrl(existing.demoVideoUrl);
    for (const s of existing.screenshots) {
      await removeStoredAssetByUrl(s);
    }
    await prisma.project.delete({ where: { id: safeId } });
  } else {
    const local = await readLocalDb();
    const existing = local.projects.find((p) => p.id === safeId);
    if (!existing) throw new Error("Project not found.");
    deletedTitle = existing.title;
    if (existing.thumbnailUrl) await removeStoredAssetByUrl(existing.thumbnailUrl);
    if (existing.demoVideoUrl) await removeStoredAssetByUrl(existing.demoVideoUrl);
    for (const s of existing.screenshots) {
      await removeStoredAssetByUrl(s);
    }
    local.projects = local.projects.filter((p) => p.id !== safeId);
    await writeLocalDb(local);
  }

  await recordAdminAudit({
    action: "DELETE",
    entityType: "Project",
    entityId: safeId,
    summary: `Deleted project: ${deletedTitle}`,
    ipAddress,
  });

  return readPortfolioData({ includeDrafts: true });
}

export async function upsertAchievement(params: {
  id?: string;
  title: string;
  organization?: string;
  eventName?: string;
  category?: string;
  summary: string;
  positionPrize?: string;
  date?: string;
  visibility?: PublishVisibility;
  uploadedAsset?: StoredAssetResult | null;
  ipAddress?: string;
}): Promise<PortfolioData> {
  const title = sanitizeText(params.title, 160);
  const summary = sanitizeText(params.summary, 600);
  if (!title || !summary) {
    throw new Error("Achievement title and description are required.");
  }

  const visibility: PublishVisibility =
    params.visibility === "DRAFT" ? "DRAFT" : "PUBLISHED";
  const positionPrize = sanitizeText(params.positionPrize ?? "", 80);
  const verifiedHighlight = positionPrize
    ? `Verified Achievement — ${positionPrize}`
    : "Verified Recognition";

  const current = await readPortfolioData({ includeDrafts: true });
  const existing = params.id
    ? current.achievements.find((a) => a.id === params.id)
    : undefined;

  const targetId = existing?.id || `ach-${Date.now()}`;
  const prisma = getPrisma();

  if (prisma) {
    const proofUrl = params.uploadedAsset
      ? params.uploadedAsset.publicUrl
      : existing?.certificateUrl || "";
    const proofFilename = params.uploadedAsset
      ? params.uploadedAsset.originalName
      : existing?.certificateFilename || "";
    const proofMimeType = params.uploadedAsset
      ? params.uploadedAsset.mimeType
      : existing?.certificateMimeType || "";

    if (params.uploadedAsset && existing?.certificateUrl) {
      await removeStoredAssetByUrl(existing.certificateUrl);
    }

    if (existing) {
      await prisma.achievement.update({
        where: { id: existing.id },
        data: {
          title,
          organization: sanitizeText(params.organization ?? "", 120),
          eventName: sanitizeText(params.eventName ?? "", 120),
          category: sanitizeText(params.category ?? "", 80) || existing.category,
          description: summary,
          positionPrize,
          dateLabel: sanitizeText(params.date ?? "", 60),
          verifiedHighlight,
          proofAssetId: params.uploadedAsset?.id || "",
          proofUrl,
          proofFilename,
          proofMimeType,
          visibility: visibility as PublishStatus,
        },
      });
    } else {
      await prisma.achievement.create({
        data: {
          title,
          organization: sanitizeText(params.organization ?? "", 120),
          eventName: sanitizeText(params.eventName ?? "", 120),
          category:
            sanitizeText(params.category ?? "", 80) || "Engineering Milestone",
          description: summary,
          positionPrize,
          dateLabel: sanitizeText(params.date ?? "", 60),
          verifiedHighlight,
          proofAssetId: params.uploadedAsset?.id || "",
          proofUrl,
          proofFilename,
          proofMimeType,
          visibility: visibility as PublishStatus,
          sortOrder: 0,
        },
      });
    }
  } else {
    if (params.uploadedAsset && existing?.certificateUrl) {
      await removeStoredAssetByUrl(existing.certificateUrl);
    }
    const nextAch: AchievementItem = {
      id: targetId,
      title,
      organization: sanitizeText(params.organization ?? "", 120),
      eventName: sanitizeText(params.eventName ?? "", 120),
      category:
        sanitizeText(params.category ?? "", 80) ||
        existing?.category ||
        "Engineering Milestone",
      summary,
      positionPrize,
      date: sanitizeText(params.date ?? "", 60),
      verifiedHighlight,
      certificateUrl:
        params.uploadedAsset?.publicUrl || existing?.certificateUrl || "",
      certificateFilename:
        params.uploadedAsset?.originalName ||
        existing?.certificateFilename ||
        "",
      certificateMimeType:
        params.uploadedAsset?.mimeType || existing?.certificateMimeType || "",
      visibility,
      sortOrder: existing?.sortOrder ?? 0,
    };

    if (existing) {
      const idx = current.achievements.findIndex((a) => a.id === existing.id);
      current.achievements[idx] = nextAch;
    } else {
      current.achievements.unshift(nextAch);
    }
    await writeLocalDb(current);
  }

  await recordAdminAudit({
    action: existing ? "UPDATE" : "CREATE",
    entityType: "Achievement",
    entityId: targetId,
    summary: `${visibility === "PUBLISHED" ? "Published" : "Saved draft"} achievement: ${title}`,
    ipAddress: params.ipAddress,
  });

  return readPortfolioData({ includeDrafts: true });
}

export async function removeAchievement(
  id: string,
  ipAddress?: string
): Promise<PortfolioData> {
  const safeId = sanitizeText(id, 64);
  const prisma = getPrisma();
  let deletedTitle = safeId;

  if (prisma) {
    const existing = await prisma.achievement.findUnique({ where: { id: safeId } });
    if (!existing) throw new Error("Achievement not found.");
    deletedTitle = existing.title;
    if (existing.proofUrl) await removeStoredAssetByUrl(existing.proofUrl);
    await prisma.achievement.delete({ where: { id: safeId } });
  } else {
    const local = await readLocalDb();
    const existing = local.achievements.find((a) => a.id === safeId);
    if (!existing) throw new Error("Achievement not found.");
    deletedTitle = existing.title;
    if (existing.certificateUrl) await removeStoredAssetByUrl(existing.certificateUrl);
    local.achievements = local.achievements.filter((a) => a.id !== safeId);
    await writeLocalDb(local);
  }

  await recordAdminAudit({
    action: "DELETE",
    entityType: "Achievement",
    entityId: safeId,
    summary: `Deleted achievement: ${deletedTitle}`,
    ipAddress,
  });

  return readPortfolioData({ includeDrafts: true });
}

export async function upsertSkillItem(
  payload: Record<string, unknown>,
  ipAddress?: string
): Promise<PortfolioData> {
  const name = sanitizeText(payload.name, 80);
  if (!name) throw new Error("Skill name is required.");

  const CATEGORY_DEFAULTS: Record<
    string,
    { title: string; subtitle: string; accent: "blue" | "red" | "silver" }
  > = {
    electronics: {
      title: "Electronics & Hardware",
      subtitle: "Embedded controllers, sensor interfacing, and circuit prototyping",
      accent: "blue",
    },
    programming: {
      title: "Programming & Development",
      subtitle: "Frontend interfaces, web systems, and core scripting",
      accent: "silver",
    },
    "ai-tech": {
      title: "AI & Intelligent Systems",
      subtitle: "Applied artificial intelligence and computational workflows",
      accent: "red",
    },
    tools: {
      title: "Engineering Tools",
      subtitle: "Development, simulation, and firmware flashing environments",
      accent: "blue",
    },
  };

  const categoryId = sanitizeText(payload.categoryId, 40) || "electronics";
  const catDefaults = CATEGORY_DEFAULTS[categoryId] ?? {
    title: sanitizeText(payload.categoryTitle, 80) || "Specialized Domain",
    subtitle:
      sanitizeText(payload.categorySubtitle, 140) || "Technical capabilities",
    accent: "blue" as const,
  };

  const validStages = new Set([
    "Core Foundation",
    "Active Prototyping",
    "Exploring & Learning",
    "Applied in Projects",
  ]);
  const stageRaw = sanitizeText(payload.stage, 40);
  const stage: SkillStage = validStages.has(stageRaw)
    ? (stageRaw as SkillStage)
    : "Exploring & Learning";
  const signalLevel = Math.min(
    4,
    Math.max(1, Number(payload.signalLevel) || 2)
  ) as 1 | 2 | 3 | 4;
  const visibility: PublishVisibility =
    payload.visibility === "DRAFT" ? "DRAFT" : "PUBLISHED";

  const current = await readPortfolioData({ includeDrafts: true });
  const existing = payload.id
    ? current.skillsFlat.find((s) => s.id === sanitizeText(payload.id, 64))
    : undefined;

  const targetId = existing?.id || `skill-${Date.now()}`;
  const prisma = getPrisma();

  if (prisma) {
    if (existing) {
      await prisma.skill.update({
        where: { id: existing.id },
        data: {
          categoryId,
          categoryTitle: catDefaults.title,
          categorySubtitle: catDefaults.subtitle,
          accent: catDefaults.accent,
          name,
          stage,
          signalLevel,
          note: sanitizeText(payload.note, 200),
          visibility: visibility as PublishStatus,
        },
      });
    } else {
      await prisma.skill.create({
        data: {
          categoryId,
          categoryTitle: catDefaults.title,
          categorySubtitle: catDefaults.subtitle,
          accent: catDefaults.accent,
          name,
          stage,
          signalLevel,
          note: sanitizeText(payload.note, 200),
          visibility: visibility as PublishStatus,
          sortOrder: current.skillsFlat.length + 1,
        },
      });
    }
  } else {
    const nextSkill: SkillItem = {
      id: targetId,
      categoryId,
      categoryTitle: catDefaults.title,
      categorySubtitle: catDefaults.subtitle,
      accent: catDefaults.accent,
      name,
      stage,
      signalLevel,
      note: sanitizeText(payload.note, 200),
      visibility,
      sortOrder: existing?.sortOrder ?? current.skillsFlat.length + 1,
    };
    if (existing) {
      const idx = current.skillsFlat.findIndex((s) => s.id === existing.id);
      current.skillsFlat[idx] = nextSkill;
    } else {
      current.skillsFlat.push(nextSkill);
    }
    await writeLocalDb(current);
  }

  await recordAdminAudit({
    action: existing ? "UPDATE" : "CREATE",
    entityType: "Skill",
    entityId: targetId,
    summary: `${existing ? "Updated" : "Added"} skill: ${name} (${stage})`,
    ipAddress,
  });

  return readPortfolioData({ includeDrafts: true });
}

export async function removeSkillItem(
  id: string,
  ipAddress?: string
): Promise<PortfolioData> {
  const safeId = sanitizeText(id, 64);
  const prisma = getPrisma();
  let deletedName = safeId;

  if (prisma) {
    const existing = await prisma.skill.findUnique({ where: { id: safeId } });
    if (!existing) throw new Error("Skill not found.");
    deletedName = existing.name;
    await prisma.skill.delete({ where: { id: safeId } });
  } else {
    const local = await readLocalDb();
    const existing = local.skillsFlat.find((s) => s.id === safeId);
    if (!existing) throw new Error("Skill not found.");
    deletedName = existing.name;
    local.skillsFlat = local.skillsFlat.filter((s) => s.id !== safeId);
    await writeLocalDb(local);
  }

  await recordAdminAudit({
    action: "DELETE",
    entityType: "Skill",
    entityId: safeId,
    summary: `Removed skill: ${deletedName}`,
    ipAddress,
  });

  return readPortfolioData({ includeDrafts: true });
}

export async function upsertResearchInterest(
  payload: Record<string, unknown>,
  ipAddress?: string
): Promise<PortfolioData> {
  const title = sanitizeText(payload.title, 160);
  const summary = sanitizeText(payload.summary, 800);
  if (!title || !summary) {
    throw new Error("Research title and summary are required.");
  }

  const visibility: PublishVisibility =
    payload.visibility === "DRAFT" ? "DRAFT" : "PUBLISHED";
  const topics = sanitizeStringArray(payload.topics, 20);
  const domain =
    sanitizeText(payload.domain, 140) || "Interdisciplinary Research";
  const statusNote =
    sanitizeText(payload.statusNote, 300) ||
    "Ongoing research interest — not a published paper.";

  const current = await readPortfolioData({ includeDrafts: true });
  const existing = payload.id
    ? current.researchInterests.find((r) => r.id === sanitizeText(payload.id, 64))
    : undefined;
  const slug = existing?.slug || slugify(title);
  const targetId = existing?.id || `res-${Date.now()}`;

  const prisma = getPrisma();
  if (prisma) {
    if (existing) {
      await prisma.researchInterest.update({
        where: { id: existing.id },
        data: {
          title,
          domain,
          summary,
          topics,
          statusNote,
          visibility: visibility as PublishStatus,
        },
      });
    } else {
      await prisma.researchInterest.create({
        data: {
          slug: `${slug}-${Date.now().toString().slice(-3)}`,
          title,
          domain,
          summary,
          topics,
          statusNote,
          visibility: visibility as PublishStatus,
          sortOrder: current.researchInterests.length + 1,
        },
      });
    }
  } else {
    const nextItem: ResearchInterestItem = {
      id: targetId,
      slug,
      title,
      domain,
      summary,
      topics,
      statusNote,
      visibility,
      sortOrder: existing?.sortOrder ?? current.researchInterests.length + 1,
    };
    if (existing) {
      const idx = current.researchInterests.findIndex((r) => r.id === existing.id);
      current.researchInterests[idx] = nextItem;
    } else {
      current.researchInterests.push(nextItem);
    }
    await writeLocalDb(current);
  }

  await recordAdminAudit({
    action: existing ? "UPDATE" : "CREATE",
    entityType: "ResearchInterest",
    entityId: targetId,
    summary: `${existing ? "Updated" : "Added"} research topic: ${title}`,
    ipAddress,
  });

  return readPortfolioData({ includeDrafts: true });
}

export async function removeResearchInterest(
  id: string,
  ipAddress?: string
): Promise<PortfolioData> {
  const safeId = sanitizeText(id, 64);
  const prisma = getPrisma();
  if (prisma) {
    await prisma.researchInterest.delete({ where: { id: safeId } });
  } else {
    const local = await readLocalDb();
    local.researchInterests = local.researchInterests.filter(
      (r) => r.id !== safeId
    );
    await writeLocalDb(local);
  }
  await recordAdminAudit({
    action: "DELETE",
    entityType: "ResearchInterest",
    entityId: safeId,
    summary: `Removed research interest ${safeId}`,
    ipAddress,
  });
  return readPortfolioData({ includeDrafts: true });
}

export async function upsertTimelineEvent(
  payload: Record<string, unknown>,
  ipAddress?: string
): Promise<PortfolioData> {
  const title = sanitizeText(payload.title, 120);
  const description = sanitizeText(payload.description, 500);
  if (!title || !description) {
    throw new Error("Milestone title and description are required.");
  }
  const period = sanitizeText(payload.period, 60) || "Milestone";
  const statusRaw = sanitizeText(payload.status, 20);
  const status = (
    ["completed", "active", "upcoming"].includes(statusRaw)
      ? statusRaw
      : "active"
  ) as JourneyMilestone["status"];
  const visibility: PublishVisibility =
    payload.visibility === "DRAFT" ? "DRAFT" : "PUBLISHED";

  const current = await readPortfolioData({ includeDrafts: true });
  const existing = payload.id
    ? current.journey.find((j) => j.id === sanitizeText(payload.id, 64))
    : undefined;
  const targetId = existing?.id || `step-${Date.now()}`;
  const phase =
    existing?.phase || String(current.journey.length + 1).padStart(2, "0");

  const prisma = getPrisma();
  if (prisma) {
    if (existing) {
      await prisma.timelineEvent.update({
        where: { id: existing.id },
        data: {
          title,
          description,
          period,
          status,
          visibility: visibility as PublishStatus,
        },
      });
    } else {
      await prisma.timelineEvent.create({
        data: {
          phase,
          title,
          description,
          period,
          status,
          visibility: visibility as PublishStatus,
          sortOrder: current.journey.length + 1,
        },
      });
    }
  } else {
    const nextItem: JourneyMilestone = {
      id: targetId,
      phase,
      title,
      description,
      period,
      status,
      visibility,
      sortOrder: existing?.sortOrder ?? current.journey.length + 1,
    };
    if (existing) {
      const idx = current.journey.findIndex((j) => j.id === existing.id);
      current.journey[idx] = nextItem;
    } else {
      current.journey.push(nextItem);
    }
    await writeLocalDb(current);
  }

  await recordAdminAudit({
    action: existing ? "UPDATE" : "CREATE",
    entityType: "TimelineEvent",
    entityId: targetId,
    summary: `${existing ? "Updated" : "Added"} learning milestone: ${title}`,
    ipAddress,
  });

  return readPortfolioData({ includeDrafts: true });
}

export async function removeTimelineEvent(
  id: string,
  ipAddress?: string
): Promise<PortfolioData> {
  const safeId = sanitizeText(id, 64);
  const prisma = getPrisma();
  if (prisma) {
    await prisma.timelineEvent.delete({ where: { id: safeId } });
  } else {
    const local = await readLocalDb();
    local.journey = local.journey
      .filter((j) => j.id !== safeId)
      .map((j, idx) => ({ ...j, phase: String(idx + 1).padStart(2, "0") }));
    await writeLocalDb(local);
  }
  await recordAdminAudit({
    action: "DELETE",
    entityType: "TimelineEvent",
    entityId: safeId,
    summary: `Removed learning milestone ${safeId}`,
    ipAddress,
  });
  return readPortfolioData({ includeDrafts: true });
}

export async function saveResumeAsset(
  uploaded: StoredAssetResult,
  ipAddress?: string
): Promise<PortfolioData> {
  const prisma = getPrisma();
  if (prisma) {
    const prev = await prisma.resumeFile.findMany({
      where: { isActive: true },
      include: { asset: true },
    });
    for (const item of prev) {
      await prisma.resumeFile.update({
        where: { id: item.id },
        data: { isActive: false },
      });
      if (item.asset?.publicUrl) {
        await removeStoredAssetByUrl(item.asset.publicUrl);
      }
    }
    await prisma.resumeFile.create({
      data: {
        assetId: uploaded.id,
        filename: uploaded.originalName,
        mimeType: uploaded.mimeType,
        sizeBytes: uploaded.sizeBytes,
        isActive: true,
      },
    });
  } else {
    const local = await readLocalDb();
    if (local.contact.resumeUrl) {
      await removeStoredAssetByUrl(local.contact.resumeUrl);
    }
    local.contact.resumeUrl = uploaded.publicUrl;
    local.contact.resumeFilename = uploaded.originalName;
    local.contact.resumeSizeBytes = uploaded.sizeBytes;
    await writeLocalDb(local);
  }

  await recordAdminAudit({
    action: "UPLOAD",
    entityType: "ResumeFile",
    entityId: uploaded.id,
    summary: `Uploaded resume PDF: ${uploaded.originalName}`,
    ipAddress,
  });

  return readPortfolioData({ includeDrafts: true });
}

export async function deleteResumeAsset(
  ipAddress?: string
): Promise<PortfolioData> {
  const prisma = getPrisma();
  if (prisma) {
    const active = await prisma.resumeFile.findMany({
      where: { isActive: true },
      include: { asset: true },
    });
    for (const item of active) {
      await prisma.resumeFile.delete({ where: { id: item.id } });
      if (item.asset?.publicUrl) {
        await removeStoredAssetByUrl(item.asset.publicUrl);
      }
    }
  } else {
    const local = await readLocalDb();
    if (local.contact.resumeUrl) {
      await removeStoredAssetByUrl(local.contact.resumeUrl);
    }
    local.contact.resumeUrl = "";
    local.contact.resumeFilename = "";
    local.contact.resumeSizeBytes = 0;
    await writeLocalDb(local);
  }

  await recordAdminAudit({
    action: "DELETE",
    entityType: "ResumeFile",
    entityId: "active",
    summary: "Removed active resume PDF",
    ipAddress,
  });

  return readPortfolioData({ includeDrafts: true });
}

export async function updateSiteSettingsRecord(
  patch: Partial<{
    siteTitle: string;
    githubOwner: string;
    githubRepo: string;
    lastGithubSyncAt: Date | string | null;
    lastGithubCommitSha: string;
  }>,
  ipAddress?: string
): Promise<PortfolioData> {
  const current = await readPortfolioData({ includeDrafts: true });
  const nextSettings = {
    siteTitle: sanitizeText(patch.siteTitle, 140) || current.siteSettings.siteTitle,
    githubOwner:
      sanitizeText(patch.githubOwner, 80) || current.siteSettings.githubOwner,
    githubRepo:
      sanitizeText(patch.githubRepo, 100) || current.siteSettings.githubRepo,
    lastGithubSyncAt:
      patch.lastGithubSyncAt !== undefined
        ? patch.lastGithubSyncAt
          ? new Date(patch.lastGithubSyncAt).toISOString()
          : null
        : current.siteSettings.lastGithubSyncAt,
    lastGithubCommitSha:
      patch.lastGithubCommitSha !== undefined
        ? sanitizeText(patch.lastGithubCommitSha, 64)
        : current.siteSettings.lastGithubCommitSha,
  };

  const prisma = getPrisma();
  if (prisma) {
    await prisma.siteSettings.upsert({
      where: { id: "primary" },
      update: {
        siteTitle: nextSettings.siteTitle,
        githubOwner: nextSettings.githubOwner,
        githubRepo: nextSettings.githubRepo,
        lastGithubSyncAt: nextSettings.lastGithubSyncAt
          ? new Date(nextSettings.lastGithubSyncAt)
          : null,
        lastGithubCommitSha: nextSettings.lastGithubCommitSha,
      },
      create: {
        id: "primary",
        siteTitle: nextSettings.siteTitle,
        githubOwner: nextSettings.githubOwner,
        githubRepo: nextSettings.githubRepo,
        lastGithubSyncAt: nextSettings.lastGithubSyncAt
          ? new Date(nextSettings.lastGithubSyncAt)
          : null,
        lastGithubCommitSha: nextSettings.lastGithubCommitSha,
      },
    });
  } else {
    current.siteSettings = nextSettings;
    await writeLocalDb(current);
  }

  await recordAdminAudit({
    action: "UPDATE",
    entityType: "SiteSettings",
    entityId: "primary",
    summary: `Updated website & GitHub settings (${nextSettings.githubOwner}/${nextSettings.githubRepo})`,
    ipAddress,
  });

  return readPortfolioData({ includeDrafts: true });
}

export async function isAssetPubliclyPublished(
  publicUrl: string
): Promise<boolean> {
  if (!publicUrl || !publicUrl.startsWith("/api/uploads/")) return false;
  const published = await readPortfolioData({ includeDrafts: false });

  if (published.contact.resumeUrl === publicUrl) return true;
  if (published.certifications.some((c) => c.fileUrl === publicUrl)) return true;
  if (published.achievements.some((a) => a.certificateUrl === publicUrl)) {
    return true;
  }
  if (
    published.projects.some(
      (p) =>
        p.thumbnailUrl === publicUrl ||
        p.demoVideoUrl === publicUrl ||
        p.screenshots.includes(publicUrl)
    )
  ) {
    return true;
  }
  return false;
}
