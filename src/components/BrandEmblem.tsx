import React from "react";

interface BrandEmblemProps {
  className?: string;
}

/**
 * Original aerospace telemetry gyroscope emblem inspired by navy, metallic silver,
 * electric blue, and heroic red tones (contains no third-party trademarks).
 */
export function BrandEmblem({ className = "h-9 w-9" }: BrandEmblemProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="silverRing" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="50%" stopColor="#BFC8D4" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
        <linearGradient id="blueArc" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#1677D2" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="28" stroke="url(#silverRing)" strokeWidth="2.2" strokeOpacity="0.85" />
      <circle cx="32" cy="32" r="22" stroke="#B51F35" strokeWidth="1.8" strokeDasharray="16 7" />
      <circle cx="32" cy="32" r="16" stroke="url(#blueArc)" strokeWidth="1.8" />
      <polygon
        points="32,12 48,32 32,52 16,32"
        stroke="url(#silverRing)"
        strokeWidth="1.6"
        fill="rgba(22, 119, 210, 0.14)"
      />
      <circle cx="32" cy="32" r="4.5" fill="#38BDF8" />
      <path d="M32 4V11M32 53V60M4 32H11M53 32H60" stroke="#BFC8D4" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
