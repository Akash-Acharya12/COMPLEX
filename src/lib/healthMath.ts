import {
  ActivityLevel,
  BmiAssessment,
  LifestyleEntry,
  WellnessGoal,
} from '@/types/svastha';

export function calculateBmi(weightKg: number, heightCm: number): number {
  if (!weightKg || !heightCm || heightCm <= 0) return 0;
  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);
  return Math.round(bmi * 10) / 10;
}

export function assessBmi(
  weightKg: number,
  heightCm: number,
  age: number
): BmiAssessment {
  const bmi = calculateBmi(weightKg, heightCm);
  const disclaimer =
    'BMI is a general screening indicator based on height and weight alone—not a medical diagnosis, body composition scan, or direct measure of organ or metabolic health.';

  if (bmi <= 0) {
    return {
      bmi: 0,
      isAdult: age >= 20,
      categoryLabel: 'Incomplete measurements',
      categoryTone: 'neutral',
      explanation: 'Enter valid height and weight to calculate your BMI.',
      disclaimer,
    };
  }

  // Strictly follow prompt: apply adult BMI categories ONLY for adults aged 20+
  if (age < 20) {
    return {
      bmi,
      isAdult: false,
      categoryLabel: 'Youth Numeric Index (Under 20)',
      categoryTone: 'blue',
      explanation:
        'Adult BMI cutoffs do not apply under age 20. For children and teens, clinicians interpret BMI alongside age- and sex-specific growth percentiles.',
      disclaimer,
    };
  }

  if (bmi < 18.5) {
    return {
      bmi,
      isAdult: true,
      categoryLabel: 'Underweight Range (< 18.5)',
      categoryTone: 'blue',
      explanation:
        'Falls below the standard adult reference band of 18.5–24.9. Individual frame size, muscle mass, and nutrition context matter.',
      disclaimer,
    };
  }

  if (bmi < 25) {
    return {
      bmi,
      isAdult: true,
      categoryLabel: 'Standard Reference Range (18.5–24.9)',
      categoryTone: 'teal',
      explanation:
        'Falls within the standard adult population screening range. Everyday sleep, movement, and nutrition habits remain key drivers of wellness.',
      disclaimer,
    };
  }

  if (bmi < 30) {
    return {
      bmi,
      isAdult: true,
      categoryLabel: 'Above Standard Range (25.0–29.9)',
      categoryTone: 'sand',
      explanation:
        'Falls in the adult overweight screening band. Because BMI cannot distinguish muscle from adipose tissue, combine it with lifestyle habits and professional guidance if needed.',
      disclaimer,
    };
  }

  return {
    bmi,
    isAdult: true,
    categoryLabel: 'Elevated Screening Range (30.0+)',
    categoryTone: 'coral',
    explanation:
      'Falls in the elevated adult BMI screening band. Consider discussing personalized nutrition, movement, and metabolic screening with a qualified healthcare professional.',
    disclaimer,
  };
}

export function getTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return 'Unknown date';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatEntryPeriod(entry: LifestyleEntry): string {
  if (entry.mode === 'weekly' && entry.periodStart && entry.periodEnd) {
    return `Weekly summary: ${formatDisplayDate(entry.periodStart)} – ${formatDisplayDate(entry.periodEnd)}`;
  }
  if (entry.mode === 'quick') {
    return `Quick log · ${formatDisplayDate(entry.date)}`;
  }
  return `Daily log · ${formatDisplayDate(entry.date)}`;
}

export function formatMinutesAsHours(mins?: number): string {
  if (mins === undefined || mins === null || Number.isNaN(mins)) return '—';
  const h = Math.floor(mins / 60);
  const m = Math.round(mins % 60);
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export const ACTIVITY_LEVEL_LABELS: Record<ActivityLevel, string> = {
  sedentary: 'Mostly Sedentary (desk-based)',
  light: 'Lightly Active (light walking)',
  moderate: 'Moderately Active (3–4 sessions/wk)',
  active: 'Active (regular exercise)',
  very_active: 'Very Active (high daily training)',
};

export const WELLNESS_GOAL_LABELS: Record<WellnessGoal, string> = {
  balanced_wellness: 'Overall Balanced Wellness',
  energy_sleep: 'Better Sleep & Daily Energy',
  cardio_fitness: 'Cardiovascular Stamina',
  strength_nutrition: 'Strength & Protein Balance',
  stress_recovery: 'Stress Recovery & Calm Focus',
  reduce_sedentary: 'Reduce Screen Fatigue & Sitting',
};

/**
 * Returns daily/quick entries for a specific date (strictly NEVER expands weekly summaries into daily slots).
 */
export function getEntriesForDate(
  entries: LifestyleEntry[],
  dateIso: string
): LifestyleEntry[] {
  return entries.filter(
    (entry) => entry.mode !== 'weekly' && entry.date === dateIso
  );
}

/**
 * Safely merges partial daily/quick entries recorded on the same day without inventing missing fields.
 */
export function summarizeDailyEntries(entries: LifestyleEntry[]) {
  if (entries.length === 0) {
    return {
      hasAnyData: false,
      sleepHours: undefined as number | undefined,
      sleepQuality: undefined as number | undefined,
      waterLiters: undefined as number | undefined,
      waterGlasses: undefined as number | undefined,
      steps: undefined as number | undefined,
      exerciseMinutes: undefined as number | undefined,
      sittingMinutes: undefined as number | undefined,
      proteinG: undefined as number | undefined,
      calories: undefined as number | undefined,
      mealsCount: undefined as number | undefined,
      screenMinutes: undefined as number | undefined,
      stressLevel: undefined as number | undefined,
      mood: undefined as string | undefined,
      heartRateBpm: undefined as number | undefined,
    };
  }

  let waterLiters = 0;
  let hasWaterLiters = false;
  let waterGlasses = 0;
  let hasWaterGlasses = false;
  let exerciseMinutes = 0;
  let hasExercise = false;
  let calories = 0;
  let hasCalories = false;
  let proteinG = 0;
  let hasProtein = false;
  let mealsCount = 0;
  let hasMeals = false;

  let sleepHours: number | undefined;
  let sleepQuality: number | undefined;
  let steps: number | undefined;
  let sittingMinutes: number | undefined;
  let screenMinutes: number | undefined;
  let stressLevel: number | undefined;
  let mood: string | undefined;
  let heartRateBpm: number | undefined;

  // Sort chronological so latest explicit measurement wins for single-point metrics like sleep/stress/steps
  const sorted = [...entries].sort((a, b) =>
    a.updatedAt.localeCompare(b.updatedAt)
  );

  for (const e of sorted) {
    if (e.hydration?.liters !== undefined) {
      waterLiters += e.hydration.liters;
      hasWaterLiters = true;
    }
    if (e.hydration?.glasses !== undefined) {
      waterGlasses += e.hydration.glasses;
      hasWaterGlasses = true;
    }
    if (e.activity?.exerciseMinutes !== undefined) {
      exerciseMinutes += e.activity.exerciseMinutes;
      hasExercise = true;
    }
    if (e.activity?.steps !== undefined) steps = e.activity.steps;
    if (e.activity?.sittingMinutes !== undefined)
      sittingMinutes = e.activity.sittingMinutes;

    if (e.nutrition?.calories !== undefined) {
      calories += e.nutrition.calories;
      hasCalories = true;
    }
    if (e.nutrition?.proteinG !== undefined) {
      proteinG += e.nutrition.proteinG;
      hasProtein = true;
    }
    if (e.nutrition?.mealsCount !== undefined) {
      mealsCount += e.nutrition.mealsCount;
      hasMeals = true;
    }

    if (e.sleep?.durationHours !== undefined) sleepHours = e.sleep.durationHours;
    if (e.sleep?.quality !== undefined) sleepQuality = e.sleep.quality;

    if (e.screenTime?.totalMinutes !== undefined) {
      screenMinutes = e.screenTime.totalMinutes;
    } else if (
      e.screenTime?.mobileMinutes !== undefined ||
      e.screenTime?.laptopMinutes !== undefined
    ) {
      screenMinutes =
        (e.screenTime?.mobileMinutes ?? 0) + (e.screenTime?.laptopMinutes ?? 0);
    }

    if (e.mental?.stressLevel !== undefined) stressLevel = e.mental.stressLevel;
    if (e.mental?.mood !== undefined) mood = e.mental.mood;
    if (e.heartRateBpm !== undefined) heartRateBpm = e.heartRateBpm;
  }

  const normalizedLiters = hasWaterLiters
    ? Math.round(waterLiters * 100) / 100
    : hasWaterGlasses
      ? Math.round(waterGlasses * 0.25 * 100) / 100
      : undefined;

  return {
    hasAnyData: true,
    sleepHours,
    sleepQuality,
    waterLiters: normalizedLiters,
    waterGlasses: hasWaterGlasses ? waterGlasses : undefined,
    steps,
    exerciseMinutes: hasExercise ? exerciseMinutes : undefined,
    sittingMinutes,
    proteinG: hasProtein ? proteinG : undefined,
    calories: hasCalories ? calories : undefined,
    mealsCount: hasMeals ? mealsCount : undefined,
    screenMinutes,
    stressLevel,
    mood,
    heartRateBpm,
  };
}
