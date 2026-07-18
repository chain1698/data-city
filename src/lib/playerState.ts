import * as THREE from "three";
import type { RapierRigidBody } from "@react-three/rapier";

/**
 * Frame-rate data shared between the character, the camera rig and the dev
 * diagnostics. This is deliberately NOT React state: it changes every frame
 * and must never trigger renders. Consumers read it inside useFrame or poll
 * it at a low rate.
 */
export const playerState = {
  /** Explorer feet position, written by PlayerCharacter every frame. */
  position: new THREE.Vector3(0, 0.2, 9),
  /** Camera world position, written by CameraRig every frame. */
  cameraPosition: new THREE.Vector3(),
  grounded: false,
  /** Raw rapier body handle, used to exclude the player from raycasts. */
  body: null as RapierRigidBody | null,
};

export const PLAYER_SPAWN: [number, number, number] = [0, 0.4, 9];
