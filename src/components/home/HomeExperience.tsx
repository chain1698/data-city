"use client";

import { useEffect, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { readStoredQuality, useCityStore } from "@/lib/store";
import LandingScreen from "./LandingScreen";
import LoadingOverlay from "./LoadingOverlay";
import DistrictIndex from "./DistrictIndex";
import DevStatus from "./DevStatus";
import Hud from "@/components/hud/Hud";

// The entire Three.js world stays out of the initial bundle and never renders
// on the server. It is only requested when the visitor enters the city.
const CityCanvas = dynamic(() => import("@/components/city/CityCanvas"), {
  ssr: false,
});

export interface Capabilities {
  webgl: boolean;
  mobile: boolean;
}

function detectCapabilities(): Capabilities {
  let webgl = false;
  try {
    const canvas = document.createElement("canvas");
    webgl = Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    webgl = false;
  }
  // Mobile only when the device is genuinely touch-only or truly phone-narrow.
  // A desktop with a touchscreen (any-pointer: fine still matches) or a
  // half-snapped desktop window must NOT be downgraded to lightweight mode.
  const touchOnly =
    window.matchMedia("(pointer: coarse)").matches &&
    !window.matchMedia("(any-pointer: fine)").matches;
  const mobile = touchOnly || window.innerWidth < 640;
  return { webgl, mobile };
}

// Cached snapshot for useSyncExternalStore: hydration-safe (server snapshot is
// null, so SSR and first client paint agree) and re-evaluated on resize.
let capsCache: Capabilities | null = null;

function subscribeCaps(onChange: () => void) {
  const invalidate = () => {
    capsCache = null;
    onChange();
  };
  window.addEventListener("resize", invalidate);
  return () => window.removeEventListener("resize", invalidate);
}

function getCapsSnapshot(): Capabilities {
  if (!capsCache) capsCache = detectCapabilities();
  return capsCache;
}

export default function HomeExperience() {
  const mode = useCityStore((s) => s.mode);
  const setMode = useCityStore((s) => s.setMode);
  const setQuality = useCityStore((s) => s.setQuality);
  const setReducedMotion = useCityStore((s) => s.setReducedMotion);

  const caps = useSyncExternalStore(subscribeCaps, getCapsSnapshot, () => null);

  useEffect(() => {
    const stored = readStoredQuality();
    if (stored) setQuality(stored);
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(media.matches);
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [setQuality, setReducedMotion]);

  const handleEnter = () => {
    // Re-detect at click time — the window may have been resized since load.
    const current = getCapsSnapshot();
    if (!current.webgl || current.mobile) {
      setMode("index");
    } else {
      setMode("entering");
    }
  };

  return (
    <div className="relative min-h-dvh">
      {(mode === "entering" || mode === "city") && (
        <>
          <div className="fixed inset-0 z-0">
            <CityCanvas />
          </div>
          {mode === "city" && <Hud />}
        </>
      )}
      {mode === "entering" && <LoadingOverlay onDone={() => setMode("city")} />}
      {mode === "landing" && (
        <LandingScreen onEnter={handleEnter} webglAvailable={caps?.webgl ?? true} />
      )}
      {mode === "index" && (
        <DistrictIndex
          reason={caps && !caps.webgl ? "no-webgl" : "mobile"}
          onBack={() => setMode("landing")}
        />
      )}
      {process.env.NODE_ENV === "development" && <DevStatus caps={caps} />}
    </div>
  );
}
