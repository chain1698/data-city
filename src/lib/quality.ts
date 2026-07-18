export type QualityTier = "high" | "medium" | "low";
export type QualitySetting = "auto" | QualityTier;

export interface QualityPreset {
  /** Device pixel ratio range passed to the canvas. */
  dpr: [number, number];
  /** Resolution of the plaza reflection render target. 0 disables reflections. */
  reflectionResolution: number;
  bloom: boolean;
  antialias: boolean;
  /** Number of instanced skyline buildings. */
  skylineCount: number;
  sparkles: boolean;
  stars: boolean;
}

export const QUALITY_PRESETS: Record<QualityTier, QualityPreset> = {
  high: {
    dpr: [1, 1.5],
    reflectionResolution: 512,
    bloom: true,
    antialias: true,
    skylineCount: 150,
    sparkles: true,
    stars: true,
  },
  medium: {
    dpr: [1, 1.25],
    reflectionResolution: 256,
    bloom: true,
    antialias: true,
    skylineCount: 110,
    sparkles: false,
    stars: true,
  },
  low: {
    dpr: [0.85, 1],
    reflectionResolution: 0,
    bloom: false,
    antialias: false,
    skylineCount: 70,
    sparkles: false,
    stars: false,
  },
};

export const QUALITY_LABELS: Record<QualitySetting, string> = {
  auto: "Auto",
  high: "High",
  medium: "Balanced",
  low: "Eco",
};

export const QUALITY_ORDER: QualitySetting[] = ["auto", "high", "medium", "low"];
