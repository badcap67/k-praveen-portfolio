"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Lock, Menu, Shield, X } from "lucide-react";
import { BrandEmblem } from "./BrandEmblem";
import { LoadingOverlay } from "./LoadingOverlay";

interface NavbarProps {
  ownerName: string;
}

const NAV_ITEMS = [
  { label: "About", href: "/#about" },
  { label: "Skills", href: "/#skills" },
  { label: "Projects", href: "/#projects" },
  { label: "Lab", href: "/#lab" },
  { label: "Certifications", href: "/#certifications" },
  { label: "Achievements", href: "/#achievements" },
  { label: "Journey", href: "/#journey" },
  { label: "Contact", href: "/#contact" },
];

export function Navbar({ ownerName }: NavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      window.location.assign("/unlock");
    }
  }

  function handleNavClick(href: string) {
    setMobileOpen(false);
    if (pathname === "/" && href.startsWith("/#")) {
      const id = href.slice(2);
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <>
      <AnimatePresence>
        {loggingOut && <LoadingOverlay label="LOCKING SESSION..." />}
      </AnimatePresence>

      <header className="sticky top-0 z-40 border-b border-silver-400/15 bg-navy-950/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/" className="group flex items-center gap-3 focus:outline-none">
            <BrandEmblem className="h-9 w-9 transition-transform duration-300 group-hover:rotate-12" />
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold tracking-wide text-white sm:text-base">
                {ownerName}
              </p>
              <p className="font-mono text-[10px] tracking-[0.2em] text-electric-cyan/85 uppercase">
                ECE // Systems Lab
              </p>
            </div>
          </Link>

          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-0.5 lg:flex"
          >
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  if (pathname === "/") {
                    e.preventDefault();
                    handleNavClick(item.href);
                  }
                }}
                className="rounded-lg px-2.5 py-2 text-xs font-medium tracking-wide text-silver-300 transition hover:bg-white/8 hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-lg border border-electric-blue/40 bg-electric-blue/15 px-3 py-2 text-xs font-medium text-electric-cyan transition hover:border-electric-cyan/70 hover:bg-electric-blue/25 hover:text-white"
            >
              <Shield className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Owner CMS</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              aria-label="Lock portfolio and log out"
              className="inline-flex items-center gap-1.5 rounded-lg border border-hero-red/45 bg-hero-red/15 px-3 py-2 text-xs font-medium text-red-200 transition hover:border-hero-red-bright hover:bg-hero-red/30 hover:text-white disabled:opacity-50"
            >
              <Lock className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Lock</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileOpen}
              className="inline-flex items-center justify-center rounded-lg border border-silver-400/20 bg-navy-800/80 p-2 text-silver-300 transition hover:text-white lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              aria-label="Mobile Navigation"
              className="overflow-hidden border-t border-silver-400/15 bg-navy-950/95 lg:hidden"
            >
              <div className="mx-auto grid max-w-7xl grid-cols-2 gap-2 px-4 py-4">
                {NAV_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={(e) => {
                      if (pathname === "/") {
                        e.preventDefault();
                        handleNavClick(item.href);
                      } else {
                        setMobileOpen(false);
                      }
                    }}
                    className="rounded-lg border border-silver-400/10 bg-navy-900/70 px-3 py-2.5 text-sm font-medium text-silver-300 transition hover:border-electric-cyan/40 hover:text-white"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
