import { BodySystemId, OrganId } from '@/types/svastha';

export interface OrganMetadata {
  id: OrganId;
  meshNames: string[];
  name: string;
  latinName: string;
  location: string;
  functionSummary: string;
  relatedSystem: BodySystemId;
  lifestyleFactors: string[];
  defaultLabelSide: 'left' | 'right';
}

export const ORGAN_CATALOG: Record<OrganId, OrganMetadata> = {
  brain: {
    id: 'brain',
    meshNames: ['organ_brain'],
    name: 'Brain',
    latinName: 'Encephalon',
    location: 'Cranial cavity (superior head)',
    functionSummary:
      'Central command center integrating sensory perception, cognition, memory, circadian sleep regulation, and autonomic nervous-system balance.',
    relatedSystem: 'neural',
    lifestyleFactors: [
      'Consistent 7–9 hour sleep window for glymphatic and cognitive recovery',
      'Mental stress management and relaxation habits',
      'Evening screen brightness and cognitive stimulation before sleep',
      'Hydration and steady dietary fuel',
    ],
    defaultLabelSide: 'right',
  },
  spinal_cord: {
    id: 'spinal_cord',
    meshNames: ['organ_spinal_cord'],
    name: 'Spinal Cord',
    latinName: 'Medulla spinalis',
    location: 'Vertebral canal (neck through lower back)',
    functionSummary:
      'Primary neural highway relaying motor commands from the brain to muscles and sensory feedback back to the central nervous system.',
    relatedSystem: 'neural',
    lifestyleFactors: [
      'Seated posture and laptop screen ergonomics',
      'Regular mobility breaks during prolonged sitting',
      'Core and back muscular support',
    ],
    defaultLabelSide: 'left',
  },
  heart: {
    id: 'heart',
    meshNames: ['organ_heart'],
    name: 'Heart',
    latinName: 'Cor',
    location: 'Middle mediastinum (center-left thorax behind sternum)',
    functionSummary:
      'Four-chambered muscular pump circulating oxygenated blood to body tissues and venous blood through the lungs for gas exchange.',
    relatedSystem: 'cardiovascular',
    lifestyleFactors: [
      'Regular aerobic walking, cycling, or moderate exercise',
      'Breaking up prolonged sitting hours',
      'Hydration supporting blood plasma volume',
      'Sleep recovery and stress modulation',
    ],
    defaultLabelSide: 'right',
  },
  lungs: {
    id: 'lungs',
    meshNames: ['organ_lungs'],
    name: 'Lungs',
    latinName: 'Pulmones',
    location: 'Left and right thoracic cavities inside the ribcage',
    functionSummary:
      'Spongy paired respiratory organs transferring inhaled oxygen into bloodstream capillaries and expelling carbon dioxide.',
    relatedSystem: 'respiratory',
    lifestyleFactors: [
      'Cardiorespiratory movement and brisk walking',
      'Upright ribcage posture vs. slumped screen posture',
      'Slow diaphragmatic breathing for autonomic calm',
    ],
    defaultLabelSide: 'left',
  },
  trachea: {
    id: 'trachea',
    meshNames: ['organ_trachea'],
    name: 'Trachea & Primary Bronchi',
    latinName: 'Trachea',
    location: 'Anterior neck descending into upper thorax',
    functionSummary:
      'Cartilage-supported airway conducting warm, filtered air from the larynx down into the left and right lungs.',
    relatedSystem: 'respiratory',
    lifestyleFactors: [
      'Hydration keeping airway mucosa comfortable',
      'Neck alignment during phone and laptop use',
      'Clean indoor air and outdoor walking breaks',
    ],
    defaultLabelSide: 'right',
  },
  liver: {
    id: 'liver',
    meshNames: ['organ_liver'],
    name: 'Liver',
    latinName: 'Hepar',
    location: 'Right upper abdomen beneath the diaphragm and lower ribs',
    functionSummary:
      'Primary metabolic organ processing absorbed nutrients, storing glycogen, synthesizing plasma proteins, and producing bile for fat digestion.',
    relatedSystem: 'digestive',
    lifestyleFactors: [
      'Balanced meals limiting excess added sugars and ultra-processed fats',
      'Adequate daily hydration',
      'Regular physical activity supporting metabolic sensitivity',
    ],
    defaultLabelSide: 'left',
  },
  stomach: {
    id: 'stomach',
    meshNames: ['organ_stomach'],
    name: 'Stomach',
    latinName: 'Gaster',
    location: 'Left upper abdomen under the diaphragm',
    functionSummary:
      'Muscular digestive chamber mixing food with gastric secretions and enzymes to prepare nutrients for intestinal absorption.',
    relatedSystem: 'digestive',
    lifestyleFactors: [
      'Unrushed meal pacing and regular meal timing',
      'Managing high stress which can slow or sensitize digestion',
      'Light walking after heavier meals',
    ],
    defaultLabelSide: 'right',
  },
  pancreas: {
    id: 'pancreas',
    meshNames: ['organ_pancreas'],
    name: 'Pancreas',
    latinName: 'Pancreas',
    location: 'Upper posterior abdomen behind the stomach',
    functionSummary:
      'Dual-role gland releasing digestive enzymes into the duodenum and hormones (insulin and glucagon) to help steady blood glucose.',
    relatedSystem: 'digestive',
    lifestyleFactors: [
      'Pairing carbohydrates with protein and fiber',
      'Avoiding frequent large added-sugar spikes',
      'Post-meal movement supporting glucose uptake by muscles',
    ],
    defaultLabelSide: 'right',
  },
  spleen: {
    id: 'spleen',
    meshNames: ['organ_spleen'],
    name: 'Spleen',
    latinName: 'Lien',
    location: 'Left upper quadrant beside the stomach under the 9th–11th ribs',
    functionSummary:
      'Vascular lymphatic organ filtering aged red blood cells, storing immune cells, and supporting immune surveillance.',
    relatedSystem: 'cardiovascular',
    lifestyleFactors: [
      'Restorative sleep supporting immune regulation',
      'Hydration and balanced nutrient intake',
      'Consistent moderate physical activity',
    ],
    defaultLabelSide: 'right',
  },
  kidneys: {
    id: 'kidneys',
    meshNames: ['organ_kidneys'],
    name: 'Kidneys',
    latinName: 'Renes',
    location: 'Retroperitoneal posterior abdomen (left and right flanks)',
    functionSummary:
      'Paired filtration organs clearing metabolic waste, regulating fluid volume, balancing electrolytes, and supporting blood pressure homeostasis.',
    relatedSystem: 'urinary',
    lifestyleFactors: [
      'Steady water intake distributed across the day',
      'Moderate dietary sodium intake',
      'Regular daily movement supporting healthy circulation',
    ],
    defaultLabelSide: 'left',
  },
  small_intestine: {
    id: 'small_intestine',
    meshNames: ['organ_small_intestine'],
    name: 'Small Intestine',
    latinName: 'Intestinum tenue',
    location: 'Central abdominal cavity framed by the colon',
    functionSummary:
      'Coiled absorptive tract (duodenum, jejunum, ileum) where amino acids, fatty acids, glucose, vitamins, and minerals enter circulation.',
    relatedSystem: 'digestive',
    lifestyleFactors: [
      'Whole-food protein, fiber, and micronutrient variety',
      'Adequate hydration for nutrient transport',
      'Regular gentle physical movement',
    ],
    defaultLabelSide: 'right',
  },
  large_intestine: {
    id: 'large_intestine',
    meshNames: ['organ_large_intestine'],
    name: 'Large Intestine',
    latinName: 'Intestinum crassum',
    location: 'Outer abdominal frame (ascending, transverse, descending colon)',
    functionSummary:
      'Reabsorbs water and electrolytes while hosting beneficial gut microbiota that ferment dietary fiber.',
    relatedSystem: 'digestive',
    lifestyleFactors: [
      'Daily water intake preventing sluggish transit',
      'Dietary fiber from vegetables, legumes, and whole grains',
      'Reducing prolonged uninterrupted sitting',
    ],
    defaultLabelSide: 'left',
  },
  urinary_bladder: {
    id: 'urinary_bladder',
    meshNames: ['organ_urinary_bladder'],
    name: 'Urinary Bladder',
    latinName: 'Vesica urinaria',
    location: 'Anterior pelvic cavity behind the pubic symphysis',
    functionSummary:
      'Distensible muscular reservoir temporarily storing urine delivered from the kidneys via the ureters.',
    relatedSystem: 'urinary',
    lifestyleFactors: [
      'Balanced daytime hydration habits',
      'Regular movement breaks instead of prolonged sitting',
    ],
    defaultLabelSide: 'right',
  },
  major_bones: {
    id: 'major_bones',
    meshNames: [
      'bone_cranium',
      'bone_spine',
      'bone_left_thorax',
      'bone_right_thorax',
      'bone_left_pelvis',
      'bone_right_pelvis',
      'bone_left_upper_limb',
      'bone_right_upper_limb',
      'bone_left_lower_limb',
      'bone_right_lower_limb',
    ],
    name: 'Major Skeletal Structures',
    latinName: 'Systema skeletale',
    location: 'Cranium, vertebral column, ribcage, pelvis, and limb shafts',
    functionSummary:
      'Structural bone framework supporting posture, protecting internal organs, anchoring muscles, and housing bone marrow.',
    relatedSystem: 'skeletal',
    lifestyleFactors: [
      'Weight-bearing walking and daily steps',
      'Spine and neck alignment during screen work',
      'Protein, calcium, and vitamin D intake',
    ],
    defaultLabelSide: 'right',
  },
  major_muscles: {
    id: 'major_muscles',
    meshNames: [
      'muscle_left_head_neck',
      'muscle_right_head_neck',
      'muscle_left_torso',
      'muscle_right_torso',
      'muscle_left_upper_limb',
      'muscle_right_upper_limb',
      'muscle_left_lower_limb',
      'muscle_right_lower_limb',
    ],
    name: 'Major Muscle Groups',
    latinName: 'Systema musculare',
    location: 'Head/neck, pectorals/abdominals/back, upper and lower limbs',
    functionSummary:
      'Contractile skeletal muscles generating movement, stabilizing joints, assisting venous blood return, and utilizing glucose.',
    relatedSystem: 'muscular',
    lifestyleFactors: [
      'Daily protein intake for muscle repair',
      'Resistance, mobility, and brisk walking activity',
      'Stretching to counter long sitting bouts',
    ],
    defaultLabelSide: 'left',
  },
  vascular_tree: {
    id: 'vascular_tree',
    meshNames: ['vessels_arterial', 'vessels_venous'],
    name: 'Arterial & Venous Network',
    latinName: 'Vasa sanguinea',
    location: 'Systemic trunk and limb arterial/venous pathways',
    functionSummary:
      'Elastic arteries distribute oxygenated blood from the heart under pressure while veins return blood aided by muscle contractions.',
    relatedSystem: 'cardiovascular',
    lifestyleFactors: [
      'Frequent walking breaks activating calf venous pump',
      'Aerobic activity supporting vascular elasticity',
      'Steady hydration maintaining plasma flow',
    ],
    defaultLabelSide: 'left',
  },
  peripheral_nerves: {
    id: 'peripheral_nerves',
    meshNames: ['nerves_peripheral'],
    name: 'Peripheral Nerve Plexus',
    latinName: 'Systema nervosum periphericum',
    location: 'Branching cranial, brachial, thoracic, and sciatic pathways',
    functionSummary:
      'Conducts sensory and motor signals between the spinal cord and limbs, skin, and visceral organs.',
    relatedSystem: 'neural',
    lifestyleFactors: [
      'Posture breaks preventing nerve compression from long sitting',
      'Restorative sleep and balanced B-vitamin nutrition',
      'Stress down-regulation practices',
    ],
    defaultLabelSide: 'left',
  },
};

export const PRIMARY_CALLOUT_ORGANS: OrganId[] = [
  'brain',
  'trachea',
  'lungs',
  'heart',
  'liver',
  'stomach',
  'spleen',
  'pancreas',
  'kidneys',
  'small_intestine',
  'large_intestine',
  'urinary_bladder',
  'spinal_cord',
];

export const ALL_ORGAN_IDS: OrganId[] = [
  ...PRIMARY_CALLOUT_ORGANS,
  'major_bones',
  'major_muscles',
  'vascular_tree',
  'peripheral_nerves',
];

const MESH_TO_ORGAN_MAP = new Map<string, OrganId>();
for (const organ of Object.values(ORGAN_CATALOG)) {
  for (const meshName of organ.meshNames) {
    MESH_TO_ORGAN_MAP.set(meshName, organ.id);
  }
}

/**
 * Deterministic mesh-to-organ resolver. Returns null if the mesh is not an identified anatomical structure
 * (e.g., outer skin shell or unmapped surface), preventing random/fabricated organ info.
 */
export function resolveOrganFromMeshName(meshName: string): OrganId | null {
  return MESH_TO_ORGAN_MAP.get(meshName) ?? null;
}

export function resolveSystemFromMeshName(meshName: string): BodySystemId | null {
  const organId = resolveOrganFromMeshName(meshName);
  if (organId) return ORGAN_CATALOG[organId].relatedSystem;
  return null;
}

export interface AnatomicalAssetConfig {
  id: 'male' | 'female' | 'neutral';
  label: string;
  url: string;
  attributionShort: string;
  neutralFrameScale?: [number, number, number];
}

export const ANATOMICAL_ASSET_MANIFEST: Record<'male' | 'female' | 'neutral', AnatomicalAssetConfig> = {
  male: {
    id: 'male',
    label: 'Male Anatomical Model',
    url: '/models/anatomy/male-anatomy.glb',
    attributionShort: 'BodyParts3D 4.0 (© DBCLS, CC BY 4.0)',
  },
  female: {
    id: 'female',
    label: 'Female Anatomical Model',
    url: '/models/anatomy/female-anatomy.glb',
    attributionShort: 'HuBMAP United Female v1.5 + BodyParts3D (CC BY 4.0)',
  },
  neutral: {
    id: 'neutral',
    label: 'Neutral Anatomical Model',
    url: '/models/anatomy/male-anatomy.glb',
    attributionShort: 'Non-reproductive BodyParts3D reference (CC BY 4.0)',
    neutralFrameScale: [0.96, 1.0, 0.97],
  },
};

export const RIGGED_GAIT_MODEL_URL = '/models/anatomy/xbot-rigged.glb';
