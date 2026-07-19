"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { DISTRICT_MAP } from "@/lib/districts";
import { resolveTier, useCityStore } from "@/lib/store";
import DistrictSite from "./DistrictSite";

const district = DISTRICT_MAP["knowledge-library"];
const ACCENT = district.accent;

const SHELF_COUNT = 14;

/**
 * Knowledge Library — futuristic archive. A rotunda ringed with glowing data
 * shelves and a slow orbit of floating knowledge cards above the roof.
 */
export default function KnowledgeLibrary() {
  const cardsRef = useRef<THREE.Group>(null);
  const reducedMotion = useCityStore((s) => s.reducedMotion);
  const tier = useCityStore((s) => resolveTier(s.quality, s.autoTier));

  useFrame(({ clock }) => {
    if (reducedMotion || tier === "low" || !cardsRef.current) return;
    const t = clock.getElapsedTime();
    cardsRef.current.rotation.y = t * 0.18;
    cardsRef.current.position.y = 10.4 + Math.sin(t * 0.7) * 0.25;
  });

  return (
    <DistrictSite district={district}>
      {/* Rotunda */}
      <mesh position={[0, 3.5, 0]}>
        <cylinderGeometry args={[4.5, 4.8, 7, 28]} />
        <meshStandardMaterial color="#101a2c" roughness={0.55} metalness={0.35} />
      </mesh>

      {/* Data shelves — glowing spines around the rotunda */}
      {Array.from({ length: SHELF_COUNT }, (_, i) => {
        const angle = (i / SHELF_COUNT) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.sin(angle) * 4.62, 3.4, Math.cos(angle) * 4.62]}
            rotation-y={angle}
          >
            <boxGeometry args={[0.32, 4.6, 0.14]} />
            <meshStandardMaterial
              color="#000000"
              emissive={ACCENT}
              emissiveIntensity={0.8 + (i % 3) * 0.4}
              toneMapped={false}
            />
          </mesh>
        );
      })}

      {/* Stacked roof discs + lantern */}
      <mesh position={[0, 7.3, 0]}>
        <cylinderGeometry args={[5.1, 5.1, 0.5, 28]} />
        <meshStandardMaterial color="#0c1322" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[0, 8.1, 0]}>
        <cylinderGeometry args={[3.6, 3.6, 0.45, 24]} />
        <meshStandardMaterial color="#101a2c" roughness={0.55} metalness={0.35} />
      </mesh>
      <mesh position={[0, 8.85, 0]}>
        <cylinderGeometry args={[2.1, 2.1, 0.4, 20]} />
        <meshStandardMaterial color="#0c1322" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[0, 9.5, 0]}>
        <sphereGeometry args={[0.5, 16, 16]} />
        <meshStandardMaterial
          color="#000000"
          emissive={ACCENT}
          emissiveIntensity={2.2}
          toneMapped={false}
        />
      </mesh>

      {/* Orbiting knowledge cards */}
      <group ref={cardsRef} position={[0, 10.4, 0]}>
        {Array.from({ length: 6 }, (_, i) => {
          const angle = (i / 6) * Math.PI * 2;
          return (
            <mesh
              key={i}
              position={[Math.sin(angle) * 3, 0, Math.cos(angle) * 3]}
              rotation-y={angle + Math.PI / 2}
            >
              <planeGeometry args={[0.9, 0.6]} />
              <meshStandardMaterial
                color="#000000"
                emissive={ACCENT}
                emissiveIntensity={1.3}
                side={THREE.DoubleSide}
                toneMapped={false}
              />
            </mesh>
          );
        })}
      </group>

      {/* Entrance colonnade facing the plaza */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 2.1, 1.4, 5]}>
          <boxGeometry args={[0.6, 2.8, 0.6]} />
          <meshStandardMaterial color="#18233a" roughness={0.5} metalness={0.4} />
        </mesh>
      ))}
      <mesh position={[0, 3, 5]}>
        <boxGeometry args={[5.4, 0.4, 0.7]} />
        <meshStandardMaterial color="#0c1322" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[0, 2.72, 5.06]}>
        <boxGeometry args={[4.6, 0.08, 0.05]} />
        <meshStandardMaterial
          color="#000000"
          emissive={ACCENT}
          emissiveIntensity={1.8}
          toneMapped={false}
        />
      </mesh>
    </DistrictSite>
  );
}
