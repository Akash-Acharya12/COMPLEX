'use client';

import React, { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useAnimations, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { SkeletonUtils } from 'three-stdlib';
import { RIGGED_GAIT_MODEL_URL } from '@/lib/anatomyCatalog';
import { AnatomyAnimationMode } from '@/types/svastha';

interface RiggedGaitModelProps {
  animationMode: AnatomyAnimationMode;
  heightCm: number;
  weightKg: number;
}

export function RiggedGaitModel({
  animationMode,
  heightCm,
  weightKg,
}: RiggedGaitModelProps) {
  const gltf = useGLTF(RIGGED_GAIT_MODEL_URL);

  const clonedScene = useMemo(() => {
    const clone = SkeletonUtils.clone(gltf.scene);
    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const n = mesh.name.toLowerCase();
        if (n.includes('joints')) {
          mesh.material = new THREE.MeshStandardMaterial({
            color: '#C9AD89',
            roughness: 0.38,
            metalness: 0.15,
            emissive: '#648798',
            emissiveIntensity: 0.18,
          });
        } else {
          mesh.material = new THREE.MeshStandardMaterial({
            color: '#648798',
            roughness: 0.42,
            metalness: 0.08,
            transparent: true,
            opacity: 0.88,
          });
        }
      }
    });
    return clone;
  }, [gltf.scene]);

  const { actions, mixer } = useAnimations(gltf.animations, clonedScene);

  useEffect(() => {
    const walkAction = actions['walk'] ?? actions['Walk'] ?? Object.values(actions)[0];
    const idleAction = actions['idle'] ?? actions['Idle'];

    const targetAction =
      animationMode === 'walking' ? walkAction : idleAction ?? walkAction;

    if (!targetAction) return;

    Object.values(actions).forEach((act) => {
      if (act && act !== targetAction) {
        act.fadeOut(0.25);
      }
    });

    targetAction.reset().fadeIn(0.25).play();

    return () => {
      targetAction.fadeOut(0.2);
    };
  }, [actions, animationMode]);

  useFrame((_, delta) => {
    if (animationMode !== 'paused') {
      mixer.update(delta);
    }
  });

  const heightScale = THREE.MathUtils.clamp(heightCm / 172, 0.85, 1.15);
  const bmi = heightCm > 0 ? weightKg / Math.pow(heightCm / 100, 2) : 22;
  const frameXZ = THREE.MathUtils.clamp(0.92 + (bmi - 20) * 0.014, 0.88, 1.16);

  return (
    <group
      position={[0, -0.88, 0]}
      scale={[frameXZ, heightScale, frameXZ]}
    >
      <primitive object={clonedScene} />
    </group>
  );
}
