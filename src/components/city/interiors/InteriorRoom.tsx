"use client";

import { useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import * as THREE from "three";
import {
  EXIT_GATE_POSITION,
  EXIT_NEAR_RADIUS,
  ROOM_RADIUS,
} from "@/lib/interiors";
import { playerState } from "@/lib/playerState";
import { useCityStore } from "@/lib/store";

export const WALL_COUNT = 8;
export const WALL_HEIGHT = 6;
/** Width of one octagon wall segment, with a little corner overlap. */
export const WALL_WIDTH = 2 * ROOM_RADIUS * Math.tan(Math.PI / WALL_COUNT) + 0.6;

export const SHELL = { color: "#0a1120", roughness: 0.6, metalness: 0.3 };
export const TRIM = { color: "#101a2c", roughness: 0.5, metalness: 0.4 };

export function polar(angle: number, radius: number, y = 0): [number, number, number] {
  return [Math.sin(angle) * radius, y, Math.cos(angle) * radius];
}

interface InteriorRoomProps {
  accent: string;
  children: ReactNode;
}

/**
 * The shared shell of every district interior: octagonal walls, floor and
 * ceiling with accent inlays, the glowing exit gate (including its proximity
 * tracking → store.nearExit), floor/wall colliders and room lighting.
 * District-specific furniture and content render as children and bring their
 * own colliders.
 */
export default function InteriorRoom({ accent, children }: InteriorRoomProps) {
  const gateMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const wasNear = useRef(false);

  useFrame(({ clock }) => {
    if (gateMatRef.current) {
      gateMatRef.current.emissiveIntensity = 1.4 + Math.sin(clock.getElapsedTime() * 2.4) * 0.5;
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
      {/* ---- Static colliders: floor + octagon walls ---- */}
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

      {/* ---- District-specific content ---- */}
      {children}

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
