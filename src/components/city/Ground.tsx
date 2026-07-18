"use client";

import { useMemo } from "react";
import { MeshReflectorMaterial } from "@react-three/drei";
import * as THREE from "three";
import { CITY_RADIUS, DISTRICTS } from "@/lib/districts";
import { createPlazaTexture } from "@/lib/textures";

const PLAZA_RADIUS = 16;
const ROAD_WIDTH = 4.4;

/** One road strip from the plaza edge to a district platform. */
function Road({ angle, accent }: { angle: number; accent: string }) {
  const inner = PLAZA_RADIUS - 1;
  const outer = CITY_RADIUS - 6.5;
  const length = outer - inner;
  const mid = inner + length / 2;

  return (
    <group rotation-y={angle}>
      <group position={[0, 0, mid]}>
        {/* Wet asphalt: dark, slightly metallic so the key light leaves a sheen. */}
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]}>
          <planeGeometry args={[ROAD_WIDTH, length]} />
          <meshStandardMaterial color="#070b13" roughness={0.32} metalness={0.55} />
        </mesh>
        {/* Neon guide lines, colour-coded per district for wayfinding. */}
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * (ROAD_WIDTH / 2 + 0.1), 0.04, 0]}>
            <boxGeometry args={[0.14, 0.05, length]} />
            <meshStandardMaterial
              color="#000000"
              emissive={accent}
              emissiveIntensity={1.9}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export default function Ground({ reflectionResolution }: { reflectionResolution: number }) {
  const plazaTexture = useMemo(() => {
    const texture = createPlazaTexture();
    texture.repeat.set(3, 3);
    return texture;
  }, []);

  return (
    <group>
      {/* Base ground — swallows everything outside the lit areas. */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.05, 0]}>
        <planeGeometry args={[560, 560]} />
        <meshStandardMaterial color="#04070d" roughness={1} metalness={0} />
      </mesh>

      {/* Central plaza — the one reflective surface in the city. */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, 0]}>
        <circleGeometry args={[PLAZA_RADIUS, 64]} />
        {reflectionResolution > 0 ? (
          <MeshReflectorMaterial
            resolution={reflectionResolution}
            blur={[240, 80]}
            mixBlur={0.9}
            mixStrength={2.4}
            depthScale={0.6}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            mirror={0.55}
            color="#0a1120"
            metalness={0.5}
            roughness={0.55}
            map={plazaTexture}
          />
        ) : (
          <meshStandardMaterial
            color="#0a1120"
            metalness={0.6}
            roughness={0.25}
            map={plazaTexture}
          />
        )}
      </mesh>

      {/* Plaza rim + inner core ring. */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.04, 0]}>
        <ringGeometry args={[PLAZA_RADIUS - 0.35, PLAZA_RADIUS, 96]} />
        <meshStandardMaterial
          color="#000000"
          emissive="#37e0ff"
          emissiveIntensity={1.6}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.04, 0]}>
        <ringGeometry args={[5.7, 5.95, 64]} />
        <meshStandardMaterial
          color="#000000"
          emissive="#37e0ff"
          emissiveIntensity={1.2}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      {DISTRICTS.map((district) => (
        <Road key={district.id} angle={district.angle} accent={district.accent} />
      ))}
    </group>
  );
}
