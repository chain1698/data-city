"use client";

import { Suspense, useEffect, useState } from "react";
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
  const closePanel = useCityStore((s) => s.closePanel);
  const setCanvasReady = useCityStore((s) => s.setCanvasReady);

  const tier = resolveTier(quality, autoTier);
  const preset = QUALITY_PRESETS[tier];

  // Antialiasing is a WebGL context-creation flag, so it can only be applied
  // once at mount time. Freezing it here (instead of keying the Canvas on it)
  // means quality-tier changes never remount the canvas — the player's
  // physics body, position and the rest of the scene graph all survive a
  // High <-> Eco cycle. dpr/bloom/reflections still update live via props.
  const [frozenAntialias] = useState(() => preset.antialias);

  useEffect(() => {
    return () => setCanvasReady(false);
  }, [setCanvasReady]);

  return (
    <Canvas
      dpr={preset.dpr}
      gl={{
        antialias: frozenAntialias,
        powerPreference: "high-performance",
        stencil: false,
      }}
      camera={{ fov: 55, near: 0.5, far: 420, position: INTRO_POSE.position }}
      onCreated={() => setCanvasReady(true)}
      onPointerMissed={() => closePanel()}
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
