"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CapsuleCollider, RigidBody, useRapier, type RapierRigidBody } from "@react-three/rapier";
import type Rapier from "@dimforge/rapier3d-compat";
import * as THREE from "three";
import { DISTRICTS, DISTRICT_MAP } from "@/lib/districts";
import { ENTRANCE_RADIUS, INTERIOR_SPAWN } from "@/lib/interiors";
import { PLAYER_SPAWN, PLAYER_SPAWN_HEADING, playerState } from "@/lib/playerState";
import { isExplorationLocked, useCityStore } from "@/lib/store";
import { movementInput, useMovementInput } from "@/lib/useMovementInput";

const WALK_SPEED = 4.2;
const SPRINT_SPEED = 7.6;
const ACCEL = 12; // exponential-damping rate toward target velocity
const JUMP_VELOCITY = 7.4;
const RESPAWN_Y = -10;
/** Distance from a district centre that counts as "at the entrance". */
const DISTRICT_NEAR_RADIUS = 12.5;
/** Approximate distance covered per full stride cycle — ties swing rate to
 * actual ground speed instead of a speed-ratio constant, cutting foot slide. */
const STRIDE_LENGTH = 2.1;

const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _targetVel = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

const SUIT = { color: "#161f36", roughness: 0.55, metalness: 0.3 };
const TRIM = { color: "#0c1322", roughness: 0.5, metalness: 0.35 };
const CYAN = "#37e0ff";
const VIOLET = "#a78bff";

interface ExplorerMeshProps {
  armL: React.Ref<THREE.Group>;
  armR: React.Ref<THREE.Group>;
  legL: React.Ref<THREE.Group>;
  legR: React.Ref<THREE.Group>;
  torso: React.Ref<THREE.Group>;
  shadow: React.Ref<THREE.Mesh>;
}

/**
 * The Data City explorer — a stylised low-poly figure built from primitives.
 * Stronger silhouette than the original pass: broader shoulders, a distinct
 * chest plate and a cyan-front / violet-back accent split so heading reads at
 * a glance even without bloom (Eco tier). ~13 meshes, no external assets.
 * Origin at the feet.
 */
function ExplorerMesh({ armL, armR, legL, legR, torso, shadow }: ExplorerMeshProps) {
  return (
    <group>
      {/* Ground-contact blob shadow — cheap depth cue on every tier. */}
      <mesh ref={shadow} position={[0, 0.02, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.42, 20]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.4} depthWrite={false} />
      </mesh>

      <group ref={torso} position={[0, 1.06, 0]}>
        {/* Torso — widened shoulders for a stronger silhouette */}
        <mesh scale={[1.18, 1, 0.92]}>
          <capsuleGeometry args={[0.22, 0.44, 4, 10]} />
          <meshStandardMaterial {...SUIT} />
        </mesh>
        {/* Shoulder plates */}
        <mesh position={[-0.27, 0.2, 0]}>
          <boxGeometry args={[0.14, 0.12, 0.24]} />
          <meshStandardMaterial {...TRIM} />
        </mesh>
        <mesh position={[0.27, 0.2, 0]}>
          <boxGeometry args={[0.14, 0.12, 0.24]} />
          <meshStandardMaterial {...TRIM} />
        </mesh>
        {/* Chest light — front identifier, cyan */}
        <mesh position={[0, 0.16, 0.2]}>
          <boxGeometry args={[0.09, 0.12, 0.03]} />
          <meshStandardMaterial
            color="#000000"
            emissive={CYAN}
            emissiveIntensity={2}
            toneMapped={false}
          />
        </mesh>
        {/* Data pack with status strip — back identifier, violet */}
        <mesh position={[0, 0.08, -0.24]}>
          <boxGeometry args={[0.3, 0.36, 0.14]} />
          <meshStandardMaterial {...TRIM} />
        </mesh>
        <mesh position={[0, 0.08, -0.32]}>
          <boxGeometry args={[0.05, 0.24, 0.012]} />
          <meshStandardMaterial
            color="#000000"
            emissive={VIOLET}
            emissiveIntensity={1.8}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Head + visor (front, cyan) */}
      <mesh position={[0, 1.62, 0]}>
        <sphereGeometry args={[0.16, 14, 12]} />
        <meshStandardMaterial {...SUIT} />
      </mesh>
      <mesh position={[0, 1.64, 0.13]}>
        <boxGeometry args={[0.2, 0.06, 0.06]} />
        <meshStandardMaterial
          color="#000000"
          emissive="#7deaff"
          emissiveIntensity={2.3}
          toneMapped={false}
        />
      </mesh>
      {/* Back-of-head marker (violet) — visible from behind, reinforces facing */}
      <mesh position={[0, 1.64, -0.13]}>
        <boxGeometry args={[0.1, 0.05, 0.03]} />
        <meshStandardMaterial
          color="#000000"
          emissive={VIOLET}
          emissiveIntensity={1.6}
          toneMapped={false}
        />
      </mesh>

      {/* Arms — pivot at the shoulder */}
      <group ref={armL} position={[-0.32, 1.34, 0]}>
        <mesh position={[0, -0.24, 0]}>
          <capsuleGeometry args={[0.07, 0.34, 4, 8]} />
          <meshStandardMaterial {...SUIT} />
        </mesh>
      </group>
      <group ref={armR} position={[0.32, 1.34, 0]}>
        <mesh position={[0, -0.24, 0]}>
          <capsuleGeometry args={[0.07, 0.34, 4, 8]} />
          <meshStandardMaterial {...SUIT} />
        </mesh>
      </group>
      {/* Legs — pivot at the hip */}
      <group ref={legL} position={[-0.13, 0.78, 0]}>
        <mesh position={[0, -0.36, 0]}>
          <capsuleGeometry args={[0.09, 0.5, 4, 8]} />
          <meshStandardMaterial {...TRIM} />
        </mesh>
      </group>
      <group ref={legR} position={[0.13, 0.78, 0]}>
        <mesh position={[0, -0.36, 0]}>
          <capsuleGeometry args={[0.09, 0.5, 4, 8]} />
          <meshStandardMaterial {...TRIM} />
        </mesh>
      </group>
    </group>
  );
}

export default function PlayerCharacter() {
  const bodyRef = useRef<RapierRigidBody>(null);
  const visualRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);
  useMovementInput();
  const { world, rapier } = useRapier();
  const interior = useCityStore((s) => s.interior);
  const interiorTransition = useCityStore((s) => s.interiorTransition);

  // Animation + heading state lives in refs — never in React state.
  const anim = useRef({ phase: 0, heading: PLAYER_SPAWN_HEADING, wasMoving: false, lean: 0 });
  const groundRayRef = useRef<Rapier.Ray | null>(null);
  const prevInterior = useRef<typeof interior>(null);

  // Movement is locked the instant a transition starts (not just at commit)
  // — clear held input so nothing carries through the blackout into the
  // freshly spawned position on the other side.
  useEffect(() => {
    if (!interiorTransition) return;
    movementInput.forward = false;
    movementInput.back = false;
    movementInput.left = false;
    movementInput.right = false;
    movementInput.sprint = false;
    movementInput.jumpQueued = false;
  }, [interiorTransition]);

  useEffect(() => {
    playerState.body = bodyRef.current;
    return () => {
      playerState.body = null;
    };
  }, []);

  // Teleport on interior enter/exit. Runs while the fade overlay is opaque.
  useEffect(() => {
    const body = bodyRef.current;
    const prev = prevInterior.current;
    prevInterior.current = interior;
    if (!body || interior === prev) return;

    let spawn: [number, number, number];
    let facing: number;
    if (interior) {
      // Entering: just inside the gate, facing the exhibits at the centre.
      spawn = INTERIOR_SPAWN;
      facing = Math.PI;
    } else if (prev) {
      // Leaving: on the plaza in front of the district, facing the Data Core.
      const district = DISTRICT_MAP[prev];
      spawn = [
        Math.sin(district.angle) * ENTRANCE_RADIUS,
        0.6,
        Math.cos(district.angle) * ENTRANCE_RADIUS,
      ];
      facing = district.angle + Math.PI;
    } else {
      return;
    }

    body.setTranslation({ x: spawn[0], y: spawn[1], z: spawn[2] }, true);
    body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    playerState.position.set(spawn[0], spawn[1], spawn[2]);
    anim.current.heading = facing;
    if (visualRef.current) visualRef.current.rotation.y = facing;
    // Camera: sit behind the new facing direction and snap there.
    playerState.snapYaw = facing + Math.PI;
  }, [interior]);

  // Dev-only automation/debug handle, consumed by the browser test driver.
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    const host = window as unknown as { __DC_DEBUG?: unknown };
    host.__DC_DEBUG = {
      input: () => ({ ...movementInput }),
      vel: () => {
        const v = playerState.body?.linvel();
        return v ? { x: v.x, y: v.y, z: v.z, delta: playerState.lastDelta } : null;
      },
      player: () => ({
        x: playerState.position.x,
        y: playerState.position.y,
        z: playerState.position.z,
        heading: playerState.heading,
        grounded: playerState.grounded,
      }),
      camera: () => ({
        x: playerState.cameraPosition.x,
        y: playerState.cameraPosition.y,
        z: playerState.cameraPosition.z,
      }),
      store: () => {
        const s = useCityStore.getState();
        return {
          mode: s.mode,
          controlMode: s.controlMode,
          nearbyDistrict: s.nearbyDistrict,
          panelDistrict: s.panelDistrict,
          activeDistrict: s.activeDistrict,
          navTarget: s.navTarget,
          interior: s.interior,
          transitioning: s.interiorTransition !== null,
          transition: s.interiorTransition,
          nearExit: s.nearExit,
          introActive: s.introActive,
          hubNearby: s.hubNearby,
          hubPanel: s.hubPanel,
          exhibitNearby: s.exhibitNearby,
          exhibitPanel: s.exhibitPanel,
          minimapVisible: s.minimapVisible,
          entranceCandidate: s.nearbyDistrict,
          movementLocked: isExplorationLocked(s),
        };
      },
    };
    return () => {
      delete host.__DC_DEBUG;
    };
  }, []);

  useFrame(({ camera }, delta) => {
    const body = bodyRef.current;
    if (!body) return;
    playerState.lastDelta = delta;

    const t = body.translation();

    // Safe respawn if anything ever pushes the explorer out of the world.
    if (t.y < RESPAWN_Y) {
      body.setTranslation({ x: PLAYER_SPAWN[0], y: PLAYER_SPAWN[1], z: PLAYER_SPAWN[2] }, true);
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      return;
    }

    playerState.position.set(t.x, t.y, t.z);

    // Grounded: one short ray from the capsule centre, ignoring the player.
    if (!groundRayRef.current) {
      groundRayRef.current = new rapier.Ray({ x: 0, y: 0, z: 0 }, { x: 0, y: -1, z: 0 });
    }
    const groundRay = groundRayRef.current;
    groundRay.origin.x = t.x;
    groundRay.origin.y = t.y + 0.3;
    groundRay.origin.z = t.z;
    const hit = world.castRay(groundRay, 0.55, true, undefined, undefined, undefined, body);
    const grounded = hit !== null;
    playerState.grounded = grounded;

    const store = useCityStore.getState();
    const vel = body.linvel();

    // Movement is only accepted in player mode and pauses while any
    // cursor-demanding overlay or transition owns the view (reading panels,
    // the district info panel, the intro, an interior fade); otherwise
    // decelerate to rest. See isExplorationLocked for the single definition.
    const active = store.controlMode === "player" && !isExplorationLocked(store);
    const f = active ? Number(movementInput.forward) - Number(movementInput.back) : 0;
    const r = active ? Number(movementInput.right) - Number(movementInput.left) : 0;

    _targetVel.set(0, 0, 0);
    if (f !== 0 || r !== 0) {
      // Camera-relative movement basis, flattened to the ground plane.
      camera.getWorldDirection(_camForward);
      _camForward.y = 0;
      _camForward.normalize();
      _camRight.crossVectors(_camForward, UP);
      _targetVel
        .addScaledVector(_camForward, f)
        .addScaledVector(_camRight, r)
        .normalize()
        .multiplyScalar(movementInput.sprint ? SPRINT_SPEED : WALK_SPEED);
    }

    // Smooth accelerate/decelerate (frame-rate independent).
    const k = 1 - Math.exp(-delta * ACCEL);
    const newVx = vel.x + (_targetVel.x - vel.x) * k;
    const newVz = vel.z + (_targetVel.z - vel.z) * k;

    let newVy = vel.y;
    if (active && movementInput.jumpQueued && grounded && vel.y <= 0.1) {
      newVy = JUMP_VELOCITY;
    }
    movementInput.jumpQueued = false;

    body.setLinvel({ x: newVx, y: newVy, z: newVz }, true);

    // ---- Visuals (refs only, no React state) ----
    const visual = visualRef.current;
    const speed = Math.hypot(newVx, newVz);
    const speedRatio = Math.min(speed / SPRINT_SPEED, 1);
    const sprinting = movementInput.sprint && speedRatio > 0.5;
    const a = anim.current;

    if (visual) {
      if (speed > 0.4) {
        const targetHeading = Math.atan2(newVx, newVz);
        let diff = targetHeading - a.heading;
        diff = ((diff + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
        a.heading += diff * (1 - Math.exp(-delta * 10));
        visual.rotation.y = a.heading;
      }
      playerState.heading = a.heading;

      // Stride phase tied to actual ground speed (not just a speed ratio) —
      // cadence matches distance covered, cutting visible foot-sliding.
      const idleRate = 0.55;
      const strideRate = (Math.PI * 2 * speed) / STRIDE_LENGTH;
      a.phase += delta * (grounded && speed > 0.15 ? strideRate : idleRate);
      const swing = Math.sin(a.phase);
      const amp = grounded ? speedRatio : 0;

      // Airborne pose: legs split, arms lift slightly for a jump silhouette.
      if (armL.current) armL.current.rotation.x = grounded ? swing * 0.8 * amp : -0.5;
      if (armR.current) armR.current.rotation.x = grounded ? -swing * 0.8 * amp : -0.5;
      if (legL.current) legL.current.rotation.x = grounded ? -swing * 0.9 * amp : 0.5;
      if (legR.current) legR.current.rotation.x = grounded ? swing * 0.9 * amp : -0.3;

      // Subtle forward lean while sprinting, eased back otherwise.
      const targetLean = sprinting ? 0.16 : 0;
      a.lean += (targetLean - a.lean) * (1 - Math.exp(-delta * 6));
      visual.rotation.x = a.lean;

      // Run bob (grounded + moving) blended with idle breathing (always on,
      // damped out while moving) and a slow hip weight-shift when idle.
      const idleBreath = Math.sin(a.phase * 0.4) * 0.008 * (1 - amp);
      visual.position.y = grounded ? Math.abs(swing) * 0.05 * amp + idleBreath : 0;
      if (torsoRef.current) {
        torsoRef.current.scale.y = 1 + Math.sin(a.phase * 0.4) * 0.012 * (1 - amp);
        torsoRef.current.rotation.z = Math.sin(a.phase * 0.22) * 0.02 * (1 - amp);
      }

      // Ground-contact blob shadow: fades and shrinks when airborne.
      if (shadowRef.current) {
        const mat = shadowRef.current.material as THREE.MeshBasicMaterial;
        const airborne = !grounded;
        mat.opacity = airborne ? 0.16 : 0.4;
        const s = airborne ? 0.7 : 1;
        shadowRef.current.scale.set(s, s, s);
      }
    }

    // ---- Rare store updates (only on change) ----
    // District proximity only means anything out on the plaza.
    if (!store.interior) {
      let nearestId: (typeof DISTRICTS)[number]["id"] | null = null;
      let nearestDist = DISTRICT_NEAR_RADIUS;
      for (const district of DISTRICTS) {
        const dx = district.position[0] - t.x;
        const dz = district.position[2] - t.z;
        const d = Math.hypot(dx, dz);
        if (d < nearestDist) {
          nearestId = district.id;
          nearestDist = d;
        }
      }
      if (store.nearbyDistrict !== nearestId) store.setNearbyDistrict(nearestId);
      if (store.navTarget && store.navTarget === nearestId) store.setNavTarget(null);
    }

    const movingNow = speedRatio > 0.12 && active;
    if (movingNow && !a.wasMoving && store.controlsHelpVisible) {
      store.setControlsHelpVisible(false);
    }
    a.wasMoving = movingNow;
  });

  return (
    <RigidBody
      ref={bodyRef}
      colliders={false}
      position={PLAYER_SPAWN}
      lockRotations
      linearDamping={0}
      angularDamping={1}
    >
      <CapsuleCollider args={[0.55, 0.33]} position={[0, 0.9, 0]} friction={0.15} />
      <group ref={visualRef} rotation-y={PLAYER_SPAWN_HEADING}>
        {/* Own fill light so the explorer reads against the dark environment
            on every tier, including Eco (no bloom there). */}
        <pointLight position={[0, 1.5, 0.4]} color="#bfe6ff" intensity={5} distance={2.6} />
        <ExplorerMesh armL={armL} armR={armR} legL={legL} legR={legR} torso={torsoRef} shadow={shadowRef} />
      </group>
    </RigidBody>
  );
}
