"use client";

import { Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { INTRO_POSE } from "@/lib/districts";
import { QUALITY_PRESETS } from "@/lib/quality";
import { resolveTier, useCityStore } from "@/lib/store";
import CityScene from "./CityScene";

export default function CityCanvas() {
  const quality = useCityStore((s) => s.quality);
  const autoTier = useCityStore((s) => s.autoTier);
  const degradeAutoTier = useCityStore((s) => s.degradeAutoTier);
  const setActiveDistrict = useCityStore((s) => s.setActiveDistrict);
  const setCanvasReady = useCityStore((s) => s.setCanvasReady);

  const tier = resolveTier(quality, autoTier);
  const preset = QUALITY_PRESETS[tier];

  useEffect(() => {
    return () => setCanvasReady(false);
  }, [setCanvasReady]);

  return (
    <Canvas
      // Antialiasing is a context-creation flag — remount the canvas when it flips.
      key={preset.antialias ? "aa" : "noaa"}
      dpr={preset.dpr}
      gl={{
        antialias: preset.antialias,
        powerPreference: "high-performance",
        stencil: false,
      }}
      camera={{ fov: 55, near: 0.5, far: 420, position: INTRO_POSE.position }}
      onCreated={() => setCanvasReady(true)}
      onPointerMissed={() => setActiveDistrict(null)}
    >
      <Suspense fallback={null}>
        <CityScene tier={tier} />
      </Suspense>
      {quality === "auto" && (
        <PerformanceMonitor flipflops={2} onDecline={degradeAutoTier} />
      )}
      {preset.bloom && (
        <EffectComposer multisampling={0}>
          <Bloom
            mipmapBlur
            intensity={0.7}
            luminanceThreshold={1.05}
            luminanceSmoothing={0.2}
            radius={0.75}
          />
        </EffectComposer>
      )}
    </Canvas>
  );
}
