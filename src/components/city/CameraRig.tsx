"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useRapier } from "@react-three/rapier";
import type Rapier from "@dimforge/rapier3d-compat";
import * as THREE from "three";
import { DISTRICT_MAP, INTRO_POSE, OVERVIEW_POSE } from "@/lib/districts";
import { PLAYER_SPAWN_HEADING, playerState } from "@/lib/playerState";
import { isExplorationLocked, useCityStore } from "@/lib/store";

/** Default follow distance/pitch, reused by both spawn and the recenter key. */
const DEFAULT_DIST = 7.5;
const DEFAULT_PITCH = 0.36;

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

const _desiredPos = new THREE.Vector3();
const _desiredTgt = new THREE.Vector3();
const _right = new THREE.Vector3();
const _head = new THREE.Vector3();
const _offset = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

const OVERVIEW_RADIUS = Math.hypot(OVERVIEW_POSE.position[0], OVERVIEW_POSE.position[2]);

const MIN_PITCH = -0.12;
const MAX_PITCH = 1.15;
const MIN_DIST = 3.5;
const MAX_DIST = 11;

/**
 * Two camera behaviours in one rig:
 * - cinematic: intro descent, slow overview orbit, district focus flights.
 * - player: damped third-person follow with drag-to-orbit, wheel zoom,
 *   ground clamp and a single-ray obstruction pull-in.
 * Both write into the same damped pos/target state, so switching modes is
 * always a smooth camera movement, never a cut.
 */
export default function CameraRig() {
  const activeDistrict = useCityStore((s) => s.activeDistrict);
  const controlMode = useCityStore((s) => s.controlMode);
  const reducedMotion = useCityStore((s) => s.reducedMotion);
  const gl = useThree((s) => s.gl);
  const { world, rapier } = useRapier();

  // Start behind the spawned explorer, looking toward the Command Hub.
  const orbit = useRef({
    yaw: PLAYER_SPAWN_HEADING + Math.PI,
    pitch: DEFAULT_PITCH,
    dist: DEFAULT_DIST,
  });
  const current = useRef({
    pos: new THREE.Vector3(...INTRO_POSE.position),
    tgt: new THREE.Vector3(...INTRO_POSE.target),
  });

  const cameraRayRef = useRef<Rapier.Ray | null>(null);

  // Pointer-drag orbit + wheel zoom, attached to the canvas element.
  useEffect(() => {
    const el = gl.domElement;
    const drag = { on: false, x: 0, y: 0 };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      const s = useCityStore.getState();
      // Camera control is released whenever an HTML panel/transition is open
      // or the cinematic rig owns the view.
      if (s.controlMode !== "player" || isExplorationLocked(s)) return;
      drag.on = true;
      drag.x = event.clientX;
      drag.y = event.clientY;
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!drag.on) return;
      const o = orbit.current;
      o.yaw -= (event.clientX - drag.x) * 0.005;
      o.pitch = THREE.MathUtils.clamp(
        o.pitch + (event.clientY - drag.y) * 0.004,
        MIN_PITCH,
        MAX_PITCH,
      );
      drag.x = event.clientX;
      drag.y = event.clientY;
    };
    const endDrag = () => {
      drag.on = false;
    };
    const onWheel = (event: WheelEvent) => {
      const s = useCityStore.getState();
      if (s.controlMode !== "player" || isExplorationLocked(s)) return;
      event.preventDefault();
      const o = orbit.current;
      o.dist = THREE.MathUtils.clamp(o.dist + event.deltaY * 0.004, MIN_DIST, MAX_DIST);
    };
    // R — recenter the camera behind the player (only once R is confirmed
    // unbound elsewhere; refused under the same lock rules as drag/wheel).
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "KeyR" || isTypingTarget(event.target)) return;
      const s = useCityStore.getState();
      if (s.controlMode !== "player" || isExplorationLocked(s)) return;
      const o = orbit.current;
      o.yaw = playerState.heading + Math.PI;
      o.pitch = DEFAULT_PITCH;
      o.dist = DEFAULT_DIST;
      event.preventDefault();
    };

    el.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("blur", endDrag);
    el.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      el.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("blur", endDrag);
      el.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [gl]);

  useFrame(({ camera, pointer, clock }, delta) => {
    const t = clock.getElapsedTime();
    let posK = 1.6;
    let tgtK = 1.6;

    let snap = false;
    if (controlMode === "player") {
      const p = playerState.position;
      const o = orbit.current;
      // A teleport (interior enter/exit) re-aims the orbit and skips damping
      // for one frame so the camera never sweeps across the world.
      if (playerState.snapYaw !== null) {
        o.yaw = playerState.snapYaw;
        o.pitch = 0.36;
        playerState.snapYaw = null;
        snap = true;
      }
      _head.set(p.x, p.y + 1.55, p.z);
      _offset.set(
        Math.sin(o.yaw) * Math.cos(o.pitch),
        Math.sin(o.pitch),
        Math.cos(o.yaw) * Math.cos(o.pitch),
      );

      // Obstruction: pull the camera in front of whatever blocks the view.
      let dist = o.dist;
      if (!cameraRayRef.current) {
        cameraRayRef.current = new rapier.Ray({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 });
      }
      const cameraRay = cameraRayRef.current;
      cameraRay.origin.x = _head.x;
      cameraRay.origin.y = _head.y;
      cameraRay.origin.z = _head.z;
      cameraRay.dir.x = _offset.x;
      cameraRay.dir.y = _offset.y;
      cameraRay.dir.z = _offset.z;
      const hit = world.castRay(
        cameraRay,
        dist,
        true,
        undefined,
        undefined,
        undefined,
        playerState.body ?? undefined,
      );
      if (hit) {
        const toi = (hit as { timeOfImpact?: number; toi?: number });
        const impact = toi.timeOfImpact ?? toi.toi ?? dist;
        dist = Math.max(1.6, impact * 0.92);
      }

      _desiredPos.copy(_head).addScaledVector(_offset, dist);
      if (_desiredPos.y < 0.55) _desiredPos.y = 0.55;
      _desiredTgt.copy(_head);
      posK = 9;
      tgtK = 12;
    } else if (activeDistrict) {
      const district = DISTRICT_MAP[activeDistrict];
      _desiredPos.set(...district.cameraPosition);
      _desiredTgt.set(...district.cameraTarget);
    } else {
      const angle = reducedMotion ? 0 : t * 0.03;
      _desiredPos.set(
        Math.sin(angle) * OVERVIEW_RADIUS,
        OVERVIEW_POSE.position[1],
        Math.cos(angle) * OVERVIEW_RADIUS,
      );
      _desiredTgt.set(...OVERVIEW_POSE.target);
    }

    if (controlMode !== "player" && !reducedMotion) {
      _right.subVectors(_desiredTgt, _desiredPos).normalize().cross(UP);
      _desiredPos.addScaledVector(_right, pointer.x * 2.4);
      _desiredPos.y += pointer.y * 1.5;
    }

    // Frame-rate independent damping (bypassed for one frame on teleport).
    if (snap) {
      current.current.pos.copy(_desiredPos);
      current.current.tgt.copy(_desiredTgt);
    } else {
      current.current.pos.lerp(_desiredPos, 1 - Math.exp(-delta * posK));
      current.current.tgt.lerp(_desiredTgt, 1 - Math.exp(-delta * tgtK));
    }
    camera.position.copy(current.current.pos);
    camera.lookAt(current.current.tgt);
    playerState.cameraPosition.copy(camera.position);
  });

  return null;
}
