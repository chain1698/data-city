"use client";

import { useRef, useState } from "react";
import { Html, useCursor } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { CuboidCollider, CylinderCollider, RigidBody } from "@react-three/rapier";
import * as THREE from "three";
import { DISTRICTS, DISTRICT_MAP } from "@/lib/districts";
import { HUB_STATIONS, type HubStationId } from "@/lib/profile";
import { playerState } from "@/lib/playerState";
import { useCityStore } from "@/lib/store";
import { polar, TRIM } from "./InteriorRoom";

const ACCENT = DISTRICT_MAP["command-hub"].accent;
const DEG = Math.PI / 180;

/** Station placement (0 rad = exit gate). Content lives in profile.ts. */
const STATION_LAYOUT: Record<HubStationId, { angle: number; radius: number }> = {
  identity: { angle: 180 * DEG, radius: 10.2 },
  "city-system": { angle: 0, radius: 0 },
  trusttorch: { angle: 120 * DEG, radius: 9.6 },
  capabilities: { angle: 240 * DEG, radius: 9.6 },
  gateway: { angle: 42 * DEG, radius: 9.2 },
};
/** Distance from a station that counts as "standing at it". */
const STATION_NEAR_RADIUS = 3.4;

function stationPosition(id: HubStationId): [number, number, number] {
  const { angle, radius } = STATION_LAYOUT[id];
  return polar(angle, radius);
}

/** Shared pedestal + short holographic label; details open in the HUD panel. */
function HubStand({
  id,
  large = false,
}: {
  id: HubStationId;
  large?: boolean;
}) {
  const station = HUB_STATIONS[id];
  const { angle, radius } = STATION_LAYOUT[id];
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);
  const w = large ? 2.6 : 1.7;

  return (
    <group
      position={polar(angle, radius)}
      rotation-y={angle + Math.PI}
      onClick={(event) => {
        event.stopPropagation();
        const s = useCityStore.getState();
        if (s.controlMode === "player" && s.interior === "command-hub") {
          s.setHubPanel(id);
        }
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[w, 1, 0.8]} />
        <meshStandardMaterial {...TRIM} />
      </mesh>
      <mesh position={[0, 1.02, 0.38]}>
        <boxGeometry args={[w - 0.1, 0.05, 0.03]} />
        <meshStandardMaterial
          color="#000000"
          emissive={ACCENT}
          emissiveIntensity={hovered ? 2.6 : 1.6}
          toneMapped={false}
        />
      </mesh>
      {/* Projection beam */}
      <mesh position={[0, 1.7, 0]}>
        <cylinderGeometry args={[0.02, 0.32, 1.3, 8, 1, true]} />
        <meshBasicMaterial color={ACCENT} transparent opacity={0.14} depthWrite={false} />
      </mesh>
      <Html position={[0, large ? 3.2 : 2.7, 0]} center distanceFactor={9} zIndexRange={[10, 0]}>
        <div
          className="exhibit-panel rounded-sm px-5 py-3 text-center"
          style={{ "--label-accent": ACCENT, width: large ? "19rem" : "13rem" } as React.CSSProperties}
        >
          <p className="font-mono text-[9px] tracking-[0.3em]" style={{ color: ACCENT }}>
            {station.spatialTag}
          </p>
          <p className="mt-1 text-base font-semibold tracking-tight text-foreground">
            {station.spatialTitle}
          </p>
          <p className="mt-1.5 font-mono text-[9px] tracking-[0.2em] text-muted">E — OPEN</p>
        </div>
      </Html>
    </group>
  );
}

/**
 * The Command Hub flagship hall — the narrative heart of Data City.
 * Five stations in priority order around the shared InteriorRoom shell:
 * identity (back wall), the city system (centre), the featured TrustTorch
 * project, core capabilities, and the action gateway near the exit.
 * Short labels live in WebGL; full reading content opens in the HUD.
 */
export default function CommandHubInterior() {
  const reducedMotion = useCityStore((s) => s.reducedMotion);
  const ringRef = useRef<THREE.Group>(null);
  const lastNearby = useRef<HubStationId | null>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ringRef.current && !reducedMotion) {
      ringRef.current.rotation.y = t * 0.25;
    }

    // Nearest station within reach → store.hubNearby (written on change only).
    const p = playerState.position;
    let nearest: HubStationId | null = null;
    let nearestDist = STATION_NEAR_RADIUS;
    for (const id of Object.keys(STATION_LAYOUT) as HubStationId[]) {
      const [sx, , sz] = stationPosition(id);
      const d = Math.hypot(sx - p.x, sz - p.z);
      if (d < nearestDist) {
        nearest = id;
        nearestDist = d;
      }
    }
    if (nearest !== lastNearby.current) {
      lastNearby.current = nearest;
      useCityStore.getState().setHubNearby(nearest);
    }
  });

  return (
    <group>
      {/* Furniture colliders */}
      <RigidBody type="fixed" colliders={false}>
        <CylinderCollider args={[0.55, 1.7]} position={[0, 0.55, 0]} />
        {(Object.keys(STATION_LAYOUT) as HubStationId[])
          .filter((id) => id !== "city-system")
          .map((id) => {
            const { angle } = STATION_LAYOUT[id];
            return (
              <CuboidCollider
                key={id}
                args={[id === "identity" ? 1.4 : 0.95, 0.5, 0.45]}
                position={stationPosition(id).map((v, i) => (i === 1 ? 0.5 : v)) as [number, number, number]}
                rotation={[0, angle, 0]}
              />
            );
          })}
      </RigidBody>

      {/* ---- Centre: the Data City system console ---- */}
      <group
        onClick={(event) => {
          event.stopPropagation();
          const s = useCityStore.getState();
          if (s.controlMode === "player" && s.interior === "command-hub") {
            s.setHubPanel("city-system");
          }
        }}
      >
        <mesh position={[0, 0.55, 0]}>
          <cylinderGeometry args={[1.45, 1.7, 1.1, 6]} />
          <meshStandardMaterial {...TRIM} flatShading />
        </mesh>
        {/* Miniature district ring above the console — the city as a system */}
        <group ref={ringRef} position={[0, 1.85, 0]}>
          {DISTRICTS.map((district, i) => {
            const a = (i / DISTRICTS.length) * Math.PI * 2;
            return (
              <mesh key={district.id} position={polar(a, 0.85, 0)}>
                <boxGeometry args={[0.16, 0.34 + (i % 3) * 0.14, 0.16]} />
                <meshStandardMaterial
                  color="#000000"
                  emissive={district.accent}
                  emissiveIntensity={1.9}
                  toneMapped={false}
                />
              </mesh>
            );
          })}
          <mesh rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.85, 0.02, 8, 40]} />
            <meshStandardMaterial
              color="#000000"
              emissive={ACCENT}
              emissiveIntensity={1.4}
              toneMapped={false}
            />
          </mesh>
        </group>
        <Html position={[0, 3.4, 0]} center distanceFactor={10} zIndexRange={[10, 0]}>
          <div
            className="exhibit-panel rounded-sm px-5 py-3 text-center"
            style={{ "--label-accent": ACCENT, width: "15rem" } as React.CSSProperties}
          >
            <p className="font-mono text-[9px] tracking-[0.3em]" style={{ color: ACCENT }}>
              {HUB_STATIONS["city-system"].spatialTag}
            </p>
            <p className="mt-1 text-base font-semibold tracking-tight text-foreground">
              {HUB_STATIONS["city-system"].spatialTitle}
            </p>
            <p className="mt-1.5 font-mono text-[9px] tracking-[0.2em] text-muted">E — OPEN</p>
          </div>
        </Html>
      </group>

      {/* ---- Stations ---- */}
      <HubStand id="identity" large />
      <HubStand id="trusttorch" />
      <HubStand id="capabilities" />
      <HubStand id="gateway" />

      {/* Identity wall framing: an emissive portal behind the operator stand */}
      <group position={polar(180 * DEG, 12.6, 0)} rotation-y={180 * DEG + Math.PI}>
        <mesh position={[0, 2.6, 0]}>
          <planeGeometry args={[5.4, 3.4]} />
          <meshStandardMaterial
            color="#0c1322"
            emissive={ACCENT}
            emissiveIntensity={0.12}
            roughness={0.5}
          />
        </mesh>
        <mesh position={[0, 4.42, 0.02]}>
          <planeGeometry args={[5.4, 0.08]} />
          <meshStandardMaterial
            color="#000000"
            emissive={ACCENT}
            emissiveIntensity={1.8}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 0.82, 0.02]}>
          <planeGeometry args={[5.4, 0.08]} />
          <meshStandardMaterial
            color="#000000"
            emissive={ACCENT}
            emissiveIntensity={1.8}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}
