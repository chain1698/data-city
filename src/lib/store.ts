"use client";

import { create } from "zustand";
import type { DistrictId } from "./districts";
import type { HubStationId } from "./profile";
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
const INTRO_STORAGE_KEY = "data-city-intro-seen";
const MINIMAP_STORAGE_KEY = "data-city-minimap";
/** Cooldown after any interior transition ends, refusing an instant re-trigger. */
const TRANSITION_COOLDOWN_MS = 500;

/** A generic interior exhibit reading panel (non-Command-Hub districts). */
export interface ExhibitPanelTarget {
  districtId: DistrictId;
  index: number;
}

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
  /** District interior the explorer is currently inside. */
  interior: DistrictId | null;
  /**
   * Pending fade transition. `target` is the interior being entered, or null
   * when returning to the plaza. The fade overlay drives commit/end.
   */
  interiorTransition: { target: DistrictId | null } | null;
  /** Timestamp (ms) until which a new requestInterior() call is refused. */
  transitionCooldownUntil: number;
  /** True while the explorer stands at an interior's exit gate. */
  nearExit: boolean;
  /** True while the skippable entry introduction captions are playing. */
  introActive: boolean;
  /** Command Hub station the explorer is standing at (interior only). */
  hubNearby: HubStationId | null;
  /** Command Hub reading panel currently open — movement pauses while set. */
  hubPanel: HubStationId | null;
  /** Nearest generic-interior exhibit index the explorer is standing at. */
  exhibitNearby: number | null;
  /** Generic-interior exhibit reading panel currently open — pauses movement. */
  exhibitPanel: ExhibitPanelTarget | null;
  controlsHelpVisible: boolean;
  quality: QualitySetting;
  /** Tier used when quality is "auto"; degraded by the performance monitor. */
  autoTier: QualityTier;
  reducedMotion: boolean;
  /** True while the WebGL canvas is mounted and its context was created. */
  canvasReady: boolean;
  /** Right-side radar HUD visibility, persisted. */
  minimapVisible: boolean;
  setMode: (mode: AppMode) => void;
  setControlMode: (controlMode: ControlMode) => void;
  setActiveDistrict: (district: DistrictId | null) => void;
  setPanelDistrict: (district: DistrictId | null) => void;
  setNearbyDistrict: (district: DistrictId | null) => void;
  setNavTarget: (district: DistrictId | null) => void;
  /** Start the fade into a district interior (or back to the plaza if null). */
  requestInterior: (target: DistrictId | null) => void;
  /** Swap the world while the fade overlay is fully opaque. */
  commitInterior: () => void;
  /** Clear the transition once the fade back in has finished. */
  endInteriorTransition: () => void;
  setNearExit: (nearExit: boolean) => void;
  /** Begin the entry introduction (cinematic mode only, first visit). */
  startIntro: () => void;
  /** Finish or skip the intro: persist seen, hand control to the explorer. */
  completeIntro: () => void;
  setHubNearby: (station: HubStationId | null) => void;
  setHubPanel: (station: HubStationId | null) => void;
  setExhibitNearby: (index: number | null) => void;
  /** Open a generic-interior exhibit's reading panel (mirrors setHubPanel). */
  setExhibitPanel: (target: ExhibitPanelTarget | null) => void;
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
  setMinimapVisible: (visible: boolean) => void;
  toggleMinimap: () => void;
}

export const useCityStore = create<CityState>((set) => ({
  mode: "landing",
  controlMode: "cinematic",
  activeDistrict: null,
  panelDistrict: null,
  nearbyDistrict: null,
  navTarget: null,
  interior: null,
  interiorTransition: null,
  transitionCooldownUntil: 0,
  nearExit: false,
  introActive: false,
  hubNearby: null,
  hubPanel: null,
  exhibitNearby: null,
  exhibitPanel: null,
  controlsHelpVisible: true,
  quality: "auto",
  autoTier: "high",
  reducedMotion: false,
  canvasReady: false,
  minimapVisible: true,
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
      interior: null,
      interiorTransition: null,
      nearExit: false,
      introActive: false,
      hubNearby: null,
      hubPanel: null,
      exhibitNearby: null,
      exhibitPanel: null,
      controlsHelpVisible: true,
    }),
  setControlMode: (controlMode) => set({ controlMode }),
  setActiveDistrict: (district) => set({ activeDistrict: district }),
  setPanelDistrict: (district) => set({ panelDistrict: district }),
  setNearbyDistrict: (district) => set({ nearbyDistrict: district }),
  setNavTarget: (district) => set({ navTarget: district }),
  requestInterior: (target) =>
    set((state) => {
      // Only from on-foot exploration, one transition at a time, no-op moves.
      if (state.controlMode !== "player") return {};
      if (state.interiorTransition || target === state.interior) return {};
      // Refuses an instant re-trigger for a short window after the previous
      // transition finished (e.g. rapid repeated E/F presses at a boundary).
      if (Date.now() < state.transitionCooldownUntil) return {};
      return {
        interiorTransition: { target },
        panelDistrict: null,
        navTarget: target ? null : state.navTarget,
      };
    }),
  commitInterior: () =>
    set((state) =>
      state.interiorTransition
        ? {
            interior: state.interiorTransition.target,
            panelDistrict: null,
            nearbyDistrict: null,
            nearExit: false,
            hubNearby: null,
            hubPanel: null,
            exhibitNearby: null,
            exhibitPanel: null,
          }
        : {},
    ),
  endInteriorTransition: () =>
    set({ interiorTransition: null, transitionCooldownUntil: Date.now() + TRANSITION_COOLDOWN_MS }),
  setNearExit: (nearExit) => set({ nearExit }),
  startIntro: () =>
    set((state) =>
      // Only meaningful during the cinematic reveal on a first visit.
      state.controlMode === "cinematic" && !state.activeDistrict ? { introActive: true } : {},
    ),
  completeIntro: () => {
    markIntroSeen();
    set((state) => ({
      introActive: false,
      // Hand control to the explorer unless a cinematic focus is in flight.
      ...(state.controlMode === "cinematic" && !state.activeDistrict
        ? { controlMode: "player" as const }
        : {}),
    }));
  },
  setHubNearby: (station) => set({ hubNearby: station }),
  setHubPanel: (station) => set({ hubPanel: station }),
  setExhibitNearby: (index) => set({ exhibitNearby: index }),
  setExhibitPanel: (target) => set({ exhibitPanel: target }),
  setControlsHelpVisible: (visible) => set({ controlsHelpVisible: visible }),
  focusDistrict: (district) =>
    set((state) =>
      // Cinematic focus flights only exist out in the plaza, after the intro.
      state.interior || state.interiorTransition || state.introActive
        ? {}
        : {
            controlMode: "cinematic",
            activeDistrict: district,
            panelDistrict: district,
            navTarget: null,
          },
    ),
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
  setMinimapVisible: (visible) => {
    try {
      window.localStorage.setItem(MINIMAP_STORAGE_KEY, visible ? "1" : "0");
    } catch {
      // Storage unavailable (private mode) — the setting still applies this session.
    }
    set({ minimapVisible: visible });
  },
  toggleMinimap: () => {
    const next = !useCityStore.getState().minimapVisible;
    useCityStore.getState().setMinimapVisible(next);
  },
}));

/**
 * True while any cursor-demanding overlay or transition owns the view:
 * movement, camera drag and wheel zoom are all refused while this is true.
 * Single source of truth for the "movement lock" concept (also exposed on
 * __DC_DEBUG.store().movementLocked for automation).
 */
export function isExplorationLocked(state: CityState): boolean {
  return Boolean(
    state.hubPanel ||
      state.exhibitPanel ||
      state.introActive ||
      state.panelDistrict ||
      state.interiorTransition,
  );
}

export function readIntroSeen(): boolean {
  try {
    return window.localStorage.getItem(INTRO_STORAGE_KEY) === "1";
  } catch {
    // Storage unavailable — treat as unseen; the intro stays skippable anyway.
    return false;
  }
}

function markIntroSeen(): void {
  try {
    window.localStorage.setItem(INTRO_STORAGE_KEY, "1");
  } catch {
    // Storage unavailable — the intro may replay next visit; acceptable.
  }
}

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

/** Reads the persisted minimap visibility, defaulting to visible (true). */
export function readStoredMinimapVisible(): boolean {
  try {
    const value = window.localStorage.getItem(MINIMAP_STORAGE_KEY);
    if (value === "0") return false;
    if (value === "1") return true;
  } catch {
    // Ignore storage failures — default stays visible.
  }
  return true;
}
