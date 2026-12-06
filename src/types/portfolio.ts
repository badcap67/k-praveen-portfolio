export type PublishVisibility = "PUBLISHED" | "DRAFT";

export type SkillStage =
  | "Core Foundation"
  | "Active Prototyping"
  | "Exploring & Learning"
  | "Applied in Projects";

export interface SkillItem {
  id: string;
  categoryId: string;
  categoryTitle: string;
  categorySubtitle: string;
  accent: "blue" | "red" | "silver";
  name: string;
  stage: SkillStage;
  signalLevel: 1 | 2 | 3 | 4;
  note: string;
  visibility: PublishVisibility;
  sortOrder: number;
}

export interface SkillCategory {
  id: string;
  title: string;
  subtitle: string;
  accent: "blue" | "red" | "silver";
  skills: SkillItem[];
}

export type ProjectSceneType =
  | "cap-gate"
  | "smartfarm"
  | "forestguard"
  | "regenerative-switch"
  | "esp32"
  | "robotics"
  | "pcb";

export interface ProjectFeatureItem {
  id: string;
  kind: "IMPLEMENTED" | "PLANNED";
  text: string;
  sortOrder: number;
}

export interface ProjectItem {
  id: string;
  slug: string;
  number: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  category: string;
  status: string;
  statusTone: "active" | "prototype" | "concept" | "research";
  achievementBadge: string;
  sceneType: ProjectSceneType;
  summary: string;
  problemStatement: string;
  solution: string;
  hardware: string[];
  software: string[];
  technologies: string[];
  myContribution: string[];
  implementedFeatures: string[];
  plannedFeatures: string[];
  researchTopics: string[];
  researchNote: string;
  thumbnailUrl: string;
  screenshots: string[];
  demoVideoUrl: string;
  githubUrl: string;
  liveDemoUrl: string;
  featured: boolean;
  visibility: PublishVisibility;
  sortOrder: number;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  expirationDate: string;
  credentialId: string;
  verificationUrl: string;
  skillsAcquired: string[];
  description: string;
  category: string;
  visibility: PublishVisibility;
  sortOrder: number;
  fileUrl: string;
  fileName: string;
  fileMimeType: string;
  fileSizeBytes: number;
  createdAt: string;
  updatedAt: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  organization: string;
  eventName: string;
  category: string;
  summary: string;
  positionPrize: string;
  date: string;
  verifiedHighlight: string;
  certificateUrl: string;
  certificateFilename: string;
  certificateMimeType: string;
  visibility: PublishVisibility;
  sortOrder: number;
}

export interface ResearchInterestItem {
  id: string;
  slug: string;
  title: string;
  domain: string;
  summary: string;
  topics: string[];
  statusNote: string;
  visibility: PublishVisibility;
  sortOrder: number;
}

export interface JourneyMilestone {
  id: string;
  phase: string;
  title: string;
  description: string;
  period: string;
  status: "completed" | "active" | "upcoming";
  visibility: PublishVisibility;
  sortOrder: number;
}

export interface OtherProfileLink {
  id: string;
  label: string;
  url: string;
}

export interface AdminAuditLogItem {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  ipAddress: string;
  createdAt: string;
}

export interface SiteSettingsInfo {
  siteTitle: string;
  githubOwner: string;
  githubRepo: string;
  lastGithubSyncAt: string | null;
  lastGithubCommitSha: string;
}

export interface PortfolioData {
  profile: {
    name: string;
    role: string;
    institution: string;
    location: string;
    headline: string;
    supportingDescription: string;
    aboutTitle: string;
    aboutSummary: string;
    aboutHighlights: string[];
  };
  education: {
    institution: string;
    location: string;
    degree: string;
    yearLevel: string;
    academicPeriod: string;
    cgpa: string;
    academicScoresNote: string;
  };
  contact: {
    academicEmail: string;
    professionalEmail: string;
    linkedin: string;
    github: string;
    resumeUrl: string;
    resumeFilename: string;
    resumeSizeBytes: number;
    otherProfiles: OtherProfileLink[];
  };
  certifications: CertificationItem[];
  skills: SkillCategory[];
  skillsFlat: SkillItem[];
  projects: ProjectItem[];
  achievements: AchievementItem[];
  researchInterests: ResearchInterestItem[];
  journey: JourneyMilestone[];
  siteSettings: SiteSettingsInfo;
  auditLogs?: AdminAuditLogItem[];
  storageInfo?: {
    databaseEngine: "postgresql" | "local-json";
    objectStorage: "vercel-blob" | "s3" | "postgres-bytea" | "local-fs";
  };
  updatedAt: string;
}
