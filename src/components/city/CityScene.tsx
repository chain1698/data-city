"use client";

import { useEffect } from "react";
import { Stars } from "@react-three/drei";
import { Physics } from "@react-three/rapier";
import type { QualityTier } from "@/lib/quality";
import { QUALITY_PRESETS } from "@/lib/quality";
import { useCityStore } from "@/lib/store";
import CameraRig from "./CameraRig";
import Ground from "./Ground";
import Skyline from "./Skyline";
import DataCore from "./DataCore";
import WorldColliders from "./WorldColliders";
import PlayerCharacter from "./player/PlayerCharacter";
import InteriorScene from "./interiors/InteriorScene";
import PythonLabs from "./districts/PythonLabs";
import DashboardDistrict from "./districts/DashboardDistrict";
import InsightsTower from "./districts/InsightsTower";
import KnowledgeLibrary from "./districts/KnowledgeLibrary";
import CommandHub from "./districts/CommandHub";

const ATMOSPHERE = "#060a13";
/** Length of the cinematic reveal before control is handed to the explorer. */
const INTRO_HANDOFF_MS = 4500;

export default function CityScene({ tier }: { tier: QualityTier }) {
  const preset = QUALITY_PRESETS[tier];
  const controlMode = useCityStore((s) => s.controlMode);
  const interior = useCityStore((s) => s.interior);
  const introActive = useCityStore((s) => s.introActive);

  // Cinematic reveal → third-person handoff. While the narrative intro is
  // playing, IntroOverlay owns the handoff (completeIntro); this timer only
  // covers returning visitors who see no captions. If the visitor
  // cinematically focuses a district in the meantime, the handoff waits.
  useEffect(() => {
    if (controlMode !== "cinematic" || introActive) return;
    const timer = window.setTimeout(() => {
      const store = useCityStore.getState();
      if (store.controlMode === "cinematic" && !store.activeDistrict && !store.introActive) {
        store.setControlMode("player");
      }
    }, INTRO_HANDOFF_MS);
    return () => window.clearTimeout(timer);
  }, [controlMode, introActive]);

  return (
    <>
      <color attach="background" args={[ATMOSPHERE]} />
      <fogExp2 attach="fog" args={[ATMOSPHERE, 0.0085]} />

      {/* Baked-looking lighting: one hemisphere fill + one cool "moon" key. */}
      <hemisphereLight args={["#39557e", "#0a0f1c", 0.55]} />
      <directionalLight position={[36, 54, 20]} intensity={0.7} color="#9db8e8" />

      <Physics gravity={[0, -22, 0]} colliders={false}>
        <CameraRig />
        <PlayerCharacter />
        {interior ? (
          // Indoors the plaza unmounts entirely — the interior is the world.
          <InteriorScene districtId={interior} />
        ) : (
          <>
            <WorldColliders />
            <Ground reflectionResolution={preset.reflectionResolution} />
            <DataCore sparkles={preset.sparkles} />

            <PythonLabs />
            <DashboardDistrict />
            <InsightsTower />
            <KnowledgeLibrary />
            <CommandHub />
          </>
        )}
      </Physics>

      {!interior && <Skyline count={preset.skylineCount} />}

      {preset.stars && !interior && (
        <Stars radius={230} depth={40} count={1400} factor={3.2} saturation={0} fade speed={0.5} />
      )}
    </>
  );
}
