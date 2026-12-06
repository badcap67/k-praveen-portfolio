"use client";

import Link from "next/link";
import { FolderGit2, Linkedin, Mail, ShieldCheck } from "lucide-react";
import type { PortfolioData } from "@/types/portfolio";
import { BrandEmblem } from "./BrandEmblem";

interface FooterProps {
  ownerName: string;
  institution: string;
  contact: PortfolioData["contact"];
}

export function Footer({ ownerName, institution, contact }: FooterProps) {
  return (
    <footer className="border-t border-silver-400/15 bg-navy-950/90 py-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-center gap-3.5">
          <BrandEmblem className="h-9 w-9 shrink-0" />
          <div>
            <p className="font-display text-sm font-semibold text-white">
              {ownerName}
            </p>
            <p className="text-xs text-silver-400">
              Electronics & Communication Engineering • {institution}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-silver-400">
          <Link href="/#about" className="transition hover:text-white">
            About
          </Link>
          <Link href="/#projects" className="transition hover:text-white">
            Projects
          </Link>
          <Link href="/#lab" className="transition hover:text-white">
            Lab
          </Link>
          <Link href="/#certifications" className="transition hover:text-white">
            Certifications
          </Link>
          <Link href="/#achievements" className="transition hover:text-white">
            Achievements
          </Link>
          <Link href="/#contact" className="transition hover:text-white">
            Contact
          </Link>
          <Link href="/admin" className="text-electric-cyan transition hover:text-white">
            Owner CMS
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {contact.professionalEmail && (
            <a
              href={`mailto:${contact.professionalEmail}`}
              aria-label="Email K PRAVEEN"
              className="rounded-lg border border-silver-400/20 p-2 text-silver-300 transition hover:-translate-y-0.5 hover:border-electric-cyan hover:text-white"
            >
              <Mail className="h-4 w-4" />
            </a>
          )}
          {contact.linkedin && (
            <a
              href={contact.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="rounded-lg border border-silver-400/20 p-2 text-silver-300 transition hover:-translate-y-0.5 hover:border-electric-cyan hover:text-white"
            >
              <Linkedin className="h-4 w-4" />
            </a>
          )}
          {contact.github && (
            <a
              href={contact.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="rounded-lg border border-silver-400/20 p-2 text-silver-300 transition hover:-translate-y-0.5 hover:border-white hover:text-white"
            >
              <FolderGit2 className="h-4 w-4" />
            </a>
          )}

          <div className="inline-flex items-center gap-2 rounded-full border border-electric-blue/30 bg-electric-blue/10 px-3.5 py-1.5 font-mono text-[11px] text-electric-cyan">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Public Portfolio • Admin Protected</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
