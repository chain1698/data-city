"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { createSkylineCardTexture, createWindowTexture } from "@/lib/textures";

const _matrix = new THREE.Matrix4();
const _position = new THREE.Vector3();
const _quaternion = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _euler = new THREE.Euler();

function seededRandom(seed: number) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}

/**
 * The illusion of a large city: one instanced draw call of window-lit towers
 * in a ring around the playable area, plus silhouette cards at the fog line.
 */
export default function Skyline({ count }: { count: number }) {
  const towers = useMemo(() => {
    const texture = createWindowTexture(7);
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    geometry.translate(0, 0.5, 0);
    const material = new THREE.MeshStandardMaterial({
      color: "#131c2e",
      map: texture,
      emissive: "#ffffff",
      emissiveMap: texture,
      emissiveIntensity: 0.85,
      roughness: 0.9,
      metalness: 0.1,
    });
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    // One permanent draw call — instance-aware culling isn't worth it here.
    mesh.frustumCulled = false;

    const random = seededRandom(1234);
    for (let i = 0; i < count; i++) {
      const angle = random() * Math.PI * 2;
      const radius = 58 + random() * 56;
      const height = 7 + random() ** 2 * 26;
      _position.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius);
      _euler.set(0, random() * Math.PI * 2, 0);
      _quaternion.setFromEuler(_euler);
      _scale.set(3.5 + random() * 5.5, height, 3.5 + random() * 5.5);
      _matrix.compose(_position, _quaternion, _scale);
      mesh.setMatrixAt(i, _matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    return mesh;
  }, [count]);

  const cardTexture = useMemo(() => createSkylineCardTexture(), []);

  useEffect(() => {
    return () => {
      towers.geometry.dispose();
      const material = towers.material as THREE.MeshStandardMaterial;
      material.map?.dispose();
      material.dispose();
    };
  }, [towers]);

  useEffect(() => () => cardTexture.dispose(), [cardTexture]);

  return (
    <group>
      <primitive object={towers} />
      {/* Silhouette cards fake an endless skyline behind the fog. */}
      {[0, 1, 2, 3].map((i) => {
        const angle = (i / 4) * Math.PI * 2 + 0.4;
        return (
          <mesh
            key={i}
            position={[Math.sin(angle) * 132, 26, Math.cos(angle) * 132]}
            rotation-y={angle + Math.PI}
          >
            <planeGeometry args={[230, 54]} />
            <meshBasicMaterial
              map={cardTexture}
              transparent
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        );
      })}
    </group>
  );
}
