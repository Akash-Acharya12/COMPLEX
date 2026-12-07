'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import {
  ANATOMICAL_ASSET_MANIFEST,
  ORGAN_CATALOG,
  PRIMARY_CALLOUT_ORGANS,
  resolveOrganFromMeshName,
} from '@/lib/anatomyCatalog';
import {
  AnatomyMeshRecord,
  getMeshSystem,
  syncAnatomyMeshAppearance,
} from '@/lib/anatomyPresentation';
import { calculateBmi } from '@/lib/healthMath';
import {
  AnatomicalModelId,
  AnatomyAnimationMode,
  AvatarTone,
  OrganId,
  SystemVisibilityMap,
  UserProfile,
} from '@/types/svastha';
import { ProjectedOrganAnchor } from './AnatomicalLabelsOverlay';

useGLTF.setDecoderPath('/draco/');

interface HumanBodyModelProps {
  profile: UserProfile | null;
  anatomicalModel: AnatomicalModelId;
  systemVisibility: SystemVisibilityMap;
  splitAnatomy: boolean;
  skinOpacity: number;
  selectedOrgan: OrganId | null;
  hoveredOrgan: OrganId | null;
  onSelectOrgan: (id: OrganId) => void;
  onHoverOrgan: (id: OrganId | null) => void;
  animationMode: AnatomyAnimationMode;
  isolateSelected: boolean;
  userHeartRateBpm?: number;
  showLabels: boolean;
  onProjectAnchors: (anchors: ProjectedOrganAnchor[]) => void;
}

const SKIN_TONES: Record<AvatarTone, string> = {
  ivory: '#EDE4D7',
  sand: '#DEC7AE',
  slate: '#B3C3C9',
  bronze: '#B89172',
};

const MESH_BASE_COLORS: Record<string, string> = {
  organ_brain: '#6E93A4',
  organ_spinal_cord: '#7DA8BA',
  nerves_peripheral: '#C5AC6B',
  organ_heart: '#B2524C',
  vessels_arterial: '#BD4B45',
  vessels_venous: '#507CA0',
  organ_lungs: '#6B9997',
  organ_trachea: '#86B1AF',
  organ_liver: '#915445',
  organ_stomach: '#BA8B69',
  organ_pancreas: '#C9AA6D',
  organ_spleen: '#8B4D61',
  organ_kidneys: '#985B4E',
  organ_small_intestine: '#C49575',
  organ_large_intestine: '#A37B5C',
  organ_urinary_bladder: '#BF9B6B',
};

export function HumanBodyModel({
  profile,
  anatomicalModel,
  systemVisibility,
  splitAnatomy,
  skinOpacity,
  selectedOrgan,
  hoveredOrgan,
  onSelectOrgan,
  onHoverOrgan,
  animationMode,
  isolateSelected,
  userHeartRateBpm,
  showLabels,
  onProjectAnchors,
}: HumanBodyModelProps) {
  const assetCfg = ANATOMICAL_ASSET_MANIFEST[anatomicalModel];
  const gltf = useGLTF(assetCfg.url);
  const { camera, size } = useThree();

  const rootRef = useRef<THREE.Group>(null);
  const modelHostRef = useRef<THREE.Group>(null);
  const clockAccumRef = useRef(0);
  const lastEmitSignatureRef = useRef('');
  const meshRecordsRef = useRef<AnatomyMeshRecord[]>([]);
  const organAnchorsRef = useRef<Map<OrganId, THREE.Vector3>>(new Map());

  const proportions = useMemo(() => {
    const heightCm = profile?.heightCm ?? 172;
    const weightKg = profile?.weightKg ?? 69;
    const bmi = calculateBmi(weightKg, heightCm) || 22.5;

    const heightScale = THREE.MathUtils.clamp(heightCm / 171, 0.85, 1.16);
    const outerWidthFactor = THREE.MathUtils.clamp(
      0.93 + (bmi - 20) * 0.018,
      0.88,
      1.18
    );
    const neutralMult: [number, number, number] =
      assetCfg.neutralFrameScale ?? [1, 1, 1];
    const skinTone = SKIN_TONES[profile?.avatarTone ?? 'sand'];

    return {
      heightScale,
      outerWidthFactor,
      neutralMult,
      skinTone,
    };
  }, [profile, assetCfg.neutralFrameScale]);

  // Mount isolated scene clone, materials, mesh records, and organ centers when gltf.scene changes
  useEffect(() => {
    const host = modelHostRef.current;
    if (!host) return;
    const clonedScene = gltf.scene.clone(true);
    const list: AnatomyMeshRecord[] = [];
    const anchors = new Map<OrganId, THREE.Vector3>();
    const organAccumulator = new Map<OrganId, THREE.Box3>();

    clonedScene.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      const name = mesh.name;
      const organId = resolveOrganFromMeshName(name);
      const systemId = getMeshSystem(name);

      mesh.geometry.computeBoundingBox();
      const box = mesh.geometry.boundingBox?.clone() ?? new THREE.Box3();
      const center = new THREE.Vector3();
      box.getCenter(center);

      if (organId && PRIMARY_CALLOUT_ORGANS.includes(organId)) {
        const existingBox = organAccumulator.get(organId);
        if (existingBox) existingBox.union(box);
        else organAccumulator.set(organId, box.clone());
      }

      let colorHex = MESH_BASE_COLORS[name];
      if (!colorHex) {
        if (name.startsWith('muscle_')) colorHex = '#B55B4B';
        else if (name.startsWith('bone_')) colorHex = '#DDD3BE';
        else if (name === 'skin_surface') colorHex = '#E5D8C5';
        else colorHex = '#C9AD89';
      }

      const baseColor = new THREE.Color(colorHex);
      const isSkin = name === 'skin_surface';

      mesh.material = isSkin
        ? new THREE.MeshPhysicalMaterial({
            color: baseColor,
            roughness: 0.42,
            metalness: 0.02,
            clearcoat: 0.25,
            transparent: true,
            opacity: 0.18,
            depthWrite: false,
            side: THREE.FrontSide,
          })
        : new THREE.MeshStandardMaterial({
            color: baseColor,
            roughness: name.startsWith('bone_') ? 0.58 : 0.44,
            metalness: 0.05,
            transparent: false,
            opacity: 1,
          });

      mesh.castShadow = !isSkin;
      mesh.receiveShadow = !isSkin;

      list.push({
        mesh,
        name,
        organId,
        systemId,
        baseColor,
        center,
      });
    });

    for (const [orgId, box] of organAccumulator.entries()) {
      const c = new THREE.Vector3();
      box.getCenter(c);
      if (orgId === 'spinal_cord') c.y = Math.min(c.y, 1.24);
      anchors.set(orgId, c);
    }

    host.add(clonedScene);
    meshRecordsRef.current = list;
    organAnchorsRef.current = anchors;

    return () => {
      document.body.style.cursor = 'auto';
      host.remove(clonedScene);
      for (const item of list) {
        if (Array.isArray(item.mesh.material)) {
          item.mesh.material.forEach((m) => m.dispose());
        } else {
          item.mesh.material.dispose();
        }
      }
      meshRecordsRef.current = [];
      organAnchorsRef.current = new Map();
    };
  }, [gltf.scene]);

  useEffect(() => {
    syncAnatomyMeshAppearance(meshRecordsRef.current, {
      systemVisibility,
      splitAnatomy,
      skinOpacity,
      selectedOrgan,
      hoveredOrgan,
      isolateSelected,
      skinTone: proportions.skinTone,
      outerWidthFactor: proportions.outerWidthFactor,
      neutralMult: proportions.neutralMult,
    });
  }, [
    gltf.scene,
    systemVisibility,
    splitAnatomy,
    skinOpacity,
    selectedOrgan,
    hoveredOrgan,
    isolateSelected,
    proportions,
  ]);

  const tempVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    if (animationMode !== 'paused') {
      clockAccumRef.current += Math.min(delta, 0.05);
    }
    const t = clockAccumRef.current;

    if (rootRef.current) {
      const swayAmp = animationMode === 'idle' ? 0.024 : 0.008;
      rootRef.current.rotation.y = Math.sin(t * 0.42) * swayAmp;
    }

    const breathSpeed = animationMode === 'breathing' ? 1.8 : 1.35;
    const breathDepth = animationMode === 'breathing' ? 0.055 : 0.025;
    const breathWave = 0.5 + 0.5 * Math.sin(t * breathSpeed);

    const bpm =
      userHeartRateBpm && userHeartRateBpm > 35 && userHeartRateBpm < 210
        ? userHeartRateBpm
        : 68;
    const beatPeriod = 60 / bpm;
    const phase = (t % beatPeriod) / beatPeriod;
    const lub = Math.exp(-Math.pow((phase - 0.12) / 0.055, 2));
    const dub = 0.58 * Math.exp(-Math.pow((phase - 0.27) / 0.05, 2));
    const heartPulse = 1 + 0.065 * (lub + dub);

    for (const item of meshRecordsRef.current) {
      if (!item.mesh.visible) continue;
      if (item.name === 'organ_heart') {
        const c = item.center;
        item.mesh.scale.set(heartPulse, heartPulse, heartPulse);
        item.mesh.position.set(
          c.x * (1 - heartPulse),
          c.y * (1 - heartPulse),
          c.z * (1 - heartPulse)
        );
      } else if (item.name === 'organ_lungs') {
        const c = item.center;
        const sx = 1 + breathWave * breathDepth;
        const sy = 1 + breathWave * (breathDepth * 0.45);
        const sz = 1 + breathWave * (breathDepth * 1.15);
        item.mesh.scale.set(sx, sy, sz);
        item.mesh.position.set(c.x * (1 - sx), c.y * (1 - sy), c.z * (1 - sz));
      } else if (
        item.name === 'bone_left_thorax' ||
        item.name === 'bone_right_thorax'
      ) {
        const c = item.center;
        const sz = 1 + breathWave * (breathDepth * 0.42);
        item.mesh.scale.set(1, 1, sz);
        item.mesh.position.set(0, 0, c.z * (1 - sz));
      }
    }

    if (showLabels && rootRef.current && size.width > 0 && size.height > 0) {
      const projected: ProjectedOrganAnchor[] = [];
      let sig = '';

      for (const orgId of PRIMARY_CALLOUT_ORGANS) {
        const meta = ORGAN_CATALOG[orgId];
        if (!systemVisibility[meta.relatedSystem]) continue;
        const localCenter = organAnchorsRef.current.get(orgId);
        if (!localCenter) continue;

        tempVec.copy(localCenter);
        rootRef.current.localToWorld(tempVec);
        tempVec.project(camera);

        const inFront = tempVec.z < 1 && tempVec.z > -1;
        const px = (tempVec.x * 0.5 + 0.5) * size.width;
        const py = (-tempVec.y * 0.5 + 0.5) * size.height;

        projected.push({ organId: orgId, x: px, y: py, inFront });
        sig += `${orgId}:${Math.round(px)},${Math.round(py)},${inFront ? 1 : 0};`;
      }

      if (sig !== lastEmitSignatureRef.current) {
        lastEmitSignatureRef.current = sig;
        onProjectAnchors(projected);
      }
    } else if (!showLabels && lastEmitSignatureRef.current !== '') {
      lastEmitSignatureRef.current = '';
      onProjectAnchors([]);
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const organId = resolveOrganFromMeshName(e.object.name);
    if (organId) {
      onSelectOrgan(organId);
    }
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const organId = resolveOrganFromMeshName(e.object.name);
    if (organId) {
      document.body.style.cursor = 'pointer';
      onHoverOrgan(organId);
    }
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = 'auto';
    onHoverOrgan(null);
  };

  return (
    <group
      ref={rootRef}
      position={[0, -0.88, 0]}
      scale={[1, proportions.heightScale, 1]}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      <group ref={modelHostRef} />
    </group>
  );
}
