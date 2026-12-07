import { AppLanguage, LifestyleEntry } from '@/types/svastha';

export interface ValidationResult {
  errors: string[];
  unusualWarnings: string[];
  duplicateWarnings: string[];
}

const MESSAGES: Record<
  AppLanguage,
  {
    invalidRangeSleep: string;
    invalidRangeWater: string;
    invalidRangeActivity: string;
    invalidRangePeriod: string;
    futureDate: string;
    unusualWater: string;
    unusualSleepHigh: string;
    unusualSleepLow: string;
    unusualExercise: string;
    unusualCalories: string;
    duplicateSameDay: string;
  }
> = {
  en: {
    invalidRangeSleep: 'Sleep duration must be between 0.5 and 24 hours.',
    invalidRangeWater: 'Daily water intake must be between 0 and 15 litres (0–60 glasses).',
    invalidRangeActivity: 'Exercise minutes must be between 0 and 720 minutes per day.',
    invalidRangePeriod: 'Weekly summary end date cannot be earlier than start date.',
    futureDate: 'Date cannot be more than 1 day in the future.',
    unusualWater: 'You entered {liters} L ({glasses} glasses) of water, which is unusually high. Please confirm if this is accurate.',
    unusualSleepHigh: 'You entered {hours} hours of sleep, which is unusually long. Please confirm.',
    unusualSleepLow: 'You entered {hours} hours of sleep. Please confirm if this is correct.',
    unusualExercise: 'You entered {min} minutes of exercise for one day. Please confirm.',
    unusualCalories: 'You entered {cal} kcal, which is unusually high. Please confirm.',
    duplicateSameDay: 'You already have a record for {date} ({cats}). Saving will add this entry alongside it.',
  },
  kn: {
    invalidRangeSleep: 'ನಿದ್ದೆಯ ಅವಧಿ 0.5 ಮತ್ತು 24 ಗಂಟೆಗಳ ನಡುವೆ ಇರಬೇಕು.',
    invalidRangeWater: 'ದೈನಂದಿನ ನೀರಿನ ಸೇವನೆ 0 ಮತ್ತು 15 ಲೀಟರ್ (0–60 ಲೋಟ) ನಡುವೆ ಇರಬೇಕು.',
    invalidRangeActivity: 'ದೈನಂದಿನ ವ್ಯಾಯಾಮ 0 ಮತ್ತು 720 ನಿಮಿಷಗಳ ನಡುವೆ ಇರಬೇಕು.',
    invalidRangePeriod: 'ವಾರದ ಅಂತ್ಯದ ದಿನಾಂಕ ಪ್ರಾರಂಭದ ದಿನಾಂಕಕ್ಕಿಂತ ಮೊದಲಿನದಾಗಿರಬಾರದು.',
    futureDate: 'ದಿನಾಂಕವು ಭವಿಷ್ಯದಲ್ಲಿ 1 ದಿನಕ್ಕಿಂತ ಮುಂದಿರಬಾರದು.',
    unusualWater: 'ನೀವು {liters} ಲೀಟರ್ ({glasses} ಲೋಟ) ನೀರು ನಮೂದಿಸಿದ್ದೀರಿ, ಇದು ಅಸಾಮಾನ್ಯವಾಗಿ ಹೆಚ್ಚಾಗಿದೆ. ದಯವಿಟ್ಟು ದೃಢೀಕರಿಸಿ.',
    unusualSleepHigh: 'ನೀವು {hours} ಗಂಟೆ ನಿದ್ದೆ ನಮೂದಿಸಿದ್ದೀರಿ. ಇದು ಸರಿಯೇ ಎಂದು ದೃಢೀಕರಿಸಿ.',
    unusualSleepLow: 'ನೀವು {hours} ಗಂಟೆ ನಿದ್ದೆ ನಮೂದಿಸಿದ್ದೀರಿ. ದಯವಿಟ್ಟು ದೃಢೀಕರಿಸಿ.',
    unusualExercise: 'ಒಂದು ದಿನಕ್ಕೆ {min} ನಿಮಿಷಗಳ ವ್ಯಾಯಾಮ ನಮೂದಿಸಿದ್ದೀರಿ. ದಯವಿಟ್ಟು ದೃಢೀಕರಿಸಿ.',
    unusualCalories: 'ನೀವು {cal} kcal ನಮೂದಿಸಿದ್ದೀರಿ. ದಯವಿಟ್ಟು ದೃಢೀಕರಿಸಿ.',
    duplicateSameDay: '{date} ದಿನಾಂಕಕ್ಕೆ ಈಗಾಗಲೇ ದಾಖಲೆ ಇದೆ ({cats}). ಉಳಿಸಿದರೆ ಹೊಸ ದಾಖಲೆಯೂ ಸೇರುತ್ತದೆ.',
  },
  hi: {
    invalidRangeSleep: 'नींद की अवधि 0.5 से 24 घंटे के बीच होनी चाहिए।',
    invalidRangeWater: 'दैनिक पानी का सेवन 0 से 15 लीटर (0–60 गिलास) के बीच होना चाहिए।',
    invalidRangeActivity: 'दैनिक व्यायाम 0 से 720 मिनट के बीच होना चाहिए।',
    invalidRangePeriod: 'साप्ताहिक समाप्ति तिथि प्रारंभ तिथि से पहले नहीं हो सकती।',
    futureDate: 'तिथि भविष्य में 1 दिन से अधिक आगे नहीं हो सकती।',
    unusualWater: 'आपने {liters} लीटर ({glasses} गिलास) पानी दर्ज किया है, जो असामान्य रूप से अधिक है। कृपया पुष्टि करें।',
    unusualSleepHigh: 'आपने {hours} घंटे की नींद दर्ज की है। कृपया पुष्टि करें कि यह सही है।',
    unusualSleepLow: 'आपने {hours} घंटे की नींद दर्ज की है। कृपया पुष्टि करें।',
    unusualExercise: 'आपने एक दिन में {min} मिनट का व्यायाम दर्ज किया है। कृपया पुष्टि करें।',
    unusualCalories: 'आपने {cal} kcal दर्ज किया है। कृपया पुष्टि करें।',
    duplicateSameDay: '{date} के लिए पहले से रिकॉर्ड मौजूद है ({cats})। सहेजने पर यह भी जुड़ जाएगा।',
  },
};

function fmt(tpl: string, vars: Record<string, string | number>): string {
  let out = tpl;
  for (const [k, v] of Object.entries(vars)) {
    out = out.replaceAll(`{${k}}`, String(v));
  }
  return out;
}

export function validateLifestyleEntry(
  candidate: Omit<LifestyleEntry, 'id' | 'createdAt' | 'updatedAt'>,
  existingEntries: LifestyleEntry[],
  lang: AppLanguage = 'en',
  todayIso?: string
): ValidationResult {
  const m = MESSAGES[lang] ?? MESSAGES.en;
  const errors: string[] = [];
  const unusualWarnings: string[] = [];
  const duplicateWarnings: string[] = [];

  if (candidate.mode === 'weekly' && candidate.periodStart && candidate.periodEnd) {
    if (candidate.periodEnd < candidate.periodStart) {
      errors.push(m.invalidRangePeriod);
    }
  }

  if (todayIso && candidate.date) {
    const tDt = new Date(todayIso);
    const cDt = new Date(candidate.date);
    const diffDays = (cDt.getTime() - tDt.getTime()) / (1000 * 60 * 60 * 24);
    if (diffDays > 1.5) {
      errors.push(m.futureDate);
    }
  }

  const sleepH = candidate.sleep?.durationHours;
  if (sleepH !== undefined) {
    if (sleepH < 0.5 || sleepH > 24) {
      errors.push(m.invalidRangeSleep);
    } else if (sleepH > 13) {
      unusualWarnings.push(fmt(m.unusualSleepHigh, { hours: sleepH }));
    } else if (sleepH < 2) {
      unusualWarnings.push(fmt(m.unusualSleepLow, { hours: sleepH }));
    }
  }

  const waterL = candidate.hydration?.liters;
  const waterG = candidate.hydration?.glasses;
  const effectiveLiters =
    waterL !== undefined
      ? waterL
      : waterG !== undefined
        ? Math.round(waterG * 0.25 * 100) / 100
        : undefined;
  if (effectiveLiters !== undefined) {
    if (effectiveLiters < 0 || effectiveLiters > 15 || (waterG !== undefined && waterG > 60)) {
      errors.push(m.invalidRangeWater);
    } else if (effectiveLiters > 5.5) {
      unusualWarnings.push(
        fmt(m.unusualWater, {
          liters: effectiveLiters,
          glasses: waterG ?? Math.round(effectiveLiters / 0.25),
        })
      );
    }
  }

  const exMin = candidate.activity?.exerciseMinutes;
  if (exMin !== undefined && candidate.mode !== 'weekly') {
    if (exMin < 0 || exMin > 720) {
      errors.push(m.invalidRangeActivity);
    } else if (exMin > 240) {
      unusualWarnings.push(fmt(m.unusualExercise, { min: exMin }));
    }
  }

  const cal = candidate.nutrition?.calories;
  if (cal !== undefined && cal > 5000) {
    unusualWarnings.push(fmt(m.unusualCalories, { cal }));
  }

  // Duplicate check for same date & overlapping categories
  if (candidate.mode !== 'weekly') {
    const sameDay = existingEntries.filter(
      (e) => e.mode !== 'weekly' && e.date === candidate.date
    );
    const overlaps: string[] = [];
    for (const prev of sameDay) {
      if (candidate.sleep && prev.sleep) overlaps.push('Sleep');
      if (candidate.hydration && prev.hydration) overlaps.push('Hydration');
      if (candidate.activity && prev.activity) overlaps.push('Activity');
      if (candidate.nutrition && prev.nutrition) overlaps.push('Nutrition');
    }
    if (overlaps.length > 0) {
      const unique = Array.from(new Set(overlaps)).join(', ');
      duplicateWarnings.push(
        fmt(m.duplicateSameDay, { date: candidate.date, cats: unique })
      );
    }
  }

  return { errors, unusualWarnings, duplicateWarnings };
}

/**
 * Cleans clearly corrupted/anomalous test values (e.g. 62.5L / 250 glasses hydration bug)
 * without touching valid user records.
 */
export function sanitizeStoredEntries(entries: LifestyleEntry[]): {
  cleaned: LifestyleEntry[];
  removedAnomalyCount: number;
} {
  let removedAnomalyCount = 0;
  const cleaned = entries.filter((e) => {
    const liters = e.hydration?.liters;
    const glasses = e.hydration?.glasses;
    const isAnomalousHydration =
      (liters !== undefined && liters > 15) ||
      (glasses !== undefined && glasses > 60);
    if (isAnomalousHydration) {
      removedAnomalyCount++;
      return false;
    }
    return true;
  });
  return { cleaned, removedAnomalyCount };
}
