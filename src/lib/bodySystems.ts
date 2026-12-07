import { BodySystemId } from '@/types/svastha';

export interface BodySystemMeta {
  id: BodySystemId;
  name: string;
  shortName: string;
  color: string;
  badgeBg: string;
  badgeText: string;
  ringColor: string;
  hotspotPosition: [number, number, number];
  cameraFocus: [number, number, number];
  summary: string;
  functionExplanation: string;
  lifestyleFactors: string[];
  practicalSuggestions: string[];
}

export const BODY_SYSTEMS: Record<BodySystemId, BodySystemMeta> = {
  muscular: {
    id: 'muscular',
    name: 'Muscular System',
    shortName: 'Muscular',
    color: '#B86D52',
    badgeBg: 'rgba(184, 109, 82, 0.14)',
    badgeText: '#8E4D36',
    ringColor: 'rgba(184, 109, 82, 0.45)',
    hotspotPosition: [-0.22, 1.12, 0.08],
    cameraFocus: [-0.18, 1.05, 1.4],
    summary: 'Powers posture, movement, metabolic glucose uptake, and joint stability.',
    functionExplanation:
      'Skeletal muscles generate movement and maintain posture against gravity. Muscle tissue relies on regular mechanical contraction, dietary protein building blocks, hydration, and overnight recovery to repair and stay resilient.',
    lifestyleFactors: [
      'Daily protein intake and meal distribution',
      'Strength, mobility, and walking activity',
      'Hydration and electrolyte balance',
      'Sleep duration for overnight tissue recovery',
    ],
    practicalSuggestions: [
      'Include a reliable protein source across main meals to support muscle maintenance.',
      'Add light resistance or bodyweight mobility twice or more per week.',
      'Stretch hip flexors, calves, and neck/shoulders if you sit for long periods.',
    ],
  },
  skeletal: {
    id: 'skeletal',
    name: 'Skeletal System',
    shortName: 'Skeletal',
    color: '#C9AD89',
    badgeBg: 'rgba(201, 173, 137, 0.22)',
    badgeText: '#7D6442',
    ringColor: 'rgba(201, 173, 137, 0.55)',
    hotspotPosition: [0.14, 0.52, 0.08],
    cameraFocus: [0.1, 0.72, 1.5],
    summary: 'Provides structural framing, protects vital organs, and adapts to weight-bearing load.',
    functionExplanation:
      'Your skull, spine, ribcage, pelvis, and limb bones anchor your posture and shield internal organs. Weight-bearing steps, spinal alignment during sitting, and nutrient-dense eating help keep joints and bone tissue supported.',
    lifestyleFactors: [
      'Daily walking steps and weight-bearing activity',
      'Prolonged sitting posture and ergonomic screen height',
      'Overall nutritional adequacy (protein, calcium/vitamin D-rich foods)',
    ],
    practicalSuggestions: [
      'Position your laptop or monitor near eye level to reduce neck-spine flexion.',
      'Accumulate regular upright walking breaks throughout the day.',
      'Use gentle spine mobility (cat-cow or standing side bends) to ease stiffness.',
    ],
  },
  neural: {
    id: 'neural',
    name: 'Nervous System',
    shortName: 'Nervous',
    color: '#648798',
    badgeBg: 'rgba(100, 135, 152, 0.14)',
    badgeText: '#3A5B6B',
    ringColor: 'rgba(100, 135, 152, 0.45)',
    hotspotPosition: [0, 1.58, 0.08],
    cameraFocus: [0, 1.52, 1.1],
    summary: 'Coordinates perception, autonomic stress response, sleep cycles, and cognitive focus.',
    functionExplanation:
      'Your brain, spinal cord, and peripheral nerves act as an electrical communication network. They regulate alertness during the day, initiate restorative down-regulation during sleep, and modulate how your body responds to psychological stress and visual stimulation.',
    lifestyleFactors: [
      'Sleep duration, regularity, and perceived sleep quality',
      'Evening screen exposure and continuous mental load',
      'Perceived stress, mood shifts, and relaxation habits',
      'Adequate hydration and micronutrient support',
    ],
    practicalSuggestions: [
      'Dim bright screens 30–45 minutes before your target bedtime.',
      'Use 3–5 minutes of slow nasal breathing (4s inhale, 6s exhale) during high-stress blocks.',
      'Keep wake-up times consistent within a 45-minute window when possible.',
    ],
  },
  cardiovascular: {
    id: 'cardiovascular',
    name: 'Cardiovascular System',
    shortName: 'Cardiovascular',
    color: '#A85B56',
    badgeBg: 'rgba(168, 91, 86, 0.14)',
    badgeText: '#87423D',
    ringColor: 'rgba(168, 91, 86, 0.45)',
    hotspotPosition: [0.03, 1.29, 0.08],
    cameraFocus: [0.05, 1.25, 1.15],
    summary: 'Circulates oxygen, nutrients, hormones, and fluids across every tissue in the body.',
    functionExplanation:
      'Your heart and blood vessels maintain steady blood flow so working muscles, organs, and your brain receive oxygen and fuel while metabolic waste is cleared. Movement intensity, fluid balance, and prolonged stillness all shape everyday circulatory demand.',
    lifestyleFactors: [
      'Aerobic movement duration and workout intensity',
      'Daily sitting hours and uninterrupted sedentary bouts',
      'Hydration volume supporting plasma volume and flow',
      'Dietary balance of fats, sodium, fiber, and added sugars',
    ],
    practicalSuggestions: [
      'Break up every 45–60 minutes of desk sitting with 2–3 minutes of gentle walking.',
      'Aim for brisk, conversational-pace walking or cycling sessions across the week.',
      'Sip water steadily across the day rather than catching up all at once.',
    ],
  },
  respiratory: {
    id: 'respiratory',
    name: 'Respiratory System',
    shortName: 'Respiratory',
    color: '#5E8E8D',
    badgeBg: 'rgba(94, 142, 141, 0.14)',
    badgeText: '#2F5F5E',
    ringColor: 'rgba(94, 142, 141, 0.45)',
    hotspotPosition: [-0.08, 1.32, 0.08],
    cameraFocus: [-0.1, 1.3, 1.2],
    summary: 'Exchanges oxygen and carbon dioxide with each breath and supports autonomic calm.',
    functionExplanation:
      'Your trachea, bronchial tree, and lungs draw oxygen into the bloodstream and expel carbon dioxide. Posture, aerobic conditioning, and breathing cadence directly influence ribcage expansion and calm nervous-system tone.',
    lifestyleFactors: [
      'Moderate-to-vigorous cardiovascular exercise',
      'Upper-body posture during laptop and phone use',
      'Intentional breathwork or relaxation practices',
      'Indoor air freshness and movement breaks',
    ],
    practicalSuggestions: [
      'Practice thoracic extension and deep diaphragmatic breaths after long screen sessions.',
      'Include gentle brisk movement that elevates breathing slightly while staying comfortable.',
      'Avoid slumping over laptops for hours without opening your chest and shoulders.',
    ],
  },
  digestive: {
    id: 'digestive',
    name: 'Digestive System',
    shortName: 'Digestive',
    color: '#8C7A5B',
    badgeBg: 'rgba(140, 122, 91, 0.16)',
    badgeText: '#62533A',
    ringColor: 'rgba(140, 122, 91, 0.45)',
    hotspotPosition: [0.02, 1.05, 0.09],
    cameraFocus: [0, 1.05, 1.2],
    summary: 'Breaks down meals into absorbable nutrients, amino acids, glucose, and fluids.',
    functionExplanation:
      'Your esophagus, stomach, liver, pancreas, and intestinal tract process food and liquids into energy and building blocks while housing trillions of beneficial microbes. Meal timing, fiber, hydration, stress, and gentle post-meal movement all affect digestive comfort.',
    lifestyleFactors: [
      'Meal regularity, food quality, and macronutrient balance',
      'Added sugars, ultra-processed ingredients, and portion balance',
      'Daily fluid intake supporting smooth digestion',
      'Stress levels and post-meal light walking',
    ],
    practicalSuggestions: [
      'Take a gentle 5–10 minute walk after heavier meals when practical.',
      'Pair carbohydrates with protein and fiber to steady post-meal energy.',
      'Prioritize whole foods and read nutrition labels for added sugars and allergens.',
    ],
  },
  urinary: {
    id: 'urinary',
    name: 'Urinary System',
    shortName: 'Urinary',
    color: '#738C9E',
    badgeBg: 'rgba(115, 140, 158, 0.16)',
    badgeText: '#3A5568',
    ringColor: 'rgba(115, 140, 158, 0.45)',
    hotspotPosition: [-0.05, 0.96, -0.02],
    cameraFocus: [0, 0.94, 1.25],
    summary: 'Filters metabolic waste from blood, regulates fluid balance, and maintains electrolytes.',
    functionExplanation:
      'Your kidneys continuously filter plasma to balance water, sodium, and pH levels while routing excess fluids through the ureters to the urinary bladder. Consistent daily hydration and moderate sodium habits support smooth renal filtration.',
    lifestyleFactors: [
      'Daily water intake and steady hydration habits',
      'Sodium and ultra-processed food frequency',
      'Blood circulation from regular physical movement',
    ],
    practicalSuggestions: [
      'Sip water steadily across the morning and afternoon rather than only when thirsty.',
      'Notice urine color (pale straw generally reflects comfortable everyday hydration).',
      'Limit heavily salted packaged snacks when trying to support fluid balance.',
    ],
  },
};

export const BODY_SYSTEM_ORDER: BodySystemId[] = [
  'muscular',
  'skeletal',
  'neural',
  'cardiovascular',
  'respiratory',
  'digestive',
  'urinary',
];
