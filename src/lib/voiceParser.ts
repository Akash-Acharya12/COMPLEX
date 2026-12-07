export type VoiceCategory =
  | 'hydration'
  | 'sleep'
  | 'activity'
  | 'nutrition'
  | 'screenTime'
  | 'mental';

export interface ParsedVoiceCommand {
  rawText: string;
  recognized: boolean;
  category?: VoiceCategory;
  extracted: {
    liters?: number;
    glasses?: number;
    sleepHours?: number;
    exerciseMinutes?: number;
    workoutType?: string;
    steps?: number;
    calories?: number;
    proteinG?: number;
    foodConsumed?: string;
    screenMinutes?: number;
    stressLevel?: 1 | 2 | 3 | 4 | 5;
    relaxationMinutes?: number;
  };
  missingFieldPrompt?: string;
  missingFieldKey?:
    | 'hydration_amount'
    | 'sleep_hours'
    | 'activity_duration'
    | 'screen_minutes'
    | 'stress_level'
    | 'nutrition_food';
  confirmationSummary?: string;
}

const NUMBER_WORDS: Record<string, number> = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  fifteen: 15,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fortyfive: 45,
  fifty: 50,
  sixty: 60,
  half: 0.5,
};

function normalizeWordsToDigits(input: string): string {
  let out = input.toLowerCase();
  out = out.replace(/\bforty[- ]five\b/g, '45');
  out = out.replace(/\bthirty[- ]five\b/g, '35');
  out = out.replace(/\btwenty[- ]five\b/g, '25');
  for (const [word, val] of Object.entries(NUMBER_WORDS)) {
    const regex = new RegExp(`\\b${word}\\b`, 'g');
    out = out.replace(regex, String(val));
  }
  return out;
}

export function parseVoiceCommand(rawText: string): ParsedVoiceCommand {
  const cleaned = normalizeWordsToDigits(rawText).trim();
  if (!cleaned) {
    return {
      rawText,
      recognized: false,
      extracted: {},
    };
  }

  // Hydration
  if (
    /\b(water|hydrat|drink|drank|glasses|glass|liters|litres|liter|litre|ml)\b/.test(
      cleaned
    )
  ) {
    const literMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*(l|liter|liters|litre|litres)\b/);
    const mlMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*ml\b/);
    const glassMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*(glass|glasses|cup|cups)\b/);
    const bareNumber = cleaned.match(/(\d+(?:\.\d+)?)/);

    let liters: number | undefined;
    let glasses: number | undefined;

    if (literMatch) {
      liters = parseFloat(literMatch[1]);
    } else if (mlMatch) {
      liters = Math.round((parseFloat(mlMatch[1]) / 1000) * 100) / 100;
    } else if (glassMatch) {
      glasses = Math.round(parseFloat(glassMatch[1]));
      liters = Math.round(glasses * 0.25 * 100) / 100;
    } else if (bareNumber && !cleaned.includes('log my water')) {
      const n = parseFloat(bareNumber[1]);
      if (n <= 15) {
        glasses = Math.round(n);
        liters = Math.round(glasses * 0.25 * 100) / 100;
      }
    }

    if (liters === undefined && glasses === undefined) {
      return {
        rawText,
        recognized: true,
        category: 'hydration',
        extracted: {},
        missingFieldKey: 'hydration_amount',
        missingFieldPrompt:
          'I can log your water intake. How many glasses (250 mL each) or litres did you drink?',
      };
    }

    return {
      rawText,
      recognized: true,
      category: 'hydration',
      extracted: { liters, glasses },
      confirmationSummary: `Log hydration: ${liters ?? 0} L${glasses ? ` (${glasses} glasses)` : ''}`,
    };
  }

  // Sleep
  if (/\b(sleep|slept|nap|rested|bedtime)\b/.test(cleaned)) {
    const hourMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*(h|hr|hrs|hour|hours)\b/);
    const bareNum = cleaned.match(/(\d+(?:\.\d+)?)/);
    const sleepHours = hourMatch
      ? parseFloat(hourMatch[1])
      : bareNum
        ? parseFloat(bareNum[1])
        : undefined;

    if (sleepHours === undefined || sleepHours <= 0 || sleepHours > 24) {
      return {
        rawText,
        recognized: true,
        category: 'sleep',
        extracted: {},
        missingFieldKey: 'sleep_hours',
        missingFieldPrompt:
          'Got it—logging sleep. Roughly how many hours did you sleep?',
      };
    }

    return {
      rawText,
      recognized: true,
      category: 'sleep',
      extracted: { sleepHours },
      confirmationSummary: `Log sleep duration: ${sleepHours} hours`,
    };
  }

  // Physical Activity / Exercise / Steps
  if (
    /\b(walk|walking|run|running|jog|yoga|cycle|cycling|exercise|workout|gym|stretch|steps|swim)\b/.test(
      cleaned
    )
  ) {
    const stepsMatch = cleaned.match(/(\d+)\s*steps\b/);
    const minMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*(m|min|mins|minute|minutes)\b/);
    const hrMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*(h|hr|hrs|hour|hours)\b/);

    let workoutType = 'Physical Activity';
    if (cleaned.includes('walk')) workoutType = 'Walking';
    else if (cleaned.includes('run') || cleaned.includes('jog')) workoutType = 'Running';
    else if (cleaned.includes('yoga')) workoutType = 'Yoga';
    else if (cleaned.includes('cycl')) workoutType = 'Cycling';
    else if (cleaned.includes('stretch')) workoutType = 'Stretching';
    else if (cleaned.includes('swim')) workoutType = 'Swimming';

    const steps = stepsMatch ? parseInt(stepsMatch[1], 10) : undefined;
    const exerciseMinutes = minMatch
      ? Math.round(parseFloat(minMatch[1]))
      : hrMatch
        ? Math.round(parseFloat(hrMatch[1]) * 60)
        : undefined;

    if (steps === undefined && exerciseMinutes === undefined) {
      return {
        rawText,
        recognized: true,
        category: 'activity',
        extracted: { workoutType },
        missingFieldKey: 'activity_duration',
        missingFieldPrompt: `Ready to log ${workoutType}. How many minutes did you spend (or how many steps)?`,
      };
    }

    const parts: string[] = [];
    if (exerciseMinutes !== undefined) parts.push(`${exerciseMinutes} min of ${workoutType}`);
    if (steps !== undefined) parts.push(`${steps.toLocaleString()} steps`);

    return {
      rawText,
      recognized: true,
      category: 'activity',
      extracted: { exerciseMinutes, workoutType, steps },
      confirmationSummary: `Log activity: ${parts.join(' · ')}`,
    };
  }

  // Screen time
  if (/\b(screen|phone|mobile|laptop|computer)\b/.test(cleaned)) {
    const hrMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*(h|hr|hrs|hour|hours)\b/);
    const minMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*(m|min|mins|minute|minutes)\b/);
    const screenMinutes = hrMatch
      ? Math.round(parseFloat(hrMatch[1]) * 60)
      : minMatch
        ? Math.round(parseFloat(minMatch[1]))
        : undefined;

    if (screenMinutes === undefined) {
      return {
        rawText,
        recognized: true,
        category: 'screenTime',
        extracted: {},
        missingFieldKey: 'screen_minutes',
        missingFieldPrompt:
          'Sure—logging screen time. How many hours or minutes of screen time would you like to record?',
      };
    }

    return {
      rawText,
      recognized: true,
      category: 'screenTime',
      extracted: { screenMinutes },
      confirmationSummary: `Log screen time: ${screenMinutes} minutes`,
    };
  }

  // Mental well-being
  if (/\b(stress|stressed|meditat|breath|calm|anxious|mood|relax)\b/.test(cleaned)) {
    const stressMatch = cleaned.match(/stress(?:ed)?\s*(?:level)?\s*(?:is|at|of)?\s*([1-5])\b/);
    const minMatch = cleaned.match(/(\d+)\s*(m|min|mins|minute|minutes)\b/);

    if (stressMatch) {
      const lvl = parseInt(stressMatch[1], 10) as 1 | 2 | 3 | 4 | 5;
      return {
        rawText,
        recognized: true,
        category: 'mental',
        extracted: { stressLevel: lvl },
        confirmationSummary: `Log mental well-being: stress level ${lvl}/5`,
      };
    }

    if (minMatch && /\b(meditat|breath|relax)\b/.test(cleaned)) {
      const mins = parseInt(minMatch[1], 10);
      return {
        rawText,
        recognized: true,
        category: 'mental',
        extracted: { relaxationMinutes: mins },
        confirmationSummary: `Log relaxation / mindfulness: ${mins} minutes`,
      };
    }

    return {
      rawText,
      recognized: true,
      category: 'mental',
      extracted: {},
      missingFieldKey: 'stress_level',
      missingFieldPrompt:
        'Got it—logging mental well-being. Rate your stress from 1 (very calm) to 5 (high stress).',
    };
  }

  // Nutrition
  if (/\b(meal|eat|ate|breakfast|lunch|dinner|snack|protein|calorie|calories|food)\b/.test(cleaned)) {
    const calMatch = cleaned.match(/(\d+)\s*(cal|kcal|calories)\b/);
    const protMatch = cleaned.match(/(\d+)\s*g?\s*protein\b/);
    const calories = calMatch ? parseInt(calMatch[1], 10) : undefined;
    const proteinG = protMatch ? parseInt(protMatch[1], 10) : undefined;

    if (!calories && !proteinG && rawText.trim().split(/\s+/).length <= 4) {
      return {
        rawText,
        recognized: true,
        category: 'nutrition',
        extracted: {},
        missingFieldKey: 'nutrition_food',
        missingFieldPrompt:
          'Ready to log nutrition. What did you eat (and optional protein grams or calories)?',
      };
    }

    return {
      rawText,
      recognized: true,
      category: 'nutrition',
      extracted: {
        foodConsumed: rawText.replace(/^svastha,?\s*/i, '').trim(),
        calories,
        proteinG,
      },
      confirmationSummary: `Log nutrition: "${rawText.replace(/^svastha,?\s*/i, '').trim()}"${calories ? ` · ${calories} kcal` : ''}${proteinG ? ` · ${proteinG}g protein` : ''}`,
    };
  }

  return {
    rawText,
    recognized: false,
    extracted: {},
  };
}
