"use client";

import { CuboidCollider, CylinderCollider, RigidBody } from "@react-three/rapier";
import { DISTRICTS } from "@/lib/districts";

const WALL_SEGMENTS = 10;
const WALL_RADIUS = 46;
/** Half-length of one boundary segment, with a little overlap. */
const WALL_HALF_LENGTH = WALL_RADIUS * Math.tan(Math.PI / WALL_SEGMENTS) + 1;

/**
 * The entire physical world as one static rigid body of primitive colliders:
 * ground slab, an invisible boundary ring inside the decorative skyline,
 * platform + core cylinder per district and the Data Core pedestal.
 * Decorative geometry (skyline, roads, rings, labels) is never simulated.
 */
export default function WorldColliders() {
  return (
    <RigidBody type="fixed" colliders={false}>
      {/* Ground */}
      <CuboidCollider args={[70, 1, 70]} position={[0, -1, 0]} friction={1} />

      {/* Boundary ring — keeps the explorer inside the built city */}
      {Array.from({ length: WALL_SEGMENTS }, (_, i) => {
        const angle = (i / WALL_SEGMENTS) * Math.PI * 2;
        return (
          <CuboidCollider
            key={`wall-${i}`}
            args={[WALL_HALF_LENGTH, 8, 0.5]}
            position={[Math.sin(angle) * WALL_RADIUS, 8, Math.cos(angle) * WALL_RADIUS]}
            rotation={[0, angle, 0]}
          />
        );
      })}

      {/* Districts: walkable platform + solid building core */}
      {DISTRICTS.map((district) => (
        <group key={district.id}>
          <CylinderCollider
            args={[0.26, 8.7]}
            position={[district.position[0], 0.26, district.position[2]]}
          />
          <CylinderCollider
            args={[4, 3.8]}
            position={[district.position[0], 4.5, district.position[2]]}
          />
        </group>
      ))}

      {/* Data Core pedestal */}
      <CylinderCollider args={[0.36, 2.9]} position={[0, 0.36, 0]} />
    </RigidBody>
  );
}
