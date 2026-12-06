"use client";

import { useEffect, useState } from "react";
import type { PortfolioData } from "@/types/portfolio";
import { AboutAndEducationSection } from "./AboutAndEducationSection";
import { AchievementsSection } from "./AchievementsSection";
import { CertificationsSection } from "./CertificationsSection";
import { ContactSection } from "./ContactSection";
import { Footer } from "./Footer";
import { HeroSection } from "./HeroSection";
import { InnovationLabSection } from "./InnovationLabSection";
import { JourneySection } from "./JourneySection";
import { Navbar } from "./Navbar";
import { ProjectsSection } from "./ProjectsSection";
import { SkillsSection } from "./SkillsSection";

interface PortfolioShellProps {
  initialData: PortfolioData;
}

export function PortfolioShell({ initialData }: PortfolioShellProps) {
  const [portfolio, setPortfolio] = useState<PortfolioData>(initialData);

  // Automatically sync live updates when returning from /admin
  useEffect(() => {
    let active = true;
    async function refreshPortfolio() {
      try {
        const res = await fetch("/api/portfolio", { cache: "no-store" });
        if (!res.ok) return;
        const fresh = (await res.json()) as PortfolioData;
        if (active) setPortfolio(fresh);
      } catch {
        // Ignore transient offline errors
      }
    }

    const handleFocus = () => {
      void refreshPortfolio();
    };
    window.addEventListener("focus", handleFocus);
    return () => {
      active = false;
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  return (
    <div className="min-h-[100dvh] bg-navy-900 text-slate-100">
      <Navbar ownerName={portfolio.profile.name} />

      <main>
        <HeroSection
          profile={portfolio.profile}
          stats={{
            projectsCount: portfolio.projects.length,
            certificationsCount: portfolio.certifications.length,
            achievementsCount: portfolio.achievements.length,
          }}
        />
        <AboutAndEducationSection
          profile={portfolio.profile}
          education={portfolio.education}
        />
        <SkillsSection categories={portfolio.skills} />
        <ProjectsSection projects={portfolio.projects} />
        <InnovationLabSection />
        <CertificationsSection certifications={portfolio.certifications} />
        <AchievementsSection achievements={portfolio.achievements} />
        <JourneySection
          milestones={portfolio.journey}
          researchInterests={portfolio.researchInterests}
        />
        <ContactSection
          contact={portfolio.contact}
          ownerName={portfolio.profile.name}
          institution={portfolio.profile.institution}
        />
      </main>

      <Footer
        ownerName={portfolio.profile.name}
        institution={portfolio.profile.institution}
        contact={portfolio.contact}
      />
    </div>
  );
}
