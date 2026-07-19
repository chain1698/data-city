import * as THREE from "three";
import type { RapierRigidBody } from "@react-three/rapier";
import { DISTRICT_MAP } from "./districts";
import { ENTRANCE_RADIUS } from "./interiors";

const SPAWN_ANGLE = DISTRICT_MAP["command-hub"].angle;

/**
 * The explorer starts at the Command Hub entrance — the narrative anchor of
 * the city — facing the hub. Interior exits, respawns and quality-tier
 * canvas remounts all reuse this same safe position.
 */
export const PLAYER_SPAWN: [number, number, number] = [
  Math.sin(SPAWN_ANGLE) * ENTRANCE_RADIUS,
  0.4,
  Math.cos(SPAWN_ANGLE) * ENTRANCE_RADIUS,
];

/** Initial facing: outward toward the Command Hub. */
export const PLAYER_SPAWN_HEADING = SPAWN_ANGLE;

/**
 * Frame-rate data shared between the character, the camera rig and the dev
 * diagnostics. This is deliberately NOT React state: it changes every frame
 * and must never trigger renders. Consumers read it inside useFrame or poll
 * it at a low rate.
 */
export const playerState = {
  /** Explorer feet position, written by PlayerCharacter every frame. */
  position: new THREE.Vector3(...PLAYER_SPAWN),
  /** Camera world position, written by CameraRig every frame. */
  cameraPosition: new THREE.Vector3(),
  /** Explorer facing angle (radians), written by PlayerCharacter every frame. */
  heading: PLAYER_SPAWN_HEADING,
  grounded: false,
  /** Raw rapier body handle, used to exclude the player from raycasts. */
  body: null as RapierRigidBody | null,
  /**
   * One-shot request from a teleport (interior enter/exit): the camera rig
   * consumes it, sets its orbit yaw to this value and snaps instead of
   * damping, so the fade never reveals a camera flying across the world.
   */
  snapYaw: null as number | null,
  /** Last frame delta seen by the character loop — dev diagnostics only. */
  lastDelta: 0,
};
