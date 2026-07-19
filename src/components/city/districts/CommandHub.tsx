"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { DISTRICT_MAP } from "@/lib/districts";
import { resolveTier, useCityStore } from "@/lib/store";
import DistrictSite from "./DistrictSite";

const district = DISTRICT_MAP["command-hub"];
const ACCENT = district.accent;

/**
 * Command Hub — projects and deployment headquarters. A hexagonal control
 * complex with a floating command halo, comms mast and a deployment pad.
 */
export default function CommandHub() {
  const haloRef = useRef<THREE.Mesh>(null);
  const beaconMat = useRef<THREE.MeshStandardMaterial>(null);
  const padRingMat = useRef<THREE.MeshStandardMaterial>(null);
  const reducedMotion = useCityStore((s) => s.reducedMotion);
  const tier = useCityStore((s) => resolveTier(s.quality, s.autoTier));
  // Ambient decoration is additive and purely cosmetic — off on Eco and
  // under reduced motion, never gating anything that reads as "broken".
  const ambientOff = reducedMotion || tier === "low";

  useFrame(({ clock }) => {
    if (ambientOff) return;
    const t = clock.getElapsedTime();
    if (haloRef.current) {
      haloRef.current.rotation.z = t * 0.3;
      haloRef.current.position.y = 7.1 + Math.sin(t * 0.9) * 0.15;
    }
    if (beaconMat.current) {
      // Slow "deployment status" blink.
      beaconMat.current.emissiveIntensity = 1.2 + (Math.sin(t * 4) > 0.4 ? 2.2 : 0);
    }
    if (padRingMat.current) {
      padRingMat.current.emissiveIntensity = 1.2 + Math.sin(t * 1.6) * 0.6;
    }
  });

  return (
    <DistrictSite district={district}>
      {/* Hexagonal command complex */}
      <mesh position={[0, 2, 0]}>
        <cylinderGeometry args={[5.2, 5.8, 4, 6]} />
        <meshStandardMaterial
          color="#101a2c"
          roughness={0.55}
          metalness={0.35}
          flatShading
        />
      </mesh>
      <mesh position={[0, 5.1, 0]}>
        <cylinderGeometry args={[3.4, 4.1, 2.4, 6]} />
        <meshStandardMaterial
          color="#0c1322"
          roughness={0.5}
          metalness={0.4}
          flatShading
        />
      </mesh>

      {/* Status lights on the hex faces */}
      {Array.from({ length: 6 }, (_, i) => {
        const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
        return (
          <mesh
            key={i}
            position={[Math.sin(angle) * 5.06, 2.6, Math.cos(angle) * 5.06]}
            rotation-y={angle}
          >
            <planeGeometry args={[1.6, 0.16]} />
            <meshStandardMaterial
              color="#000000"
              emissive={ACCENT}
              emissiveIntensity={1.5}
              toneMapped={false}
            />
          </mesh>
        );
      })}

      {/* Floating command halo */}
      <mesh ref={haloRef} position={[0, 7.1, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[4.5, 0.13, 10, 60]} />
        <meshStandardMaterial
          color="#000000"
          emissive={ACCENT}
          emissiveIntensity={1.9}
          toneMapped={false}
        />
      </mesh>

      {/* Comms mast */}
      <mesh position={[0, 9.4, 0]}>
        <cylinderGeometry args={[0.1, 0.18, 5.4, 8]} />
        <meshStandardMaterial color="#18233a" roughness={0.4} metalness={0.6} />
      </mesh>
      {[0.9, 1.7].map((y, i) => (
        <mesh key={i} position={[0, 10.4 + y, 0]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.04, 0.04, 1.8 - i * 0.7, 6]} />
          <meshStandardMaterial color="#18233a" roughness={0.4} metalness={0.6} />
        </mesh>
      ))}
      <mesh position={[0, 12.4, 0]}>
        <sphereGeometry args={[0.26, 12, 12]} />
        <meshStandardMaterial
          ref={beaconMat}
          color="#000000"
          emissive={ACCENT}
          emissiveIntensity={2.4}
          toneMapped={false}
        />
      </mesh>

      {/* Deployment pad */}
      <group position={[4.6, 0.5, 3.4]}>
        <mesh>
          <cylinderGeometry args={[2.1, 2.3, 0.3, 24]} />
          <meshStandardMaterial color="#0c1322" roughness={0.5} metalness={0.4} />
        </mesh>
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.16, 0]}>
          <ringGeometry args={[1.55, 1.8, 40]} />
          <meshStandardMaterial
            ref={padRingMat}
            color="#000000"
            emissive={ACCENT}
            emissiveIntensity={1.5}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
      </group>
    </DistrictSite>
  );
}
