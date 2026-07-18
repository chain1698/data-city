"use client";

import { create } from "zustand";
import type { DistrictId } from "./districts";
import type { QualitySetting, QualityTier } from "./quality";

export type AppMode =
  /** Landing screen, no 3D mounted. */
  | "landing"
  /** Canvas mounting behind the cinematic loading overlay. */
  | "entering"
  /** Fully inside the 3D city. */
  | "city"
  /** Non-3D district index (mobile / no WebGL). */
  | "index";

/**
 * cinematic — the guided camera owns the view (intro reveal, district focus).
 * player — third-person follow camera behind the explorer.
 */
export type ControlMode = "cinematic" | "player";

const QUALITY_STORAGE_KEY = "data-city-quality";

interface CityState {
  mode: AppMode;
  controlMode: ControlMode;
  /** District the cinematic camera is focused on (cinematic mode only). */
  activeDistrict: DistrictId | null;
  /** District whose info panel is open (player-mode inspect / cinematic focus). */
  panelDistrict: DistrictId | null;
  /** District the explorer is currently standing near. */
  nearbyDistrict: DistrictId | null;
  /** District marked as the current navigation objective. */
  navTarget: DistrictId | null;
  controlsHelpVisible: boolean;
  quality: QualitySetting;
  /** Tier used when quality is "auto"; degraded by the performance monitor. */
  autoTier: QualityTier;
  reducedMotion: boolean;
  /** True while the WebGL canvas is mounted and its context was created. */
  canvasReady: boolean;
  setMode: (mode: AppMode) => void;
  setControlMode: (controlMode: ControlMode) => void;
  setActiveDistrict: (district: DistrictId | null) => void;
  setPanelDistrict: (district: DistrictId | null) => void;
  setNearbyDistrict: (district: DistrictId | null) => void;
  setNavTarget: (district: DistrictId | null) => void;
  setControlsHelpVisible: (visible: boolean) => void;
  /** Cinematic focus flight to a district, with its panel open. */
  focusDistrict: (district: DistrictId) => void;
  /** Leave cinematic focus and hand control back to the explorer. */
  resumeExploration: () => void;
  /** Close the info panel; resumes exploration if it was a cinematic focus. */
  closePanel: () => void;
  setQuality: (quality: QualitySetting) => void;
  degradeAutoTier: () => void;
  setReducedMotion: (reduced: boolean) => void;
  setCanvasReady: (ready: boolean) => void;
}

export const useCityStore = create<CityState>((set) => ({
  mode: "landing",
  controlMode: "cinematic",
  activeDistrict: null,
  panelDistrict: null,
  nearbyDistrict: null,
  navTarget: null,
  controlsHelpVisible: true,
  quality: "auto",
  autoTier: "high",
  reducedMotion: false,
  canvasReady: false,
  setMode: (mode) =>
    set({
      mode,
      // Every mode change resets the exploration session so re-entry replays
      // the cinematic reveal with a clean slate.
      controlMode: "cinematic",
      activeDistrict: null,
      panelDistrict: null,
      nearbyDistrict: null,
      navTarget: null,
      controlsHelpVisible: true,
    }),
  setControlMode: (controlMode) => set({ controlMode }),
  setActiveDistrict: (district) => set({ activeDistrict: district }),
  setPanelDistrict: (district) => set({ panelDistrict: district }),
  setNearbyDistrict: (district) => set({ nearbyDistrict: district }),
  setNavTarget: (district) => set({ navTarget: district }),
  setControlsHelpVisible: (visible) => set({ controlsHelpVisible: visible }),
  focusDistrict: (district) =>
    set({
      controlMode: "cinematic",
      activeDistrict: district,
      panelDistrict: district,
      navTarget: null,
    }),
  resumeExploration: () =>
    set({ controlMode: "player", activeDistrict: null, panelDistrict: null }),
  closePanel: () =>
    set((state) =>
      state.activeDistrict
        ? { controlMode: "player", activeDistrict: null, panelDistrict: null }
        : { panelDistrict: null },
    ),
  setQuality: (quality) => {
    try {
      window.localStorage.setItem(QUALITY_STORAGE_KEY, quality);
    } catch {
      // Storage unavailable (private mode) — quality still applies this session.
    }
    set({ quality });
  },
  degradeAutoTier: () =>
    set((state) => ({
      autoTier:
        state.autoTier === "high" ? "medium" : state.autoTier === "medium" ? "low" : "low",
    })),
  setReducedMotion: (reduced) => set({ reducedMotion: reduced }),
  setCanvasReady: (ready) => set({ canvasReady: ready }),
}));

export function readStoredQuality(): QualitySetting | null {
  try {
    const value = window.localStorage.getItem(QUALITY_STORAGE_KEY);
    if (value === "auto" || value === "high" || value === "medium" || value === "low") {
      return value;
    }
  } catch {
    // Ignore storage failures.
  }
  return null;
}

export function resolveTier(quality: QualitySetting, autoTier: QualityTier): QualityTier {
  return quality === "auto" ? autoTier : quality;
}
