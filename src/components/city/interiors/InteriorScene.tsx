"use client";

import { useRef } from "react";
import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { CuboidCollider, CylinderCollider, RigidBody } from "@react-three/rapier";
import * as THREE from "three";
import type { DistrictId } from "@/lib/districts";
import { DISTRICT_MAP } from "@/lib/districts";
import {
  EXIT_GATE_POSITION,
  EXIT_NEAR_RADIUS,
  INTERIORS,
  ROOM_RADIUS,
  type InteriorExhibit,
} from "@/lib/interiors";
import { playerState } from "@/lib/playerState";
import { useCityStore } from "@/lib/store";

const WALL_COUNT = 8;
const WALL_HEIGHT = 6;
/** Width of one octagon wall segment, with a little corner overlap. */
const WALL_WIDTH = 2 * ROOM_RADIUS * Math.tan(Math.PI / WALL_COUNT) + 0.6;
/** Exhibit stands around the back half of the room (0 rad = the exit gate). */
const EXHIBIT_ANGLES = [(110 * Math.PI) / 180, (155 * Math.PI) / 180, (205 * Math.PI) / 180, (250 * Math.PI) / 180];
const EXHIBIT_RADIUS = 9.6;

const SHELL = { color: "#0a1120", roughness: 0.6, metalness: 0.3 };
const TRIM = { color: "#101a2c", roughness: 0.5, metalness: 0.4 };

function polar(angle: number, radius: number, y = 0): [number, number, number] {
  return [Math.sin(angle) * radius, y, Math.cos(angle) * radius];
}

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

/**
 * The inside of a district: an octagonal exhibition hall sharing the plaza's
 * visual language. Rendered INSTEAD of the city (the plaza unmounts while the
 * explorer is indoors), so it sits at the world origin with its own colliders.
 */
export default function InteriorScene({ districtId }: { districtId: DistrictId }) {
  const district = DISTRICT_MAP[districtId];
  const spec = INTERIORS[districtId];
  const accent = district.accent;
  const coreRef = useRef<THREE.Mesh>(null);
  const gateMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const reducedMotion = useCityStore((s) => s.reducedMotion);
  const wasNear = useRef(false);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (coreRef.current && !reducedMotion) {
      coreRef.current.rotation.y = t * 0.6;
      coreRef.current.position.y = 2.4 + Math.sin(t * 1.4) * 0.12;
    }
    if (gateMatRef.current) {
      gateMatRef.current.emissiveIntensity = 1.4 + Math.sin(t * 2.4) * 0.5;
    }
    // Exit-gate proximity → store flag (only written on change).
    const p = playerState.position;
    const dx = p.x - EXIT_GATE_POSITION[0];
    const dz = p.z - EXIT_GATE_POSITION[2];
    const near = Math.hypot(dx, dz) < EXIT_NEAR_RADIUS;
    if (near !== wasNear.current) {
      wasNear.current = near;
      useCityStore.getState().setNearExit(near);
    }
  });

  return (
    <group>
      {/* ---- Static colliders: floor + octagon walls + furniture ---- */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[16, 1, 16]} position={[0, -1, 0]} friction={1} />
        {Array.from({ length: WALL_COUNT }, (_, i) => {
          const angle = (i / WALL_COUNT) * Math.PI * 2;
          return (
            <CuboidCollider
              key={`wall-${i}`}
              args={[WALL_WIDTH / 2, WALL_HEIGHT / 2, 0.4]}
              position={polar(angle, ROOM_RADIUS + 0.2, WALL_HEIGHT / 2)}
              rotation={[0, angle, 0]}
            />
          );
        })}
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

      {/* ---- Room shell ---- */}
      <mesh position={[0, -0.15, 0]}>
        <cylinderGeometry args={[ROOM_RADIUS + 0.8, ROOM_RADIUS + 0.8, 0.3, WALL_COUNT]} />
        <meshStandardMaterial {...SHELL} />
      </mesh>
      <mesh position={[0, WALL_HEIGHT + 0.15, 0]}>
        <cylinderGeometry args={[ROOM_RADIUS + 0.8, ROOM_RADIUS + 0.8, 0.3, WALL_COUNT]} />
        <meshStandardMaterial color="#070d18" roughness={0.7} metalness={0.2} />
      </mesh>
      {Array.from({ length: WALL_COUNT }, (_, i) => {
        const angle = (i / WALL_COUNT) * Math.PI * 2;
        return (
          <group key={`wallv-${i}`}>
            <mesh position={polar(angle, ROOM_RADIUS + 0.25, WALL_HEIGHT / 2)} rotation-y={angle}>
              <boxGeometry args={[WALL_WIDTH, WALL_HEIGHT, 0.5]} />
              <meshStandardMaterial {...SHELL} />
            </mesh>
            {/* Accent light strip along each wall */}
            <mesh position={polar(angle, ROOM_RADIUS - 0.02, 0.9)} rotation-y={angle + Math.PI}>
              <planeGeometry args={[WALL_WIDTH - 1.4, 0.07]} />
              <meshStandardMaterial
                color="#000000"
                emissive={accent}
                emissiveIntensity={1.1}
                toneMapped={false}
              />
            </mesh>
            {/* Corner pillar */}
            <mesh
              position={polar(angle + Math.PI / WALL_COUNT, ROOM_RADIUS - 0.1, WALL_HEIGHT / 2)}
              rotation-y={angle + Math.PI / WALL_COUNT}
            >
              <boxGeometry args={[0.45, WALL_HEIGHT, 0.45]} />
              <meshStandardMaterial {...TRIM} />
            </mesh>
          </group>
        );
      })}

      {/* Floor inlays */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]}>
        <ringGeometry args={[9.0, 9.25, 64]} />
        <meshStandardMaterial
          color="#000000"
          emissive={accent}
          emissiveIntensity={0.9}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]}>
        <ringGeometry args={[2.1, 2.3, 48]} />
        <meshStandardMaterial
          color="#000000"
          emissive={accent}
          emissiveIntensity={1.3}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      {/* Ceiling glow ring */}
      <mesh rotation-x={Math.PI / 2} position={[0, WALL_HEIGHT - 0.25, 0]}>
        <torusGeometry args={[8.6, 0.09, 10, 64]} />
        <meshStandardMaterial
          color="#000000"
          emissive={accent}
          emissiveIntensity={1.2}
          toneMapped={false}
        />
      </mesh>

      {/* ---- Central console: pedestal + spinning data core ---- */}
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

      {/* ---- Exhibits ---- */}
      {spec.exhibits.map((exhibit, i) => (
        <ExhibitStand
          key={exhibit.title}
          exhibit={exhibit}
          angle={EXHIBIT_ANGLES[i % EXHIBIT_ANGLES.length]}
          accent={accent}
        />
      ))}

      {/* ---- Exit gate ---- */}
      <group position={[EXIT_GATE_POSITION[0], 0, EXIT_GATE_POSITION[2]]}>
        {[-1.5, 1.5].map((x) => (
          <mesh key={x} position={[x, 1.9, 0]}>
            <boxGeometry args={[0.4, 3.8, 0.5]} />
            <meshStandardMaterial {...TRIM} />
          </mesh>
        ))}
        <mesh position={[0, 3.95, 0]}>
          <boxGeometry args={[3.4, 0.35, 0.5]} />
          <meshStandardMaterial {...TRIM} />
        </mesh>
        <mesh position={[0, 1.9, 0]}>
          <planeGeometry args={[2.6, 3.7]} />
          <meshStandardMaterial
            ref={gateMatRef}
            color="#000000"
            emissive={accent}
            emissiveIntensity={1.4}
            transparent
            opacity={0.28}
            side={THREE.DoubleSide}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* ---- Lighting ---- */}
      {/* Enclosed space: needs its own fill — the plaza's hemisphere light
          barely reaches past the walls, and the low tier has no bloom. */}
      <ambientLight intensity={0.42} color="#8fa8d8" />
      <pointLight position={[0, WALL_HEIGHT - 1, 0]} color="#cfe1ff" intensity={170} distance={34} />
      <pointLight position={[0, 3.2, 0]} color={accent} intensity={60} distance={24} />
      <pointLight
        position={[EXIT_GATE_POSITION[0], 2.6, EXIT_GATE_POSITION[2] - 1.6]}
        color={accent}
        intensity={26}
        distance={12}
      />
    </group>
  );
}
