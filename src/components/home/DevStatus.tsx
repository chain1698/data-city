"use client";

import { useEffect, useState } from "react";
import { playerState } from "@/lib/playerState";
import { resolveTier, useCityStore } from "@/lib/store";
import type { Capabilities } from "./HomeExperience";

/**
 * Development-only diagnostics strip. Rendered exclusively behind a
 * `process.env.NODE_ENV === "development"` guard in HomeExperience, so it is
 * dead-code-eliminated from production builds.
 */
export default function DevStatus({ caps }: { caps: Capabilities | null }) {
  const mode = useCityStore((s) => s.mode);
  const controlMode = useCityStore((s) => s.controlMode);
  const nearbyDistrict = useCityStore((s) => s.nearbyDistrict);
  const navTarget = useCityStore((s) => s.navTarget);
  const interior = useCityStore((s) => s.interior);
  const quality = useCityStore((s) => s.quality);
  const autoTier = useCityStore((s) => s.autoTier);
  const canvasReady = useCityStore((s) => s.canvasReady);

  // Grounded flips every jump — poll the frame-data ref at a low rate instead
  // of subscribing to per-frame state.
  const [grounded, setGrounded] = useState(false);
  useEffect(() => {
    const timer = window.setInterval(() => setGrounded(playerState.grounded), 250);
    return () => window.clearInterval(timer);
  }, []);

  const items: [string, string][] = [
    ["device", caps ? (caps.mobile ? "mobile" : "desktop") : "detecting"],
    ["webgl", caps ? (caps.webgl ? "yes" : "no") : "?"],
    ["mode", mode],
    ["canvas", canvasReady ? "loaded" : "not loaded"],
    ["control", controlMode],
    ["grounded", mode === "city" ? (grounded ? "yes" : "no") : "-"],
    ["near", nearbyDistrict ?? "-"],
    ["target", navTarget ?? "-"],
    ["interior", interior ?? "-"],
    ["tier", resolveTier(quality, autoTier)],
  ];

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed bottom-1 left-1 z-50 rounded-sm bg-black/60 px-2 py-1 font-mono text-[9px] leading-relaxed text-emerald/80"
    >
      {items.map(([key, value]) => (
        <span key={key} className="mr-3">
          {key}:<span className="text-foreground/90">{value}</span>
        </span>
      ))}
    </div>
  );
}
