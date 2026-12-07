import {
  AppLanguage,
  BodyInsight,
  BodySystemId,
  ExerciseSuggestion,
  LifestyleEntry,
  UserProfile,
} from '@/types/svastha';
import { formatEntryPeriod, getEntriesForDate, summarizeDailyEntries } from './healthMath';
import { localizeInsight, localizeSuggestion } from './i18n/insightsI18n';

export function generateDeterministicInsights(
  profile: UserProfile | null,
  entries: LifestyleEntry[],
  todayIso: string,
  language: AppLanguage = 'en'
): BodyInsight[] {
  if (entries.length === 0 || !todayIso) return [];

  const insights: BodyInsight[] = [];
  const todayEntries = getEntriesForDate(entries, todayIso);
  const dailyEntries = entries.filter((e) => e.mode !== 'weekly');
  const weeklyEntries = entries.filter((e) => e.mode === 'weekly');

  // Prefer today's merged daily/quick logs if available, otherwise latest daily/quick entry
  const sortedDaily = [...dailyEntries].sort((a, b) => b.date.localeCompare(a.date));
  const referenceDate = todayEntries.length > 0 ? todayIso : sortedDaily[0]?.date;

  if (referenceDate) {
    const dayLogs = getEntriesForDate(entries, referenceDate);
    const summary = summarizeDailyEntries(dayLogs);
    const periodLabel =
      referenceDate === todayIso ? `Today (${referenceDate})` : `Daily record (${referenceDate})`;

    // 1. Short sleep + Elevated stress -> Neural / Nervous System
    if (
      summary.sleepHours !== undefined &&
      summary.sleepHours < 7 &&
      summary.stressLevel !== undefined &&
      summary.stressLevel >= 4
    ) {
      insights.push({
        id: `insight-sleep-stress-${referenceDate}`,
        title: 'Short Sleep Paired with Elevated Stress',
        bodySystem: 'neural',
        granularity: 'daily',
        evidenceType: 'recorded_fact',
        periodLabel,
        severity: 'attention',
        whatReported: `You logged ${summary.sleepHours} hours of sleep alongside a stress rating of ${summary.stressLevel}/5 on ${referenceDate}.`,
        whyItMatters:
          'Sleep under 7 hours reduces overnight autonomic nervous-system recovery, while daytime stress keeps sympathetic arousal elevated.',
        possibleEffect:
          'This combination may contribute to lower cognitive focus, heightened tension, and slower emotional down-regulation the next day.',
        suggestion:
          'Aim for a 20–30 minute earlier wind-down tonight and include 4 minutes of slow breathing (4s inhale, 6s exhale) between work blocks.',
      });
    } else if (summary.sleepHours !== undefined && summary.sleepHours < 6.5) {
      insights.push({
        id: `insight-short-sleep-${referenceDate}`,
        title: 'Compressed Sleep Recovery Window',
        bodySystem: 'neural',
        granularity: 'daily',
        evidenceType: 'recorded_fact',
        periodLabel,
        severity: 'attention',
        whatReported: `You recorded ${summary.sleepHours} hours of sleep on ${referenceDate}.`,
        whyItMatters:
          'Most adults need 7–9 hours of sleep for restorative slow-wave and REM cycles that consolidate memory and reset nervous-system tone.',
        possibleEffect:
          'Shortened rest may contribute to daytime grogginess, reduced alertness, and stronger afternoon caffeine or sugar cravings.',
        suggestion:
          'Protect a consistent bedtime anchor tonight and reduce bright overhead or phone light 30 minutes before sleep.',
      });
    } else if (summary.sleepHours !== undefined && summary.sleepHours >= 7) {
      insights.push({
        id: `insight-good-sleep-${referenceDate}`,
        title: 'Supportive Sleep Duration Recorded',
        bodySystem: 'neural',
        granularity: 'daily',
        evidenceType: 'recorded_fact',
        periodLabel,
        severity: 'positive',
        whatReported: `You logged ${summary.sleepHours} hours of sleep on ${referenceDate}.`,
        whyItMatters:
          'Reaching 7+ hours gives your central nervous system time to clear metabolic byproducts and rebalance autonomic tone.',
        possibleEffect:
          'Consistent restorative sleep supports steadier daytime focus, reaction speed, and stress resilience.',
        suggestion:
          'Keep your wake-up time steady to reinforce your circadian rhythm.',
      });
    }

    // 2. Low physical activity + Prolonged sitting -> Cardiovascular & Skeletal
    if (
      summary.sittingMinutes !== undefined &&
      summary.sittingMinutes >= 360 &&
      ((summary.exerciseMinutes !== undefined && summary.exerciseMinutes < 30) ||
        (summary.steps !== undefined && summary.steps < 5500))
    ) {
      const actParts: string[] = [];
      if (summary.exerciseMinutes !== undefined)
        actParts.push(`${summary.exerciseMinutes} min exercise`);
      if (summary.steps !== undefined)
        actParts.push(`${summary.steps.toLocaleString()} steps`);
      insights.push({
        id: `insight-sedentary-cardio-${referenceDate}`,
        title: 'Prolonged Sitting with Low Movement',
        bodySystem: 'cardiovascular',
        granularity: 'daily',
        evidenceType: 'recorded_fact',
        periodLabel,
        severity: 'attention',
        whatReported: `You recorded ${Math.round((summary.sittingMinutes / 60) * 10) / 10} hours of sitting (${summary.sittingMinutes} min) and ${actParts.join(', ')} on ${referenceDate}.`,
        whyItMatters:
          'Leg muscle contractions act like a gentle pump that assists venous return; long uninterrupted sitting slows lower-body blood flow.',
        possibleEffect:
          'Extended stillness paired with limited movement may contribute to afternoon sluggishness, stiffer hips, and lower circulatory stimulus.',
        suggestion:
          'Set a gentle 45-minute reminder to stand up and walk for 2–3 minutes, or take a 10-minute post-meal stroll.',
      });
    } else if (summary.exerciseMinutes !== undefined && summary.exerciseMinutes >= 30) {
      insights.push({
        id: `insight-active-resp-${referenceDate}`,
        title: 'Consistent Cardiorespiratory Movement',
        bodySystem: 'respiratory',
        granularity: 'daily',
        evidenceType: 'recorded_fact',
        periodLabel,
        severity: 'positive',
        whatReported: `You logged ${summary.exerciseMinutes} minutes of physical activity${summary.steps ? ` and ${summary.steps.toLocaleString()} steps` : ''} on ${referenceDate}.`,
        whyItMatters:
          'Sustained movement deepens breathing volume and encourages efficient oxygen delivery between lungs, blood, and working muscles.',
        possibleEffect:
          'Regular moderate movement supports aerobic stamina, mood regulation, and overall vascular responsiveness.',
        suggestion:
          'Follow your activity with a short cool-down walk and a glass of water to support recovery.',
      });
    }

    // 3. Hydration check -> Urinary & Renal Filtration / Digestive
    if (summary.waterLiters !== undefined && summary.waterLiters < 1.8) {
      insights.push({
        id: `insight-low-hydration-${referenceDate}`,
        title: 'Light Hydration Intake',
        bodySystem: 'urinary',
        granularity: 'daily',
        evidenceType: 'rule_estimate',
        periodLabel,
        severity: 'attention',
        whatReported: `You logged ${summary.waterLiters} L of water${summary.waterGlasses ? ` (${summary.waterGlasses} glasses)` : ''} on ${referenceDate}.`,
        whyItMatters:
          'Water maintains blood plasma volume, supports kidney filtration and electrolyte balance, and enables smooth muscle contraction.',
        possibleEffect:
          'Sub-optimal fluid intake may contribute to mild afternoon fatigue, headaches, or more concentrated renal output.',
        suggestion:
          'Keep a 500 mL bottle within reach at your desk and drink one full glass after each meal.',
      });
    }

    // 4. Protein & Nutrition pattern -> Muscular System
    if (summary.proteinG !== undefined && profile?.weightKg) {
      const baselineTarget = Math.round(profile.weightKg * 0.85);
      if (summary.proteinG < baselineTarget * 0.78) {
        insights.push({
          id: `insight-protein-muscular-${referenceDate}`,
          title: 'Moderate-to-Low Daily Protein Estimate',
          bodySystem: 'muscular',
          granularity: 'daily',
          evidenceType: 'rule_estimate',
          periodLabel,
          severity: 'balance',
          whatReported: `You logged ${summary.proteinG} g of protein on ${referenceDate} (compared against a general ~${baselineTarget} g/day baseline for ${profile.weightKg} kg body weight).`,
          whyItMatters:
            'Dietary protein supplies amino acids needed to repair everyday wear in skeletal muscle tissue and support satiety.',
          possibleEffect:
            'Persistently lower protein intake may make muscle recovery feel slower after walking or resistance activity.',
          suggestion:
            'Consider adding a protein-rich component—such as lentils, Greek yogurt, tofu, eggs, or fish—to your next meal.',
        });
      }
    }

    // 5. Screen time & posture -> Skeletal / Neural
    if (summary.screenMinutes !== undefined && summary.screenMinutes >= 360) {
      insights.push({
        id: `insight-screen-skeletal-${referenceDate}`,
        title: 'High Daily Screen Exposure',
        bodySystem: 'skeletal',
        granularity: 'daily',
        evidenceType: 'recorded_fact',
        periodLabel,
        severity: 'attention',
        whatReported: `You manually entered ${Math.round((summary.screenMinutes / 60) * 10) / 10} hours (${summary.screenMinutes} min) of total screen time on ${referenceDate}.`,
        whyItMatters:
          'Long periods focused on laptops and phones often pull the head forward, increasing load on the cervical spine and upper back.',
        possibleEffect:
          'Extended forward-head posture and near-focus screen viewing may contribute to neck/shoulder stiffness and visual fatigue.',
        suggestion:
          'Raise your screen closer to eye level, follow the 20-20-20 visual break rule, and do 30 seconds of gentle shoulder rolls.',
      });
    }
  }

  // 6. Weekly-only granularity insights (strictly never pretending weekly summary is daily!)
  if (weeklyEntries.length > 0) {
    const latestWeekly = [...weeklyEntries].sort((a, b) =>
      (b.periodEnd ?? b.date).localeCompare(a.periodEnd ?? a.date)
    )[0];
    const periodLabel = formatEntryPeriod(latestWeekly);
    const parts: string[] = [];
    if (latestWeekly.sleep?.durationHours !== undefined)
      parts.push(`~${latestWeekly.sleep.durationHours}h typical sleep`);
    if (latestWeekly.activity?.exerciseMinutes !== undefined)
      parts.push(`${latestWeekly.activity.exerciseMinutes} min weekly exercise`);
    if (latestWeekly.hydration?.liters !== undefined)
      parts.push(`~${latestWeekly.hydration.liters}L/day hydration`);

    if (parts.length > 0) {
      const lowWeeklyMove =
        latestWeekly.activity?.exerciseMinutes !== undefined &&
        latestWeekly.activity.exerciseMinutes < 150;
      insights.push({
        id: `insight-weekly-${latestWeekly.id}`,
        title: lowWeeklyMove
          ? 'Weekly Movement Below 150-Minute Benchmark'
          : 'Weekly Activity Summary Logged',
        bodySystem: lowWeeklyMove ? 'muscular' : 'cardiovascular',
        granularity: 'weekly',
        evidenceType: 'recorded_fact',
        periodLabel,
        severity: lowWeeklyMove ? 'balance' : 'positive',
        whatReported: `In your ${periodLabel}, you reported: ${parts.join(', ')}.`,
        whyItMatters:
          'General public-health guidelines reference around 150 minutes of moderate weekly activity to keep cardiovascular and muscular systems adaptable.',
        possibleEffect: lowWeeklyMove
          ? 'Lower weekly movement volume may leave muscles and joints feeling stiffer when resuming activity.'
          : 'Consistent weekly movement supports steady energy, heart efficiency, and muscular endurance without requiring daily micro-tracking.',
        suggestion: lowWeeklyMove
          ? 'Try adding two 15-minute brisk walks next week—short sessions accumulate meaningful benefits.'
          : 'Maintain your weekly cadence and keep logging weekly summaries whenever busy schedules prevent daily tracking.',
      });
    }
  }

  // 7. Cross-day hydration inconsistency pattern if multiple daily logs exist
  const recentHydrationDays = sortedDaily
    .slice(0, 7)
    .map((e) => ({
      date: e.date,
      liters:
        e.hydration?.liters ??
        (e.hydration?.glasses ? e.hydration.glasses * 0.25 : undefined),
    }))
    .filter((d): d is { date: string; liters: number } => d.liters !== undefined);

  if (recentHydrationDays.length >= 3) {
    const values = recentHydrationDays.map((d) => d.liters);
    const min = Math.min(...values);
    const max = Math.max(...values);
    if (max - min >= 0.9) {
      insights.push({
        id: 'insight-hydration-variability',
        title: 'Day-to-Day Hydration Variability',
        bodySystem: 'cardiovascular',
        granularity: 'pattern',
        evidenceType: 'rule_estimate',
        periodLabel: `Across ${recentHydrationDays.length} recorded days`,
        severity: 'balance',
        whatReported: `Your recorded water intake ranged from ${min.toFixed(1)} L to ${max.toFixed(1)} L across your last ${recentHydrationDays.length} hydration entries.`,
        whyItMatters:
          'Steady fluid availability helps circulation, kidney filtration, and temperature regulation perform smoothly from day to day.',
        possibleEffect:
          'Large swings between low-fluid and higher-fluid days may explain noticeable differences in afternoon energy or headaches.',
        suggestion:
          'Anchor two automatic hydration cues—such as one glass on waking and one mid-afternoon—to smooth out busy days.',
      });
    }
  }

  return insights.map((item) => localizeInsight(item, language));
}

export function getInsightsForSystem(
  insights: BodyInsight[],
  systemId: BodySystemId
): BodyInsight[] {
  return insights.filter((i) => i.bodySystem === systemId);
}

export function generateExerciseSuggestions(
  profile: UserProfile | null,
  entries: LifestyleEntry[],
  todayIso: string,
  language: AppLanguage = 'en'
): ExerciseSuggestion[] {
  const limitations = (profile?.limitations ?? '').toLowerCase();
  const hasBackOrJointNote =
    limitations.includes('back') ||
    limitations.includes('knee') ||
    limitations.includes('joint') ||
    limitations.includes('pain') ||
    limitations.includes('stiff');

  const todaySummary = todayIso
    ? summarizeDailyEntries(getEntriesForDate(entries, todayIso))
    : summarizeDailyEntries([]);

  const suggestions: ExerciseSuggestion[] = [];

  if (
    (todaySummary.sittingMinutes !== undefined && todaySummary.sittingMinutes >= 300) ||
    (todaySummary.screenMinutes !== undefined && todaySummary.screenMinutes >= 300) ||
    profile?.wellnessGoal === 'reduce_sedentary'
  ) {
    suggestions.push({
      id: 'ex-micro-walk',
      name: '5-Minute Circulation Reset Walk',
      purpose: 'Counteracts prolonged desk sitting and encourages lower-body venous return.',
      duration: '5–8 minutes',
      difficulty: 'Gentle',
      bodySystem: 'cardiovascular',
      reasonTag: 'Matched to sitting & screen-time logs',
      steps: [
        'Stand up slowly and roll your shoulders back 5 times.',
        'Walk around your room, hallway, or outdoors at an easy, relaxed pace.',
        'Keep your gaze lifted toward the horizon to give your eyes a distance break.',
      ],
      cautionNote: hasBackOrJointNote
        ? 'Adapted for comfort: keep stride short and on flat ground; stop if discomfort increases.'
        : undefined,
    });
  }

  suggestions.push({
    id: 'ex-thoracic-mobility',
    name: 'Seated or Standing Thoracic & Neck Unwind',
    purpose: 'Releases upper-back and neck tension built up during laptop or phone use.',
    duration: '4 minutes',
    difficulty: 'Gentle',
    bodySystem: 'skeletal',
    reasonTag: 'Supports spine posture & ribcage expansion',
    steps: [
      'Sit tall or stand with feet hip-width apart and relax your jaw.',
      'Clasp hands gently behind your lower back (or hold towel/waist) and broaden your collarbones for 3 slow breaths.',
      'Gently tilt one ear toward the shoulder for 15 seconds per side without forcing.',
      'Perform 6 slow thoracic twists side to side while breathing smoothly.',
    ],
    cautionNote:
      'Move only within a pain-free range. If you experience numbness, tingling, or sharp pain, pause and consult a healthcare professional.',
  });

  suggestions.push({
    id: 'ex-paced-breathing',
    name: '4–6 Cadence Diaphragmatic Breathing',
    purpose: 'Encourages parasympathetic nervous-system down-regulation during stressful periods.',
    duration: '3–5 minutes',
    difficulty: 'Gentle',
    bodySystem: 'neural',
    reasonTag:
      todaySummary.stressLevel && todaySummary.stressLevel >= 4
        ? 'Recommended for elevated stress log'
        : 'Supports neural recovery & respiratory rhythm',
    steps: [
      'Place one hand lightly on your upper chest and one on your abdomen.',
      'Inhale gently through your nose for 4 seconds, letting the lower ribcage expand.',
      'Exhale softly through nose or pursed lips for 6 seconds without straining.',
      'Repeat for 8–10 unhurried cycles.',
    ],
  });

  suggestions.push({
    id: 'ex-brisk-walk',
    name: 'Conversational-Pace Brisk Walk',
    purpose: 'Builds steady aerobic endurance and stimulates leg musculature safely.',
    duration: '20–25 minutes',
    difficulty: 'Beginner',
    bodySystem: 'respiratory',
    reasonTag: 'Foundational aerobic habit',
    steps: [
      'Begin with 3 minutes of easy strolling to warm up joints.',
      'Increase pace to brisk walking where you breathe deeper but can still speak full sentences.',
      'Maintain relaxed arm swing and upright posture for 15–18 minutes.',
      'Finish with 3 minutes of easy walking and hydrate afterward.',
    ],
    cautionNote: hasBackOrJointNote
      ? `Note regarding "${profile?.limitations}": choose supportive footwear and flat surfaces, or split into two 10-minute walks.`
      : undefined,
  });

  suggestions.push({
    id: 'ex-mobility-strength',
    name: 'Gentle Lower-Body & Core Stability Flow',
    purpose: 'Activates major postural muscle groups without high-impact joint stress.',
    duration: '10–12 minutes',
    difficulty: hasBackOrJointNote ? 'Gentle' : 'Beginner',
    bodySystem: 'muscular',
    reasonTag: 'Supports muscular tone & joint stability',
    steps: [
      'Perform 8–10 slow sit-to-stands from a sturdy chair, focusing on steady control.',
      'Hold a countertop or wall for 12 gentle calf raises.',
      'Do 20 seconds of standing or wall plank hold with smooth breathing.',
      'Rest 45 seconds and repeat once or twice at your comfort level.',
    ],
    cautionNote:
      'This is general wellness movement—not medical rehabilitation. Seek qualified clinical guidance for persistent pain, dizziness, or injury.',
  });

  return suggestions.map((s) => localizeSuggestion(s, language));
}
