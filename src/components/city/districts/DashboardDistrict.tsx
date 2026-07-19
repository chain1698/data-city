"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { DISTRICT_MAP } from "@/lib/districts";
import { resolveTier, useCityStore } from "@/lib/store";
import DistrictSite from "./DistrictSite";

const district = DISTRICT_MAP["dashboard-district"];
const ACCENT = district.accent;

const STRUCTURE = { color: "#101a2c", roughness: 0.55, metalness: 0.35 };

interface Screen {
  position: [number, number, number];
  rotationY: number;
  size: [number, number];
  tint: string;
  phase: number;
}

/**
 * Dashboard District — a visualisation tower whose facades are grids of live
 * data screens, plus a broadcast antenna with a blinking beacon.
 */
export default function DashboardDistrict() {
  const reducedMotion = useCityStore((s) => s.reducedMotion);
  const tier = useCityStore((s) => resolveTier(s.quality, s.autoTier));
  const ambientOff = reducedMotion || tier === "low";
  const screenMats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const beaconMat = useRef<THREE.MeshStandardMaterial>(null);

  const screens = useMemo<Screen[]>(() => {
    const list: Screen[] = [];
    // Front face (toward plaza, local +z) and side face (local +x).
    const faces: { rotationY: number; pos: (col: number) => [number, number] }[] = [
      { rotationY: 0, pos: (col) => [(col - 1) * 1.55, 2.56] },
      { rotationY: Math.PI / 2, pos: (col) => [2.56, (col - 1) * 1.55] },
    ];
    for (const face of faces) {
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 3; col++) {
          const [x, z] = face.pos(col);
          list.push({
            position: [x, 4.6 + row * 2.15, z],
            rotationY: face.rotationY,
            size: [1.35, 0.95],
            tint: (row + col) % 5 === 3 ? "#ffb45c" : ACCENT,
            phase: row * 1.3 + col * 2.1,
          });
        }
      }
    }
    return list;
  }, []);

  useFrame(({ clock }) => {
    if (ambientOff) return;
    const t = clock.getElapsedTime();
    screenMats.current.forEach((mat, i) => {
      if (!mat) return;
      const screen = screens[i];
      mat.emissiveIntensity = 1.05 + Math.sin(t * 1.4 + screen.phase) * 0.45;
    });
    if (beaconMat.current) {
      beaconMat.current.emissiveIntensity = 1.5 + Math.sin(t * 3.2) * 1.4;
    }
  });

  return (
    <DistrictSite district={district}>
      {/* Podium + tower shaft */}
      <mesh position={[0, 1.25, 0]}>
        <boxGeometry args={[7.4, 2.5, 7.4]} />
        <meshStandardMaterial {...STRUCTURE} />
      </mesh>
      <mesh position={[0, 8.75, 0]}>
        <boxGeometry args={[5, 12.5, 5]} />
        <meshStandardMaterial color="#0c1322" roughness={0.5} metalness={0.4} />
      </mesh>

      {/* Data screens */}
      {screens.map((screen, i) => (
        <mesh key={i} position={screen.position} rotation-y={screen.rotationY}>
          <planeGeometry args={screen.size} />
          <meshStandardMaterial
            ref={(mat) => {
              screenMats.current[i] = mat;
            }}
            color="#000000"
            emissive={screen.tint}
            emissiveIntensity={1.2}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Broadcast antenna */}
      <mesh position={[0, 16.6, 0]}>
        <cylinderGeometry args={[0.09, 0.16, 3.6, 8]} />
        <meshStandardMaterial color="#18233a" roughness={0.4} metalness={0.6} />
      </mesh>
      <mesh position={[0, 18.6, 0]}>
        <sphereGeometry args={[0.24, 12, 12]} />
        <meshStandardMaterial
          ref={beaconMat}
          color="#000000"
          emissive={ACCENT}
          emissiveIntensity={2}
          toneMapped={false}
        />
      </mesh>
    </DistrictSite>
  );
}
