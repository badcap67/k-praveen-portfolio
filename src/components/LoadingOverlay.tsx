"use client";

import { motion } from "framer-motion";
import { BrandEmblem } from "./BrandEmblem";

interface LoadingOverlayProps {
  label?: string;
}

export function LoadingOverlay({
  label = "INITIALIZING TELEMETRY...",
}: LoadingOverlayProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-navy-950/92 backdrop-blur-xl"
    >
      <div className="relative flex h-24 w-24 items-center justify-center">
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-electric-blue/30 border-t-electric-cyan" />
        <div
          className="absolute inset-2 animate-spin rounded-full border-2 border-hero-red/30 border-b-hero-red"
          style={{ animationDirection: "reverse", animationDuration: "1.6s" }}
        />
        <BrandEmblem className="h-11 w-11" />
      </div>
      <p className="mt-5 font-mono text-xs tracking-[0.26em] text-silver-300 uppercase">
        {label}
      </p>
    </motion.div>
  );
}
