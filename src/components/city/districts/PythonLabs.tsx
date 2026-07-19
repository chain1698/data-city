"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { DISTRICT_MAP } from "@/lib/districts";
import { resolveTier, useCityStore } from "@/lib/store";
import DistrictSite from "./DistrictSite";

const district = DISTRICT_MAP["python-labs"];
const ACCENT = district.accent;

const STRUCTURE = { color: "#101a2c", roughness: 0.55, metalness: 0.35 };

/**
 * Python Labs — experimental research facility. A central reactor with
 * rotating containment rings, flanked by lab wings connected by pipes.
 */
export default function PythonLabs() {
  const ringsRef = useRef<THREE.Group>(null);
  const reducedMotion = useCityStore((s) => s.reducedMotion);
  const tier = useCityStore((s) => resolveTier(s.quality, s.autoTier));

  useFrame(({ clock }) => {
    if (reducedMotion || tier === "low" || !ringsRef.current) return;
    const t = clock.getElapsedTime();
    ringsRef.current.rotation.y = t * 0.35;
    ringsRef.current.children.forEach((ring, i) => {
      ring.rotation.x = Math.sin(t * 0.4 + i * 1.7) * 0.12;
    });
  });

  return (
    <DistrictSite district={district}>
      {/* Reactor vessel */}
      <mesh position={[0, 3.5, 0]}>
        <cylinderGeometry args={[2.9, 3.3, 6, 24]} />
        <meshStandardMaterial {...STRUCTURE} />
      </mesh>
      {/* Observation band */}
      <mesh position={[0, 4.1, 0]}>
        <cylinderGeometry args={[2.95, 2.95, 0.7, 24, 1, true]} />
        <meshStandardMaterial
          color="#000000"
          emissive={ACCENT}
          emissiveIntensity={1.8}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
      {/* Dome */}
      <mesh position={[0, 6.5, 0]}>
        <sphereGeometry args={[2.9, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#0c1322" roughness={0.4} metalness={0.5} />
      </mesh>
      <mesh position={[0, 9.4, 0]}>
        <sphereGeometry args={[0.28, 12, 12]} />
        <meshStandardMaterial
          color="#000000"
          emissive={ACCENT}
          emissiveIntensity={2.6}
          toneMapped={false}
        />
      </mesh>

      {/* Containment rings */}
      <group ref={ringsRef} position={[0, 3.6, 0]}>
        {[-1.4, 0, 1.5].map((y, i) => (
          <mesh key={i} position={[0, y, 0]} rotation-x={Math.PI / 2}>
            <torusGeometry args={[3.9 - i * 0.25, 0.09, 10, 48]} />
            <meshStandardMaterial
              color="#000000"
              emissive={ACCENT}
              emissiveIntensity={1.7}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>

      {/* Lab wings */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 5, 0, 0.6]}>
          <mesh position={[0, 1.5, 0]}>
            <boxGeometry args={[3.4, 3, 4.2]} />
            <meshStandardMaterial {...STRUCTURE} />
          </mesh>
          <mesh position={[0, 1.5, 2.12]}>
            <boxGeometry args={[2.6, 0.5, 0.05]} />
            <meshStandardMaterial
              color="#000000"
              emissive={ACCENT}
              emissiveIntensity={1.3}
              toneMapped={false}
            />
          </mesh>
          {/* Feed pipe into the reactor */}
          <mesh position={[side * -1.6, 2.4, -0.6]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.22, 0.22, 3, 10]} />
            <meshStandardMaterial color="#18233a" roughness={0.4} metalness={0.6} />
          </mesh>
        </group>
      ))}
    </DistrictSite>
  );
}
