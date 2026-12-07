import { BmiRecord, LifestyleEntry, UserProfile } from '@/types/svastha';

function daysAgoIso(days: number): string {
  const dt = new Date();
  dt.setDate(dt.getDate() - days);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDemoProfile(): UserProfile {
  const now = new Date().toISOString();
  return {
    id: 'demo-user-svastha',
    name: 'Aarav',
    age: 29,
    gender: 'male',
    anatomicalModel: 'male',
    genderOrAppearance: 'neutral',
    avatarTone: 'sand',
    heightCm: 175,
    weightKg: 71.5,
    activityLevel: 'moderate',
    wellnessGoal: 'balanced_wellness',
    limitations: 'Mild lower-back stiffness after long desk days',
    language: 'en',
    onboardingComplete: true,
    createdAt: now,
    updatedAt: now,
  };
}

export function createDemoEntries(): LifestyleEntry[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'demo-entry-today',
      mode: 'daily',
      date: daysAgoIso(0),
      source: 'self_reported',
      sleep: {
        durationHours: 6.1,
        quality: 3,
        bedtime: '00:20',
        wakeTime: '06:26',
      },
      hydration: {
        liters: 1.35,
        glasses: 5,
      },
      activity: {
        steps: 4650,
        exerciseMinutes: 25,
        workoutType: 'Brisk Walk',
        intensity: 'moderate',
        sittingMinutes: 420,
      },
      nutrition: {
        foodConsumed: 'Oats with almonds, lentil bowl with rice, roasted veggies',
        mealsCount: 3,
        proteinG: 54,
        carbsG: 195,
        fatsG: 52,
        calories: 1620,
      },
      screenTime: {
        totalMinutes: 410,
        mobileMinutes: 145,
        laptopMinutes: 265,
        continuousSittingMinutes: 135,
        topApps: [
          { name: 'Work IDE & Browser', minutes: 210 },
          { name: 'Messaging & Mail', minutes: 85 },
          { name: 'Short Video / Social', minutes: 60 },
        ],
      },
      mental: {
        stressLevel: 4,
        mood: 'tired',
        focusLevel: 3,
        relaxationActivity: 'Box breathing',
        relaxationMinutes: 6,
      },
      notes: 'Long sprint day with afternoon desk work.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'demo-entry-1',
      mode: 'daily',
      date: daysAgoIso(1),
      source: 'self_reported',
      sleep: {
        durationHours: 7.4,
        quality: 4,
        bedtime: '23:15',
        wakeTime: '06:40',
      },
      hydration: {
        liters: 2.25,
        glasses: 9,
      },
      activity: {
        steps: 8200,
        exerciseMinutes: 42,
        workoutType: 'Mobility & Cycling',
        intensity: 'moderate',
        sittingMinutes: 310,
      },
      nutrition: {
        foodConsumed: 'Greek yogurt bowl, grilled tofu & quinoa, vegetable stir-fry',
        mealsCount: 3,
        proteinG: 78,
        carbsG: 205,
        fatsG: 58,
        calories: 1840,
      },
      screenTime: {
        totalMinutes: 300,
        mobileMinutes: 105,
        laptopMinutes: 195,
        continuousSittingMinutes: 80,
        topApps: [
          { name: 'Work Browser', minutes: 170 },
          { name: 'Reading & Podcasts', minutes: 55 },
        ],
      },
      mental: {
        stressLevel: 2,
        mood: 'calm',
        focusLevel: 4,
        relaxationActivity: 'Evening walk without phone',
        relaxationMinutes: 20,
      },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'demo-entry-2',
      mode: 'quick',
      date: daysAgoIso(2),
      source: 'voice_confirmed',
      hydration: {
        liters: 1.75,
        glasses: 7,
      },
      activity: {
        steps: 6100,
        exerciseMinutes: 30,
        workoutType: 'Light Yoga',
        intensity: 'light',
      },
      sleep: {
        durationHours: 6.8,
        quality: 3,
      },
      screenTime: {
        totalMinutes: 365,
        mobileMinutes: 130,
        laptopMinutes: 235,
      },
      notes: 'Quick partial entry — skipped full meal tracking.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'demo-entry-3',
      mode: 'daily',
      date: daysAgoIso(3),
      source: 'self_reported',
      sleep: {
        durationHours: 7.8,
        quality: 5,
        bedtime: '22:50',
        wakeTime: '06:40',
      },
      hydration: {
        liters: 2.5,
        glasses: 10,
      },
      activity: {
        steps: 9400,
        exerciseMinutes: 50,
        workoutType: 'Strength & Walk',
        intensity: 'moderate',
        sittingMinutes: 260,
      },
      screenTime: {
        totalMinutes: 255,
        mobileMinutes: 85,
        laptopMinutes: 170,
        continuousSittingMinutes: 60,
      },
      mental: {
        stressLevel: 2,
        mood: 'energized',
        focusLevel: 5,
      },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'demo-entry-weekly',
      mode: 'weekly',
      date: daysAgoIso(4),
      periodStart: daysAgoIso(10),
      periodEnd: daysAgoIso(4),
      source: 'self_reported',
      sleep: {
        durationHours: 6.9,
        quality: 4,
      },
      hydration: {
        liters: 1.9,
      },
      activity: {
        exerciseMinutes: 165,
        workoutType: 'Mixed walking & mobility (weekly total)',
        intensity: 'moderate',
        sittingMinutes: 350,
      },
      screenTime: {
        totalMinutes: 340,
        mobileMinutes: 115,
        laptopMinutes: 225,
      },
      mental: {
        stressLevel: 3,
        mood: 'neutral',
      },
      notes: 'Sample weekly summary for the prior week.',
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export function createDemoBmiHistory(): BmiRecord[] {
  return [
    { id: 'bmi-1', date: daysAgoIso(21), weightKg: 73.0, heightCm: 175, bmi: 23.8 },
    { id: 'bmi-2', date: daysAgoIso(14), weightKg: 72.4, heightCm: 175, bmi: 23.6 },
    { id: 'bmi-3', date: daysAgoIso(7), weightKg: 71.9, heightCm: 175, bmi: 23.5 },
    { id: 'bmi-4', date: daysAgoIso(0), weightKg: 71.5, heightCm: 175, bmi: 23.3 },
  ];
}
