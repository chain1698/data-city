"use client";

import { useRef, useState, type ReactNode } from "react";
import { Html, useCursor } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { District } from "@/lib/districts";
import { useCityStore } from "@/lib/store";

interface DistrictSiteProps {
  district: District;
  children: ReactNode;
}

/** Bobbing objective beacon shown when this district is the nav target. */
function NavMarker({ accent, height }: { accent: string; height: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.position.y = height + Math.sin(t * 2.2) * 0.45;
    ref.current.rotation.y = t * 1.6;
  });
  return (
    <group ref={ref} position={[0, height, 0]}>
      <mesh rotation-x={Math.PI}>
        <coneGeometry args={[0.65, 1.2, 4]} />
        <meshStandardMaterial
          color="#000000"
          emissive={accent}
          emissiveIntensity={2.6}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

/**
 * Shared shell for every district: platform, accent rim, local light,
 * holographic label and interactions. In player mode a click inspects the
 * district (info panel only); in cinematic mode it flies the camera there.
 */
export default function DistrictSite({ district, children }: DistrictSiteProps) {
  const active = useCityStore((s) => s.activeDistrict) === district.id;
  const nearby = useCityStore((s) => s.nearbyDistrict) === district.id;
  const isNavTarget = useCityStore((s) => s.navTarget) === district.id;
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);

  const lit = active || hovered || nearby;

  return (
    <group
      position={district.position}
      rotation-y={district.angle + Math.PI}
      onClick={(event) => {
        event.stopPropagation();
        const store = useCityStore.getState();
        if (store.controlMode === "player") {
          store.setPanelDistrict(district.id);
        } else {
          store.focusDistrict(district.id);
        }
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Platform */}
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[8, 8.7, 0.5, 32]} />
        <meshStandardMaterial color="#0a1120" roughness={0.6} metalness={0.35} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.52, 0]}>
        <ringGeometry args={[7.55, 8, 64]} />
        <meshStandardMaterial
          color="#000000"
          emissive={district.accent}
          emissiveIntensity={lit ? 2.6 : 1.1}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      <pointLight
        position={[0, 7, 0]}
        color={district.accent}
        intensity={active || nearby ? 30 : 12}
        distance={30}
      />

      {/* Entrance portal — shared primitive for every district, facing the
          plaza/road side. Glow brightens with proximity (the same `lit`
          state driving the rim ring), giving the entrance a single, legible
          "this is the way in" treatment before any prompt text appears. */}
      <group position={[0, 0, 8.3]}>
        {[-1.7, 1.7].map((x) => (
          <mesh key={x} position={[x, 2.1, 0]}>
            <boxGeometry args={[0.45, 4.2, 0.45]} />
            <meshStandardMaterial color="#0a1120" roughness={0.55} metalness={0.4} />
          </mesh>
        ))}
        <mesh position={[0, 4.3, 0]}>
          <boxGeometry args={[3.85, 0.4, 0.5]} />
          <meshStandardMaterial color="#0a1120" roughness={0.55} metalness={0.4} />
        </mesh>
        <mesh position={[0, 4.05, 0.26]}>
          <boxGeometry args={[3.6, 0.06, 0.05]} />
          <meshStandardMaterial
            color="#000000"
            emissive={district.accent}
            emissiveIntensity={lit ? 2.4 : 1}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 2.1, 0]}>
          <planeGeometry args={[2.9, 3.9]} />
          <meshStandardMaterial
            color="#000000"
            emissive={district.accent}
            emissiveIntensity={lit ? 0.5 : 0.16}
            transparent
            opacity={0.24}
            side={THREE.DoubleSide}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>

      {children}

      {isNavTarget && <NavMarker accent={district.accent} height={district.labelHeight - 3} />}

      <Html
        position={[0, district.labelHeight, 0]}
        center
        distanceFactor={38}
        zIndexRange={[10, 0]}
      >
        <div
          className="district-label relative rounded-sm px-4 py-2 text-center"
          style={{ "--label-accent": district.accent } as React.CSSProperties}
        >
          <p className="font-mono text-[9px] tracking-[0.3em]" style={{ color: district.accent }}>
            {active ? "● FOCUSED" : isNavTarget ? "▼ OBJECTIVE" : "DISTRICT"}
          </p>
          <p className="text-base font-semibold tracking-tight text-foreground">
            {district.name}
          </p>
        </div>
      </Html>
    </group>
  );
}
