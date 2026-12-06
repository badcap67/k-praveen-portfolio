import { PublishStatus, type PrismaClient } from "@prisma/client";
import { DEFAULT_PORTFOLIO_DATA, groupSkillsByCategory } from "@/data/defaultPortfolio";
import type {
  AchievementItem,
  AdminAuditLogItem,
  CertificationItem,
  JourneyMilestone,
  PortfolioData,
  ProjectItem,
  ProjectSceneType,
  PublishVisibility,
  ResearchInterestItem,
  SkillItem,
  SkillStage,
} from "@/types/portfolio";
import { getActiveObjectStorageMode, removeStoredAssetByUrl } from "./objectStorage";

export async function ensurePrismaSeeded(prisma: PrismaClient): Promise<void> {
  const existing = await prisma.profile.findUnique({ where: { id: "primary" } });
  if (existing) return;

  const data = DEFAULT_PORTFOLIO_DATA;
  await prisma.profile.create({
    data: {
      id: "primary",
      fullName: data.profile.name,
      role: data.profile.role,
      institution: data.profile.institution,
      location: data.profile.location,
      headline: data.profile.headline,
      supportingDescription: data.profile.supportingDescription,
      aboutTitle: data.profile.aboutTitle,
      aboutSummary: data.profile.aboutSummary,
      aboutHighlights: data.profile.aboutHighlights,
      academicEmail: data.contact.academicEmail,
      professionalEmail: data.contact.professionalEmail,
      linkedinUrl: data.contact.linkedin,
      githubUrl: data.contact.github,
      otherProfiles: JSON.parse(JSON.stringify(data.contact.otherProfiles)),
    },
  });

  await prisma.education.upsert({
    where: { id: "primary" },
    update: {},
    create: {
      id: "primary",
      institution: data.education.institution,
      location: data.education.location,
      degree: data.education.degree,
      yearLevel: data.education.yearLevel,
      academicPeriod: data.education.academicPeriod,
      cgpa: data.education.cgpa,
      academicScoresNote: data.education.academicScoresNote,
    },
  });

  await prisma.siteSettings.upsert({
    where: { id: "primary" },
    update: {},
    create: {
      id: "primary",
      siteTitle: data.siteSettings.siteTitle,
      githubOwner: data.siteSettings.githubOwner,
      githubRepo: data.siteSettings.githubRepo,
    },
  });

  for (const cert of data.certifications) {
    await prisma.certification.upsert({
      where: { id: cert.id },
      update: {},
      create: {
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
        visibility: cert.visibility as PublishStatus,
        sortOrder: cert.sortOrder,
      },
    });
  }

  for (const proj of data.projects) {
    await prisma.project.upsert({
      where: { slug: proj.slug },
      update: {},
      create: {
        id: proj.id,
        slug: proj.slug,
        number: proj.number,
        title: proj.title,
        shortTitle: proj.shortTitle,
        subtitle: proj.subtitle,
        category: proj.category,
        statusLabel: proj.status,
        statusTone: proj.statusTone,
        achievementBadge: proj.achievementBadge,
        sceneType: proj.sceneType,
        summary: proj.summary,
        problemStatement: proj.problemStatement,
        solution: proj.solution,
        hardware: proj.hardware,
        software: proj.software,
        technologies: proj.technologies,
        myContribution: proj.myContribution,
        thumbnailUrl: proj.thumbnailUrl,
        screenshots: proj.screenshots,
        demoVideoUrl: proj.demoVideoUrl,
        githubUrl: proj.githubUrl,
        liveDemoUrl: proj.liveDemoUrl,
        researchTopics: proj.researchTopics,
        researchNote: proj.researchNote,
        featured: proj.featured,
        visibility: proj.visibility as PublishStatus,
        sortOrder: proj.sortOrder,
        features: {
          create: [
            ...proj.implementedFeatures.map((text, idx) => ({
              kind: "IMPLEMENTED",
              text,
              sortOrder: idx + 1,
            })),
            ...proj.plannedFeatures.map((text, idx) => ({
              kind: "PLANNED",
              text,
              sortOrder: idx + 1,
            })),
          ],
        },
      },
    });
  }

  for (const ach of data.achievements) {
    await prisma.achievement.upsert({
      where: { id: ach.id },
      update: {},
      create: {
        id: ach.id,
        title: ach.title,
        organization: ach.organization,
        eventName: ach.eventName,
        category: ach.category,
        description: ach.summary,
        positionPrize: ach.positionPrize,
        dateLabel: ach.date,
        verifiedHighlight: ach.verifiedHighlight,
        proofUrl: ach.certificateUrl,
        proofFilename: ach.certificateFilename,
        proofMimeType: ach.certificateMimeType,
        visibility: ach.visibility as PublishStatus,
        sortOrder: ach.sortOrder,
      },
    });
  }

  for (const skill of data.skillsFlat) {
    await prisma.skill.upsert({
      where: { id: skill.id },
      update: {},
      create: {
        id: skill.id,
        categoryId: skill.categoryId,
        categoryTitle: skill.categoryTitle,
        categorySubtitle: skill.categorySubtitle,
        accent: skill.accent,
        name: skill.name,
        stage: skill.stage,
        signalLevel: skill.signalLevel,
        note: skill.note,
        visibility: skill.visibility as PublishStatus,
        sortOrder: skill.sortOrder,
      },
    });
  }

  for (const res of data.researchInterests) {
    await prisma.researchInterest.upsert({
      where: { slug: res.slug },
      update: {},
      create: {
        id: res.id,
        slug: res.slug,
        title: res.title,
        domain: res.domain,
        summary: res.summary,
        topics: res.topics,
        statusNote: res.statusNote,
        visibility: res.visibility as PublishStatus,
        sortOrder: res.sortOrder,
      },
    });
  }

  for (const step of data.journey) {
    await prisma.timelineEvent.upsert({
      where: { id: step.id },
      update: {},
      create: {
        id: step.id,
        phase: step.phase,
        title: step.title,
        description: step.description,
        period: step.period,
        status: step.status,
        visibility: step.visibility as PublishStatus,
        sortOrder: step.sortOrder,
      },
    });
  }
}

export async function readFromPrisma(
  prisma: PrismaClient,
  includeDrafts: boolean
): Promise<PortfolioData> {
  await ensurePrismaSeeded(prisma);

  const whereVis = includeDrafts ? undefined : { visibility: PublishStatus.PUBLISHED };

  const [
    profile,
    education,
    certs,
    projects,
    achievements,
    skills,
    research,
    timeline,
    activeResume,
    settings,
    auditLogs,
  ] = await Promise.all([
    prisma.profile.findUnique({ where: { id: "primary" } }),
    prisma.education.findUnique({ where: { id: "primary" } }),
    prisma.certification.findMany({
      where: whereVis,
      include: { certificateFile: { include: { asset: true } } },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.project.findMany({
      where: whereVis,
      include: { features: { orderBy: { sortOrder: "asc" } } },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.achievement.findMany({
      where: whereVis,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.skill.findMany({
      where: whereVis,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
    prisma.researchInterest.findMany({
      where: whereVis,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.timelineEvent.findMany({
      where: whereVis,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
    prisma.resumeFile.findFirst({
      where: { isActive: true },
      include: { asset: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.siteSettings.findUnique({ where: { id: "primary" } }),
    includeDrafts
      ? prisma.adminAuditLog.findMany({
          orderBy: { createdAt: "desc" },
          take: 40,
        })
      : Promise.resolve([]),
  ]);

  const def = DEFAULT_PORTFOLIO_DATA;
  const skillsFlat: SkillItem[] = skills.map((s) => ({
    id: s.id,
    categoryId: s.categoryId,
    categoryTitle: s.categoryTitle,
    categorySubtitle: s.categorySubtitle,
    accent: (s.accent as SkillItem["accent"]) || "blue",
    name: s.name,
    stage: s.stage as SkillStage,
    signalLevel: Math.min(4, Math.max(1, s.signalLevel)) as 1 | 2 | 3 | 4,
    note: s.note,
    visibility: s.visibility as PublishVisibility,
    sortOrder: s.sortOrder,
  }));

  const mappedCerts: CertificationItem[] = certs.map((c) => ({
    id: c.id,
    title: c.title,
    issuer: c.issuer,
    issueDate: c.issueDate,
    expirationDate: c.expirationDate,
    credentialId: c.credentialId,
    verificationUrl: c.verificationUrl,
    skillsAcquired: c.skillsAcquired,
    description: c.description,
    category: c.category,
    visibility: c.visibility as PublishVisibility,
    sortOrder: c.sortOrder,
    fileUrl: c.certificateFile?.asset?.publicUrl || "",
    fileName: c.certificateFile?.filename || "",
    fileMimeType: c.certificateFile?.mimeType || "",
    fileSizeBytes: c.certificateFile?.sizeBytes || 0,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  }));

  const mappedProjects: ProjectItem[] = projects.map((p) => ({
    id: p.id,
    slug: p.slug,
    number: p.number,
    title: p.title,
    shortTitle: p.shortTitle,
    subtitle: p.subtitle,
    category: p.category,
    status: p.statusLabel,
    statusTone: p.statusTone as ProjectItem["statusTone"],
    achievementBadge: p.achievementBadge,
    sceneType: (p.sceneType as ProjectSceneType) || "esp32",
    summary: p.summary,
    problemStatement: p.problemStatement,
    solution: p.solution,
    hardware: p.hardware,
    software: p.software,
    technologies: p.technologies,
    myContribution: p.myContribution,
    implementedFeatures: p.features
      .filter((f) => f.kind === "IMPLEMENTED")
      .map((f) => f.text),
    plannedFeatures: p.features
      .filter((f) => f.kind === "PLANNED")
      .map((f) => f.text),
    researchTopics: p.researchTopics,
    researchNote: p.researchNote,
    thumbnailUrl: p.thumbnailUrl,
    screenshots: p.screenshots,
    demoVideoUrl: p.demoVideoUrl,
    githubUrl: p.githubUrl,
    liveDemoUrl: p.liveDemoUrl,
    featured: p.featured,
    visibility: p.visibility as PublishVisibility,
    sortOrder: p.sortOrder,
  }));

  const mappedAchievements: AchievementItem[] = achievements.map((a) => ({
    id: a.id,
    title: a.title,
    organization: a.organization,
    eventName: a.eventName,
    category: a.category,
    summary: a.description,
    positionPrize: a.positionPrize,
    date: a.dateLabel,
    verifiedHighlight: a.verifiedHighlight,
    certificateUrl: a.proofUrl,
    certificateFilename: a.proofFilename,
    certificateMimeType: a.proofMimeType,
    visibility: a.visibility as PublishVisibility,
    sortOrder: a.sortOrder,
  }));

  const mappedResearch: ResearchInterestItem[] = research.map((r) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    domain: r.domain,
    summary: r.summary,
    topics: r.topics,
    statusNote: r.statusNote,
    visibility: r.visibility as PublishVisibility,
    sortOrder: r.sortOrder,
  }));

  const mappedJourney: JourneyMilestone[] = timeline.map((t, idx) => ({
    id: t.id,
    phase: t.phase || String(idx + 1).padStart(2, "0"),
    title: t.title,
    description: t.description,
    period: t.period,
    status: (t.status as JourneyMilestone["status"]) || "active",
    visibility: t.visibility as PublishVisibility,
    sortOrder: t.sortOrder,
  }));

  const mappedLogs: AdminAuditLogItem[] = auditLogs.map((l) => ({
    id: l.id,
    action: l.action,
    entityType: l.entityType,
    entityId: l.entityId,
    summary: l.summary,
    ipAddress: l.ipAddress,
    createdAt: l.createdAt.toISOString(),
  }));

  const otherProfiles = Array.isArray(profile?.otherProfiles)
    ? (profile.otherProfiles as unknown as PortfolioData["contact"]["otherProfiles"])
    : [];

  return {
    profile: {
      name: profile?.fullName || def.profile.name,
      role: profile?.role || def.profile.role,
      institution: profile?.institution || def.profile.institution,
      location: profile?.location || def.profile.location,
      headline: profile?.headline || def.profile.headline,
      supportingDescription:
        profile?.supportingDescription || def.profile.supportingDescription,
      aboutTitle: profile?.aboutTitle || def.profile.aboutTitle,
      aboutSummary: profile?.aboutSummary || def.profile.aboutSummary,
      aboutHighlights: profile?.aboutHighlights?.length
        ? profile.aboutHighlights
        : def.profile.aboutHighlights,
    },
    education: {
      institution: education?.institution || def.education.institution,
      location: education?.location || def.education.location,
      degree: education?.degree || def.education.degree,
      yearLevel: education?.yearLevel || def.education.yearLevel,
      academicPeriod: education?.academicPeriod ?? "",
      cgpa: education?.cgpa ?? "",
      academicScoresNote: education?.academicScoresNote ?? "",
    },
    contact: {
      academicEmail: profile?.academicEmail ?? def.contact.academicEmail,
      professionalEmail:
        profile?.professionalEmail ?? def.contact.professionalEmail,
      linkedin: profile?.linkedinUrl ?? def.contact.linkedin,
      github: profile?.githubUrl ?? def.contact.github,
      resumeUrl:
        activeResume?.asset?.publicUrl || activeResume?.externalUrl || "",
      resumeFilename: activeResume?.filename || "",
      resumeSizeBytes: activeResume?.sizeBytes || 0,
      otherProfiles,
    },
    certifications: mappedCerts,
    skills: groupSkillsByCategory(skillsFlat),
    skillsFlat,
    projects: mappedProjects,
    achievements: mappedAchievements,
    researchInterests: mappedResearch,
    journey: mappedJourney,
    siteSettings: {
      siteTitle: settings?.siteTitle || def.siteSettings.siteTitle,
      githubOwner: settings?.githubOwner || def.siteSettings.githubOwner,
      githubRepo: settings?.githubRepo || def.siteSettings.githubRepo,
      lastGithubSyncAt: settings?.lastGithubSyncAt
        ? settings.lastGithubSyncAt.toISOString()
        : null,
      lastGithubCommitSha: settings?.lastGithubCommitSha || "",
    },
    auditLogs: mappedLogs,
    storageInfo: {
      databaseEngine: "postgresql",
      objectStorage: getActiveObjectStorageMode(),
    },
    updatedAt: (profile?.updatedAt || new Date()).toISOString(),
  };
}

export async function clearPrismaUploadsOnCert(
  prisma: PrismaClient,
  certificationId: string
) {
  const existing = await prisma.certificateFile.findUnique({
    where: { certificationId },
    include: { asset: true },
  });
  if (existing) {
    await prisma.certificateFile.delete({ where: { id: existing.id } });
    if (existing.asset?.publicUrl) {
      await removeStoredAssetByUrl(existing.asset.publicUrl);
    }
  }
}
