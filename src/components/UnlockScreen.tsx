"use client";

import { useEffect, useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { BrandEmblem } from "./BrandEmblem";
import { ThreeViewport } from "./three/ThreeViewport";

interface UnlockScreenProps {
  nextPath: string;
}

export function UnlockScreen({ nextPath }: UnlockScreenProps) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [shakeKey, setShakeKey] = useState(0);
  const [unlocked, setUnlocked] = useState(false);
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
    if (submitting || unlocked || cooldownSeconds > 0) return;

    if (!password.trim()) {
      setErrorMessage("Enter access password to initialize portfolio.");
      setShakeKey((k) => k + 1);
      return;
    }

    setSubmitting(true);
    setErrorMessage("");

    try {
      const res = await fetch("/api/auth/login", {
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
        setErrorMessage(data.error || "Access denied. Invalid password.");
        setShakeKey((k) => k + 1);
        if (typeof data.retryAfterSeconds === "number" && data.retryAfterSeconds > 0) {
          setCooldownSeconds(data.retryAfterSeconds);
        }
        setSubmitting(false);
        return;
      }

      setUnlocked(true);
      setPassword("");
      const destination = data.redirectTo || "/";
      window.setTimeout(() => {
        window.location.assign(destination);
      }, 750);
    } catch {
      setErrorMessage("Network verification error. Please try again.");
      setShakeKey((k) => k + 1);
      setSubmitting(false);
    }
  }

  return (
    <main className="relative flex min-h-[100dvh] w-full items-center justify-center overflow-hidden bg-navy-950 px-4 py-10">
      {/* Atmospheric animated navy + blue + red radial fields */}
      <div className="pointer-events-none fixed inset-0 bg-telemetry-grid opacity-80" />
      <div className="pointer-events-none fixed -top-32 -left-32 h-[34rem] w-[34rem] animate-pulse-slow rounded-full bg-electric-blue/20 blur-[120px]" />
      <div className="pointer-events-none fixed -right-32 -bottom-32 h-[32rem] w-[32rem] animate-pulse-slow rounded-full bg-hero-red/20 blur-[120px]" />

      {/* Fullscreen interactive 3D metallic core background */}
      <div className="pointer-events-none absolute inset-0 opacity-80">
        <ThreeViewport
          sceneKind="auth-core"
          enableOrbit={false}
          autoPauseOffscreen={false}
          options={{
            boost: unlocked ? 2.4 : submitting ? 0.9 : password.length > 0 ? 0.25 : 0,
          }}
          ariaLabel="Rotating metallic geometric security core"
        />
      </div>

      {/* Central glassmorphic authentication module */}
      <motion.section
        key={shakeKey}
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={
          shakeKey > 0
            ? {
                opacity: 1,
                y: 0,
                scale: 1,
                x: [0, -10, 10, -8, 8, -4, 4, 0],
              }
            : { opacity: 1, y: 0, scale: 1 }
        }
        transition={
          shakeKey > 0
            ? { duration: 0.45, ease: "easeInOut" }
            : { duration: 0.65, ease: [0.16, 1, 0.3, 1] }
        }
        className="relative z-10 w-full max-w-md"
      >
        <div
          className={`glass-panel relative rounded-2xl p-7 sm:p-9 transition-all duration-500 ${
            unlocked
              ? "border-emerald-400/60 shadow-[0_0_60px_rgba(56,189,248,0.35)]"
              : errorMessage
                ? "border-hero-red-bright/70 shadow-[0_0_42px_rgba(181,31,53,0.32)]"
                : "border-silver-400/20"
          }`}
        >
          {/* Corner calibration ticks */}
          <span className="pointer-events-none absolute top-3 left-3 h-3 w-3 border-t-2 border-l-2 border-electric-cyan/60" />
          <span className="pointer-events-none absolute top-3 right-3 h-3 w-3 border-t-2 border-r-2 border-hero-red/70" />
          <span className="pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b-2 border-l-2 border-hero-red/70" />
          <span className="pointer-events-none absolute bottom-3 right-3 h-3 w-3 border-b-2 border-r-2 border-electric-cyan/60" />

          <div className="mb-7 flex flex-col items-center text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl border border-silver-400/25 bg-navy-900/80 shadow-inner">
              <BrandEmblem className="h-10 w-10" />
            </div>

            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-electric-blue/35 bg-electric-blue/10 px-3 py-1 font-mono text-[11px] tracking-[0.2em] text-electric-cyan uppercase">
              <Lock className="h-3 w-3" />
              <span>Single-Key Vault</span>
            </div>

            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              PORTFOLIO ACCESS
            </h1>
            <p className="mt-2 max-w-xs text-sm text-silver-400">
              Authorized engineering showcase. Enter the access password to unlock
              the interactive 3D workspace.
            </p>
          </div>

          <AnimatePresence mode="wait">
            {unlocked ? (
              <motion.div
                key="granted"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center gap-3 rounded-xl border border-electric-cyan/40 bg-electric-blue/15 px-5 py-6 text-center"
              >
                <ShieldCheck className="h-9 w-9 text-electric-cyan" />
                <p className="font-mono text-xs tracking-[0.22em] text-white uppercase">
                  Access Granted
                </p>
                <p className="text-xs text-silver-300">
                  Launching engineering telemetry interface...
                </p>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                onSubmit={handleSubmit}
                className="space-y-4"
                noValidate
              >
                <div>
                  <label
                    htmlFor="portfolio-password"
                    className="mb-2 block font-mono text-[11px] tracking-[0.18em] text-silver-400 uppercase"
                  >
                    Access Password
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="portfolio-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errorMessage) setErrorMessage("");
                      }}
                      autoComplete="current-password"
                      autoFocus
                      disabled={submitting || cooldownSeconds > 0}
                      placeholder="Enter access password"
                      aria-invalid={Boolean(errorMessage)}
                      className="w-full rounded-xl border border-silver-400/25 bg-navy-950/85 py-3.5 pr-12 pl-4 font-mono text-sm tracking-wider text-white placeholder:font-sans placeholder:tracking-normal placeholder:text-silver-500/70 focus:border-electric-cyan focus:ring-2 focus:ring-electric-blue/30 focus:outline-none disabled:opacity-55"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 rounded-lg p-1.5 text-silver-400 transition hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-electric-cyan/50"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <AnimatePresence>
                  {errorMessage && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-hero-red/60 bg-hero-red/15 px-3.5 py-2.5 text-xs text-red-200"
                    >
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                      <div>
                        <p>{errorMessage}</p>
                        {cooldownSeconds > 0 && (
                          <p className="mt-1 font-mono text-[11px] text-red-300">
                            Cooldown remaining: {cooldownSeconds}s
                          </p>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <button
                  type="submit"
                  disabled={submitting || cooldownSeconds > 0}
                  className="btn-futuristic group relative flex w-full items-center justify-center gap-2.5 rounded-xl border border-electric-cyan/45 bg-gradient-to-r from-electric-blue via-[#1c62b8] to-hero-red/90 px-5 py-3.5 font-display text-sm font-semibold tracking-[0.14em] text-white uppercase shadow-[0_10px_30px_rgba(22,119,210,0.35)] transition-all duration-300 hover:scale-[1.01] hover:border-white/60 hover:shadow-[0_14px_38px_rgba(56,189,248,0.42)] disabled:cursor-not-allowed disabled:opacity-55"
                >
                  <span>
                    {submitting
                      ? "Verifying..."
                      : cooldownSeconds > 0
                        ? `Locked (${cooldownSeconds}s)`
                        : "Enter Portfolio"}
                  </span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          <div className="mt-6 flex items-center justify-between border-t border-silver-400/15 pt-4 font-mono text-[10px] tracking-[0.18em] text-silver-500 uppercase">
            <span>HttpOnly Session</span>
            <span className="flex items-center gap-1.5 text-electric-cyan/80">
              <span className="h-1.5 w-1.5 rounded-full bg-electric-cyan" />
              Rate-Limited
            </span>
          </div>
        </div>
      </motion.section>
    </main>
  );
}
