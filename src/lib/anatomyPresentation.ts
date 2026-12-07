import * as THREE from 'three';
import { BODY_SYSTEMS } from '@/lib/bodySystems';
import { BodySystemId, OrganId, SystemVisibilityMap } from '@/types/svastha';

export interface AnatomyMeshRecord {
  mesh: THREE.Mesh;
  name: string;
  organId: OrganId | null;
  systemId: BodySystemId | null;
  baseColor: THREE.Color;
  center: THREE.Vector3;
}

export function getMeshSystem(name: string): BodySystemId | null {
  if (name.startsWith('muscle_')) return 'muscular';
  if (name.startsWith('bone_')) return 'skeletal';
  if (
    name === 'organ_brain' ||
    name === 'organ_spinal_cord' ||
    name === 'nerves_peripheral'
  ) {
    return 'neural';
  }
  if (
    name === 'organ_heart' ||
    name === 'vessels_arterial' ||
    name === 'vessels_venous' ||
    name === 'organ_spleen'
  ) {
    return 'cardiovascular';
  }
  if (name === 'organ_lungs' || name === 'organ_trachea') {
    return 'respiratory';
  }
  if (
    name === 'organ_liver' ||
    name === 'organ_stomach' ||
    name === 'organ_pancreas' ||
    name === 'organ_small_intestine' ||
    name === 'organ_large_intestine'
  ) {
    return 'digestive';
  }
  if (name === 'organ_kidneys' || name === 'organ_urinary_bladder') {
    return 'urinary';
  }
  return null;
}

export function isMeshVisibleInSplit(
  meshName: string,
  systemVisibility: SystemVisibilityMap,
  splitAnatomy: boolean
): boolean {
  if (meshName === 'skin_surface') return true;
  const sys = getMeshSystem(meshName);
  if (!sys || !systemVisibility[sys]) return false;

  if (!splitAnatomy) return true;

  // Split-Anatomy:
  // Viewer's left (Anatomical Right, *_right_*) shows Muscular system
  // Viewer's right (Anatomical Left, *_left_*) shows Skeletal system
  if (meshName.startsWith('muscle_left_')) return false;
  if (
    meshName.startsWith('bone_right_thorax') ||
    meshName.startsWith('bone_right_pelvis') ||
    meshName.startsWith('bone_right_upper_limb') ||
    meshName.startsWith('bone_right_lower_limb')
  ) {
    return false;
  }
  return true;
}

export function syncAnatomyMeshAppearance(
  records: AnatomyMeshRecord[],
  opts: {
    systemVisibility: SystemVisibilityMap;
    splitAnatomy: boolean;
    skinOpacity: number;
    selectedOrgan: OrganId | null;
    hoveredOrgan: OrganId | null;
    isolateSelected: boolean;
    skinTone: string;
    outerWidthFactor: number;
    neutralMult: [number, number, number];
  }
) {
  const skinHex = new THREE.Color(opts.skinTone);

  for (const item of records) {
    const { mesh, name, organId, systemId, baseColor } = item;

    if (name === 'skin_surface') {
      const showSkin = opts.skinOpacity > 0.02;
      mesh.visible = showSkin;
      const mat = mesh.material as THREE.MeshPhysicalMaterial;
      mat.color.copy(skinHex);
      mat.opacity = opts.skinOpacity;
      mat.needsUpdate = true;
      mesh.scale.set(
        opts.outerWidthFactor * opts.neutralMult[0],
        1,
        opts.outerWidthFactor * opts.neutralMult[2]
      );
      // Let clicks pass straight through translucent outer skin to internal organs
      mesh.raycast =
        opts.skinOpacity < 0.55 ? () => {} : THREE.Mesh.prototype.raycast;
      continue;
    }

    const visible = isMeshVisibleInSplit(
      name,
      opts.systemVisibility,
      opts.splitAnatomy
    );
    mesh.visible = visible;
    if (!visible) continue;

    // Subtle width personalization ONLY on superficial muscle frame, never internal organs or bones
    if (name.startsWith('muscle_')) {
      const mFactor = 1 + (opts.outerWidthFactor - 1) * 0.55;
      mesh.scale.set(
        mFactor * opts.neutralMult[0],
        1,
        mFactor * opts.neutralMult[2]
      );
    } else {
      mesh.scale.set(1, 1, 1);
    }

    const mat = mesh.material as THREE.MeshStandardMaterial;
    const isSelected = Boolean(opts.selectedOrgan && organId === opts.selectedOrgan);
    const isHovered = Boolean(opts.hoveredOrgan && organId === opts.hoveredOrgan);

    if (opts.isolateSelected && opts.selectedOrgan && !isSelected) {
      mat.transparent = true;
      mat.opacity = 0.14;
      mat.depthWrite = false;
      mat.emissive.set('#000000');
      mat.emissiveIntensity = 0;
    } else {
      mat.transparent = false;
      mat.opacity = 1;
      mat.depthWrite = true;
      mat.color.copy(baseColor);

      if (isSelected) {
        const sysColor = systemId ? BODY_SYSTEMS[systemId].color : '#C9AD89';
        mat.emissive.set(sysColor);
        mat.emissiveIntensity = 0.65;
      } else if (isHovered) {
        mat.emissive.set('#EAE5DC');
        mat.emissiveIntensity = 0.32;
      } else {
        mat.emissive.set('#000000');
        mat.emissiveIntensity = 0;
      }
    }
    mat.needsUpdate = true;
  }
}
