"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { DISTRICT_MAP } from "@/lib/districts";
import { resolveTier, useCityStore } from "@/lib/store";
import DistrictSite from "./DistrictSite";

const district = DISTRICT_MAP["insights-tower"];
const ACCENT = district.accent;

const BAR_HEIGHTS = [0.9, 1.7, 1.2, 2.6, 2];

/**
 * Insights Tower — the analytics and modelling centre. Tallest silhouette in
 * the city: tapered segments, an orbital ring (models in training), a pulsing
 * beacon and a bar-chart forecourt.
 */
export default function InsightsTower() {
  const orbitRef = useRef<THREE.Group>(null);
  const beaconMat = useRef<THREE.MeshStandardMaterial>(null);
  const reducedMotion = useCityStore((s) => s.reducedMotion);
  const tier = useCityStore((s) => resolveTier(s.quality, s.autoTier));
  const ambientOff = reducedMotion || tier === "low";

  useFrame(({ clock }) => {
    if (ambientOff) return;
    const t = clock.getElapsedTime();
    if (orbitRef.current) {
      orbitRef.current.rotation.y = t * 0.45;
    }
    if (beaconMat.current) {
      beaconMat.current.emissiveIntensity = 2 + Math.sin(t * 2.2) * 1.2;
    }
  });

  return (
    <DistrictSite district={district}>
      {/* Tapered tower segments */}
      <mesh position={[0, 4, 0]}>
        <boxGeometry args={[6, 8, 6]} />
        <meshStandardMaterial color="#101a2c" roughness={0.55} metalness={0.35} />
      </mesh>
      <mesh position={[0, 11.4, 0]}>
        <boxGeometry args={[4.6, 7, 4.6]} />
        <meshStandardMaterial color="#0c1322" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[0, 17.8, 0]}>
        <boxGeometry args={[3.3, 6, 3.3]} />
        <meshStandardMaterial color="#101a2c" roughness={0.55} metalness={0.35} />
      </mesh>

      {/* Corner light strips on the base segment */}
      {[
        [-2.95, -2.95],
        [-2.95, 2.95],
        [2.95, -2.95],
        [2.95, 2.95],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 4, z]}>
          <boxGeometry args={[0.12, 8, 0.12]} />
          <meshStandardMaterial
            color="#000000"
            emissive={ACCENT}
            emissiveIntensity={1.4}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Orbital ring — models in training */}
      <group ref={orbitRef} position={[0, 13.5, 0]}>
        <mesh rotation-x={Math.PI / 2 + 0.42}>
          <torusGeometry args={[5.4, 0.1, 10, 60]} />
          <meshStandardMaterial
            color="#000000"
            emissive={ACCENT}
            emissiveIntensity={1.8}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[5.4, 0, 0]}>
          <sphereGeometry args={[0.3, 12, 12]} />
          <meshStandardMaterial
            color="#000000"
            emissive={ACCENT}
            emissiveIntensity={2.4}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Spire + beacon */}
      <mesh position={[0, 23, 0]}>
        <cylinderGeometry args={[0.08, 0.22, 4.5, 8]} />
        <meshStandardMaterial color="#18233a" roughness={0.4} metalness={0.6} />
      </mesh>
      <mesh position={[0, 25.5, 0]}>
        <sphereGeometry args={[0.34, 12, 12]} />
        <meshStandardMaterial
          ref={beaconMat}
          color="#000000"
          emissive={ACCENT}
          emissiveIntensity={2.6}
          toneMapped={false}
        />
      </mesh>

      {/* Bar-chart forecourt facing the plaza */}
      <group position={[0, 0.5, 4.6]}>
        {BAR_HEIGHTS.map((height, i) => (
          <mesh key={i} position={[(i - 2) * 0.85, height / 2, 0]}>
            <boxGeometry args={[0.55, height, 0.55]} />
            <meshStandardMaterial
              color="#0c1322"
              emissive={ACCENT}
              emissiveIntensity={0.55 + height * 0.35}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>
    </DistrictSite>
  );
}
