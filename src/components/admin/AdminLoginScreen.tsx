"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { BrandEmblem } from "@/components/BrandEmblem";

interface AdminLoginScreenProps {
  nextPath: string;
}

export function AdminLoginScreen({ nextPath }: AdminLoginScreenProps) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [shakeKey, setShakeKey] = useState(0);
  const [authorized, setAuthorized] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting || authorized || cooldownSeconds > 0) return;

    if (!password.trim()) {
      setErrorMessage("Enter owner administrative password.");
      setShakeKey((k) => k + 1);
      return;
    }

    setSubmitting(true);
    setErrorMessage("");

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, next: nextPath }),
      });

      const data = (await res.json()) as {
        authenticated?: boolean;
        redirectTo?: string;
        error?: string;
        retryAfterSeconds?: number;
      };

      if (!res.ok || !data.authenticated) {
        setErrorMessage(data.error || "Owner authorization denied.");
        setShakeKey((k) => k + 1);
        if (typeof data.retryAfterSeconds === "number" && data.retryAfterSeconds > 0) {
          setCooldownSeconds(data.retryAfterSeconds);
        }
        setSubmitting(false);
        return;
      }

      setAuthorized(true);
      setPassword("");
      const dest = data.redirectTo || "/admin";
      window.setTimeout(() => {
        window.location.assign(dest);
      }, 650);
    } catch {
      setErrorMessage("Network verification failed. Please retry.");
      setShakeKey((k) => k + 1);
      setSubmitting(false);
    }
  }

  return (
    <main className="relative flex min-h-[100dvh] w-full items-center justify-center overflow-hidden bg-navy-950 px-4 py-10">
      <div className="pointer-events-none fixed inset-0 bg-telemetry-grid opacity-80" />
      <div className="pointer-events-none fixed -top-24 right-1/4 h-96 w-96 rounded-full bg-hero-red/22 blur-[130px]" />
      <div className="pointer-events-none fixed bottom-0 left-1/4 h-96 w-96 rounded-full bg-electric-blue/22 blur-[130px]" />

      <motion.section
        key={shakeKey}
        initial={{ opacity: 0, y: 16 }}
        animate={
          shakeKey > 0
            ? { opacity: 1, y: 0, x: [0, -10, 10, -7, 7, 0] }
            : { opacity: 1, y: 0 }
        }
        transition={{ duration: 0.4 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="glass-panel rounded-2xl border-hero-red/35 p-7 sm:p-9">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl border border-hero-red/40 bg-navy-900">
              <BrandEmblem className="h-10 w-10" />
            </div>

            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-hero-red/45 bg-hero-red/15 px-3 py-1 font-mono text-[11px] tracking-[0.2em] text-red-200 uppercase">
              <KeyRound className="h-3 w-3" />
              <span>Owner Command Center</span>
            </div>

            <h1 className="font-display text-2xl font-bold text-white">
              ADMIN AUTHORIZATION
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-silver-400">
              Visitor access grants read-only viewing. Enter your separate owner
              administrative password (<code className="text-electric-cyan">ADMIN_PASSWORD</code>)
              to manage certifications, projects, media, and GitHub sync.
            </p>
          </div>

          <AnimatePresence mode="wait">
            {authorized ? (
              <motion.div
                key="ok"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center gap-2.5 rounded-xl border border-electric-cyan/45 bg-electric-blue/15 p-5 text-center"
              >
                <ShieldCheck className="h-9 w-9 text-electric-cyan" />
                <p className="font-mono text-xs tracking-widest text-white uppercase">
                  Owner Verified
                </p>
                <p className="text-xs text-silver-300">
                  Opening Owner CMS Dashboard...
                </p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="admin-password"
                    className="mb-2 block font-mono text-[11px] tracking-[0.18em] text-silver-400 uppercase"
                  >
                    Owner Admin Password
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="admin-password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errorMessage) setErrorMessage("");
                      }}
                      autoFocus
                      disabled={submitting || cooldownSeconds > 0}
                      placeholder="Enter owner administrative password"
                      className="w-full rounded-xl border border-silver-400/25 bg-navy-950/90 py-3.5 pr-12 pl-4 font-mono text-sm text-white placeholder:font-sans placeholder:text-silver-500 focus:border-hero-red-bright focus:ring-2 focus:ring-hero-red/30 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? "Hide admin password" : "Show admin password"}
                      className="absolute right-3 rounded-lg p-1.5 text-silver-400 hover:bg-white/10 hover:text-white"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-hero-red/60 bg-hero-red/15 px-3.5 py-2.5 text-xs text-red-200"
                  >
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || cooldownSeconds > 0}
                  className="btn-futuristic group flex w-full items-center justify-center gap-2 rounded-xl border border-hero-red/60 bg-gradient-to-r from-hero-red via-[#9b1b32] to-electric-blue px-5 py-3.5 font-display text-sm font-semibold tracking-wider text-white uppercase shadow-lg transition hover:scale-[1.01] disabled:opacity-55"
                >
                  <span>
                    {submitting
                      ? "Authorizing..."
                      : cooldownSeconds > 0
                        ? `Locked (${cooldownSeconds}s)`
                        : "Enter Owner CMS"}
                  </span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </form>
            )}
          </AnimatePresence>

          <div className="mt-6 flex items-center justify-between border-t border-silver-400/15 pt-4 text-xs text-silver-400">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-silver-300 transition hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Portfolio
            </Link>
            <span className="font-mono text-[10px] tracking-wider text-red-300 uppercase">
              Separate Auth
            </span>
          </div>
        </div>
      </motion.section>
    </main>
  );
}
