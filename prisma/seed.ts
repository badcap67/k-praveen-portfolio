import { PrismaClient, PublishStatus } from "@prisma/client";
import { DEFAULT_PORTFOLIO_DATA } from "../src/data/defaultPortfolio";

const prisma = new PrismaClient();

async function main() {
  const data = DEFAULT_PORTFOLIO_DATA;

  await prisma.profile.upsert({
    where: { id: "primary" },
    update: {},
    create: {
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
      },
    });

    const existingCount = await prisma.projectFeature.count({
      where: { projectId: proj.id },
    });
    if (existingCount === 0) {
      const featureRows = [
        ...proj.implementedFeatures.map((text, idx) => ({
          projectId: proj.id,
          kind: "IMPLEMENTED",
          text,
          sortOrder: idx + 1,
        })),
        ...proj.plannedFeatures.map((text, idx) => ({
          projectId: proj.id,
          kind: "PLANNED",
          text,
          sortOrder: idx + 1,
        })),
      ];
      if (featureRows.length > 0) {
        await prisma.projectFeature.createMany({ data: featureRows });
      }
    }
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

  console.log("Seeded PostgreSQL portfolio database successfully.");
}

main()
  .catch((err) => {
    console.error("Database seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
