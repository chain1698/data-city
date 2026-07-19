"use client";

import { useRef } from "react";
import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { CuboidCollider, CylinderCollider, RigidBody } from "@react-three/rapier";
import * as THREE from "three";
import type { DistrictId } from "@/lib/districts";
import { DISTRICT_MAP } from "@/lib/districts";
import { INTERIORS, type InteriorExhibit } from "@/lib/interiors";
import { useCityStore } from "@/lib/store";
import InteriorRoom, { polar, TRIM } from "./InteriorRoom";
import CommandHubInterior from "./CommandHubInterior";

/** Exhibit stands around the back half of the room (0 rad = the exit gate). */
const EXHIBIT_ANGLES = [(110 * Math.PI) / 180, (155 * Math.PI) / 180, (205 * Math.PI) / 180, (250 * Math.PI) / 180];
const EXHIBIT_RADIUS = 9.6;

/** One pedestal + floating holographic text panel. */
function ExhibitStand({
  exhibit,
  angle,
  accent,
}: {
  exhibit: InteriorExhibit;
  angle: number;
  accent: string;
}) {
  return (
    <group position={polar(angle, EXHIBIT_RADIUS)} rotation-y={angle + Math.PI}>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[1.6, 1, 0.8]} />
        <meshStandardMaterial {...TRIM} />
      </mesh>
      {/* Emissive lip along the pedestal top edge */}
      <mesh position={[0, 1.02, 0.38]}>
        <boxGeometry args={[1.5, 0.05, 0.03]} />
        <meshStandardMaterial
          color="#000000"
          emissive={accent}
          emissiveIntensity={1.6}
          toneMapped={false}
        />
      </mesh>
      {/* Light beam hinting at the projection */}
      <mesh position={[0, 1.7, 0]}>
        <cylinderGeometry args={[0.02, 0.3, 1.3, 8, 1, true]} />
        <meshBasicMaterial color={accent} transparent opacity={0.14} depthWrite={false} />
      </mesh>
      <Html position={[0, 2.9, 0]} center distanceFactor={9} zIndexRange={[10, 0]}>
        <div
          className="exhibit-panel rounded-sm px-5 py-4"
          style={{ "--label-accent": accent } as React.CSSProperties}
        >
          <p className="font-mono text-[9px] tracking-[0.3em]" style={{ color: accent }}>
            {exhibit.tag}
          </p>
          <p className="mt-1 text-base font-semibold tracking-tight text-foreground">
            {exhibit.title}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted">{exhibit.body}</p>
        </div>
      </Html>
    </group>
  );
}

/** Generic hall content: central console + four text exhibits. */
function GenericInteriorContent({ districtId }: { districtId: DistrictId }) {
  const district = DISTRICT_MAP[districtId];
  const spec = INTERIORS[districtId];
  const accent = district.accent;
  const coreRef = useRef<THREE.Mesh>(null);
  const reducedMotion = useCityStore((s) => s.reducedMotion);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (coreRef.current && !reducedMotion) {
      coreRef.current.rotation.y = t * 0.6;
      coreRef.current.position.y = 2.4 + Math.sin(t * 1.4) * 0.12;
    }
  });

  return (
    <group>
      {/* Furniture colliders */}
      <RigidBody type="fixed" colliders={false}>
        {EXHIBIT_ANGLES.map((angle, i) => (
          <CuboidCollider
            key={`stand-${i}`}
            args={[0.8, 0.5, 0.4]}
            position={polar(angle, EXHIBIT_RADIUS, 0.5)}
            rotation={[0, angle, 0]}
          />
        ))}
        <CylinderCollider args={[0.55, 1.6]} position={[0, 0.55, 0]} />
      </RigidBody>

      {/* Central console: pedestal + spinning data core */}
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[1.35, 1.6, 1.1, 6]} />
        <meshStandardMaterial {...TRIM} flatShading />
      </mesh>
      <mesh ref={coreRef} position={[0, 2.4, 0]}>
        <icosahedronGeometry args={[0.7, 0]} />
        <meshStandardMaterial
          color="#000000"
          emissive={accent}
          emissiveIntensity={2.2}
          toneMapped={false}
          wireframe
        />
      </mesh>
      <Html position={[0, 3.5, 0]} center distanceFactor={10} zIndexRange={[10, 0]}>
        <div
          className="exhibit-panel rounded-sm px-6 py-4 text-center"
          style={{ "--label-accent": accent } as React.CSSProperties}
        >
          <p className="font-mono text-[9px] tracking-[0.3em]" style={{ color: accent }}>
            {spec.hall.toUpperCase()}
          </p>
          <p className="mt-1 text-lg font-semibold tracking-tight text-foreground">
            {district.name}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted">{spec.intro}</p>
        </div>
      </Html>

      {/* Exhibits */}
      {spec.exhibits.map((exhibit, i) => (
        <ExhibitStand
          key={exhibit.title}
          exhibit={exhibit}
          angle={EXHIBIT_ANGLES[i % EXHIBIT_ANGLES.length]}
          accent={accent}
        />
      ))}
    </group>
  );
}

/**
 * The inside of a district: the shared InteriorRoom shell with per-district
 * content. The Command Hub gets its flagship hall; the other districts share
 * the generic console + exhibits layout. Rendered INSTEAD of the city (the
 * plaza unmounts while the explorer is indoors), so it sits at the world
 * origin with its own colliders.
 */
export default function InteriorScene({ districtId }: { districtId: DistrictId }) {
  const accent = DISTRICT_MAP[districtId].accent;
  return (
    <InteriorRoom accent={accent}>
      {districtId === "command-hub" ? (
        <CommandHubInterior />
      ) : (
        <GenericInteriorContent districtId={districtId} />
      )}
    </InteriorRoom>
  );
}
