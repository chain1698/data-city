"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { useCityStore } from "@/lib/store";

/**
 * Plaza centrepiece: a rotating wireframe "data core" beaming into the sky —
 * the city's data heart and the visual anchor of the overview shot.
 */
export default function DataCore({ sparkles }: { sparkles: boolean }) {
  const coreRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const reducedMotion = useCityStore((s) => s.reducedMotion);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.25;
      coreRef.current.rotation.x = Math.sin(t * 0.2) * 0.15;
      coreRef.current.position.y = 3.4 + Math.sin(t * 0.8) * 0.18;
    }
    if (innerRef.current) {
      const pulse = 1 + Math.sin(t * 2) * 0.08;
      innerRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group>
      {/* Pedestal */}
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[2.4, 2.8, 0.7, 32]} />
        <meshStandardMaterial color="#0d1526" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.72, 0]}>
        <ringGeometry args={[1.9, 2.15, 48]} />
        <meshStandardMaterial
          color="#000000"
          emissive="#37e0ff"
          emissiveIntensity={2.2}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      {/* Rotating wireframe core */}
      <mesh ref={coreRef} position={[0, 3.4, 0]}>
        <icosahedronGeometry args={[1.7, 1]} />
        <meshBasicMaterial color="#37e0ff" wireframe transparent opacity={0.85} />
      </mesh>
      <mesh ref={innerRef} position={[0, 3.4, 0]}>
        <sphereGeometry args={[0.62, 20, 20]} />
        <meshStandardMaterial
          color="#000000"
          emissive="#7deaff"
          emissiveIntensity={3}
          toneMapped={false}
        />
      </mesh>

      {/* Data beam into the sky */}
      <mesh position={[0, 15, 0]}>
        <cylinderGeometry args={[0.45, 1.3, 28, 12, 1, true]} />
        <meshBasicMaterial
          color="#37e0ff"
          transparent
          opacity={0.09}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <pointLight position={[0, 4.5, 0]} color="#37e0ff" intensity={36} distance={34} />

      {sparkles && (
        <Sparkles
          count={46}
          scale={[13, 8, 13]}
          position={[0, 4, 0]}
          size={1.7}
          speed={0.35}
          opacity={0.55}
          color="#7deaff"
        />
      )}
    </group>
  );
}
