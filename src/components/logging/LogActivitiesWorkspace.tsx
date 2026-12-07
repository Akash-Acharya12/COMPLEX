'use client';

import React, { useState } from 'react';
import {
  Utensils,
  Droplets,
  Activity,
  Moon,
  Monitor,
  Brain,
  Calendar,
  Trash2,
  Edit3,
  Plus,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { useSvastha } from '@/context/SvasthaContext';
import {
  formatEntryPeriod,
  formatMinutesAsHours,
} from '@/lib/healthMath';
import {
  AppUsageItem,
  LifestyleEntry,
  LogMode,
  NutritionScanResult,
} from '@/types/svastha';
import { VoiceAssistant } from './VoiceAssistant';
import { NutritionScanner } from './NutritionScanner';

function sevenDaysAgoFrom(iso: string): string {
  const [y, m, day] = iso.split('-').map(Number);
  if (!y || !m || !day) return iso;
  const d = new Date(y, m - 1, day);
  d.setDate(d.getDate() - 6);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

export function LogActivitiesWorkspace() {
  const { todayIso, state, addEntry, updateEntry, deleteEntry } = useSvastha();

  const [mode, setMode] = useState<LogMode>('daily');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [customDate, setCustomDate] = useState('');
  const [customPeriodStart, setCustomPeriodStart] = useState('');
  const [customPeriodEnd, setCustomPeriodEnd] = useState('');

  const date = customDate || todayIso;
  const periodStart = customPeriodStart || (todayIso ? sevenDaysAgoFrom(todayIso) : '');
  const periodEnd = customPeriodEnd || todayIso;

  // 1. Nutrition
  const [foodConsumed, setFoodConsumed] = useState('');
  const [mealsCount, setMealsCount] = useState('');
  const [proteinG, setProteinG] = useState('');
  const [carbsG, setCarbsG] = useState('');
  const [fatsG, setFatsG] = useState('');
  const [calories, setCalories] = useState('');
  const [scannedLabel, setScannedLabel] = useState<NutritionScanResult | undefined>();

  // 2. Hydration
  const [waterLiters, setWaterLiters] = useState('');
  const [waterGlasses, setWaterGlasses] = useState('');

  // 3. Physical Activity
  const [steps, setSteps] = useState('');
  const [exerciseMinutes, setExerciseMinutes] = useState('');
  const [workoutType, setWorkoutType] = useState('');
  const [intensity, setIntensity] = useState<'light' | 'moderate' | 'vigorous' | ''>('');
  const [sittingMinutes, setSittingMinutes] = useState('');

  // 4. Sleep & Recovery
  const [sleepDuration, setSleepDuration] = useState('');
  const [sleepQuality, setSleepQuality] = useState<number | null>(null);
  const [bedtime, setBedtime] = useState('');
  const [wakeTime, setWakeTime] = useState('');

  // 5. Screen Time & Sedentary
  const [mobileMinutes, setMobileMinutes] = useState('');
  const [laptopMinutes, setLaptopMinutes] = useState('');
  const [totalScreenMinutes, setTotalScreenMinutes] = useState('');
  const [continuousSitting, setContinuousSitting] = useState('');
  const [topApps, setTopApps] = useState<AppUsageItem[]>([]);
  const [appNameInput, setAppNameInput] = useState('');
  const [appMinInput, setAppMinInput] = useState('');

  // 6. Mental Well-being + Optional Heart Rate
  const [stressLevel, setStressLevel] = useState<number | null>(null);
  const [mood, setMood] = useState<
    'calm' | 'energized' | 'neutral' | 'tired' | 'overwhelmed' | ''
  >('');
  const [focusLevel, setFocusLevel] = useState<number | null>(null);
  const [relaxationActivity, setRelaxationActivity] = useState('');
  const [relaxationMinutes, setRelaxationMinutes] = useState('');
  const [heartRateBpm, setHeartRateBpm] = useState('');
  const [notes, setNotes] = useState('');
  const [feedback, setFeedback] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setFoodConsumed('');
    setMealsCount('');
    setProteinG('');
    setCarbsG('');
    setFatsG('');
    setCalories('');
    setScannedLabel(undefined);
    setWaterLiters('');
    setWaterGlasses('');
    setSteps('');
    setExerciseMinutes('');
    setWorkoutType('');
    setIntensity('');
    setSittingMinutes('');
    setSleepDuration('');
    setSleepQuality(null);
    setBedtime('');
    setWakeTime('');
    setMobileMinutes('');
    setLaptopMinutes('');
    setTotalScreenMinutes('');
    setContinuousSitting('');
    setTopApps([]);
    setStressLevel(null);
    setMood('');
    setFocusLevel(null);
    setRelaxationActivity('');
    setRelaxationMinutes('');
    setHeartRateBpm('');
    setNotes('');
  };

  const loadEntryIntoForm = (entry: LifestyleEntry) => {
    setEditingId(entry.id);
    setMode(entry.mode);
    setCustomDate(entry.date);
    if (entry.periodStart) setCustomPeriodStart(entry.periodStart);
    if (entry.periodEnd) setCustomPeriodEnd(entry.periodEnd);

    setFoodConsumed(entry.nutrition?.foodConsumed ?? '');
    setMealsCount(entry.nutrition?.mealsCount?.toString() ?? '');
    setProteinG(entry.nutrition?.proteinG?.toString() ?? '');
    setCarbsG(entry.nutrition?.carbsG?.toString() ?? '');
    setFatsG(entry.nutrition?.fatsG?.toString() ?? '');
    setCalories(entry.nutrition?.calories?.toString() ?? '');
    setScannedLabel(entry.nutrition?.scannedLabel);

    setWaterLiters(entry.hydration?.liters?.toString() ?? '');
    setWaterGlasses(entry.hydration?.glasses?.toString() ?? '');

    setSteps(entry.activity?.steps?.toString() ?? '');
    setExerciseMinutes(entry.activity?.exerciseMinutes?.toString() ?? '');
    setWorkoutType(entry.activity?.workoutType ?? '');
    setIntensity(entry.activity?.intensity ?? '');
    setSittingMinutes(entry.activity?.sittingMinutes?.toString() ?? '');

    setSleepDuration(entry.sleep?.durationHours?.toString() ?? '');
    setSleepQuality(entry.sleep?.quality ?? null);
    setBedtime(entry.sleep?.bedtime ?? '');
    setWakeTime(entry.sleep?.wakeTime ?? '');

    setMobileMinutes(entry.screenTime?.mobileMinutes?.toString() ?? '');
    setLaptopMinutes(entry.screenTime?.laptopMinutes?.toString() ?? '');
    setTotalScreenMinutes(entry.screenTime?.totalMinutes?.toString() ?? '');
    setContinuousSitting(
      entry.screenTime?.continuousSittingMinutes?.toString() ?? ''
    );
    setTopApps(entry.screenTime?.topApps ?? []);

    setStressLevel(entry.mental?.stressLevel ?? null);
    setMood(entry.mental?.mood ?? '');
    setFocusLevel(entry.mental?.focusLevel ?? null);
    setRelaxationActivity(entry.mental?.relaxationActivity ?? '');
    setRelaxationMinutes(entry.mental?.relaxationMinutes?.toString() ?? '');
    setHeartRateBpm(entry.heartRateBpm?.toString() ?? '');
    setNotes(entry.notes ?? '');

    setFeedback('Loaded existing entry for editing.');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleApplyScan = (scan: NutritionScanResult) => {
    setScannedLabel(scan);
    if (scan.productName) {
      setFoodConsumed((prev) =>
        prev ? `${prev}, ${scan.productName}` : scan.productName ?? ''
      );
    }
    if (scan.calories !== null) {
      setCalories((prev) =>
        prev ? String(parseFloat(prev) + scan.calories!) : String(scan.calories)
      );
    }
    if (scan.proteinG !== null) {
      setProteinG((prev) =>
        prev ? String(parseFloat(prev) + scan.proteinG!) : String(scan.proteinG)
      );
    }
    if (scan.carbsG !== null) {
      setCarbsG((prev) =>
        prev ? String(parseFloat(prev) + scan.carbsG!) : String(scan.carbsG)
      );
    }
    if (scan.fatsG !== null) {
      setFatsG((prev) =>
        prev ? String(parseFloat(prev) + scan.fatsG!) : String(scan.fatsG)
      );
    }
    setFeedback('Applied scanned label values to Nutrition section.');
  };

  const addAppRow = () => {
    const mins = parseInt(appMinInput, 10);
    if (!appNameInput.trim() || Number.isNaN(mins) || mins <= 0) return;
    setTopApps((prev) => [...prev, { name: appNameInput.trim(), minutes: mins }]);
    setAppNameInput('');
    setAppMinInput('');
  };

  const numOrUndef = (v: string): number | undefined => {
    const t = v.trim();
    if (!t) return undefined;
    const n = parseFloat(t);
    return Number.isNaN(n) ? undefined : n;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const nutrition =
      foodConsumed.trim() ||
      mealsCount.trim() ||
      proteinG.trim() ||
      carbsG.trim() ||
      fatsG.trim() ||
      calories.trim() ||
      scannedLabel
        ? {
            foodConsumed: foodConsumed.trim() || undefined,
            mealsCount: numOrUndef(mealsCount),
            proteinG: numOrUndef(proteinG),
            carbsG: numOrUndef(carbsG),
            fatsG: numOrUndef(fatsG),
            calories: numOrUndef(calories),
            scannedLabel,
          }
        : undefined;

    const lit = numOrUndef(waterLiters);
    const gl = numOrUndef(waterGlasses);
    const hydration =
      lit !== undefined || gl !== undefined
        ? {
            liters:
              lit !== undefined
                ? lit
                : gl !== undefined
                  ? Math.round(gl * 0.25 * 100) / 100
                  : undefined,
            glasses: gl !== undefined ? Math.round(gl) : undefined,
          }
        : undefined;

    const activity =
      steps.trim() ||
      exerciseMinutes.trim() ||
      workoutType.trim() ||
      intensity ||
      sittingMinutes.trim()
        ? {
            steps: numOrUndef(steps),
            exerciseMinutes: numOrUndef(exerciseMinutes),
            workoutType: workoutType.trim() || undefined,
            intensity: intensity || undefined,
            sittingMinutes: numOrUndef(sittingMinutes),
          }
        : undefined;

    const sleep =
      sleepDuration.trim() || sleepQuality !== null || bedtime || wakeTime
        ? {
            durationHours: numOrUndef(sleepDuration),
            quality: (sleepQuality ?? undefined) as 1 | 2 | 3 | 4 | 5 | undefined,
            bedtime: bedtime || undefined,
            wakeTime: wakeTime || undefined,
          }
        : undefined;

    const mob = numOrUndef(mobileMinutes);
    const lap = numOrUndef(laptopMinutes);
    const tot =
      numOrUndef(totalScreenMinutes) ??
      (mob !== undefined || lap !== undefined ? (mob ?? 0) + (lap ?? 0) : undefined);

    const screenTime =
      tot !== undefined ||
      mob !== undefined ||
      lap !== undefined ||
      continuousSitting.trim() ||
      topApps.length > 0
        ? {
            totalMinutes: tot,
            mobileMinutes: mob,
            laptopMinutes: lap,
            continuousSittingMinutes: numOrUndef(continuousSitting),
            topApps: topApps.length > 0 ? topApps : undefined,
          }
        : undefined;

    const mental =
      stressLevel !== null ||
      mood ||
      focusLevel !== null ||
      relaxationActivity.trim() ||
      relaxationMinutes.trim()
        ? {
            stressLevel: (stressLevel ?? undefined) as 1 | 2 | 3 | 4 | 5 | undefined,
            mood: mood || undefined,
            focusLevel: (focusLevel ?? undefined) as 1 | 2 | 3 | 4 | 5 | undefined,
            relaxationActivity: relaxationActivity.trim() || undefined,
            relaxationMinutes: numOrUndef(relaxationMinutes),
          }
        : undefined;

    const hr = numOrUndef(heartRateBpm);

    if (
      !nutrition &&
      !hydration &&
      !activity &&
      !sleep &&
      !screenTime &&
      !mental &&
      hr === undefined &&
      !notes.trim()
    ) {
      setFeedback('Nothing entered yet—fill any category you want (partial entries are welcome!).');
      return;
    }

    const payload = {
      mode,
      date: mode === 'weekly' ? periodEnd : date,
      periodStart: mode === 'weekly' ? periodStart : undefined,
      periodEnd: mode === 'weekly' ? periodEnd : undefined,
      nutrition,
      hydration,
      activity,
      sleep,
      screenTime,
      mental,
      heartRateBpm: hr,
      notes: notes.trim() || undefined,
    };

    if (editingId) {
      updateEntry(editingId, payload);
      setFeedback('Updated existing lifestyle record.');
    } else {
      addEntry(payload);
      setFeedback(
        mode === 'weekly'
          ? 'Saved weekly summary! SVASTHA keeps weekly totals separate without fabricating daily numbers.'
          : 'Saved lifestyle record! Unfilled fields were skipped without assumptions.'
      );
    }
    resetForm();
  };

  return (
    <div className="space-y-8">
      {/* Header & Input Mode Tabs */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#172D33]/8 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#172D33]">
            Flexible Lifestyle Input · Partial Entries Supported
          </span>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#172D33] sm:text-4xl">
            Log Activities & Nutrition
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#34464A]">
            Log a full day, capture one quick habit, or submit a weekly summary when life
            is busy. Skip anything you don&apos;t know—SVASTHA never fabricates missing data.
          </p>
        </div>

        <div className="inline-flex rounded-full border border-[#172D33]/15 bg-[#FAF8F4] p-1 self-start">
          {(
            [
              { id: 'daily', label: 'A. Daily' },
              { id: 'quick', label: 'B. Quick & Voice' },
              { id: 'weekly', label: 'C. Weekly Summary' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                mode === tab.id
                  ? 'bg-[#172D33] text-[#EAE5DC] shadow-sm'
                  : 'text-[#34464A] hover:text-[#172D33]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Voice Command Bar always easy to reach in Quick mode (and visible banner) */}
      {mode === 'quick' && (
        <VoiceAssistant onSaved={(msg) => setFeedback(msg)} />
      )}

      {/* Date / Period Header */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="svastha-card rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#172D33]">
            <Calendar className="h-4 w-4 text-[#648798]" />
            {mode === 'weekly'
              ? 'Weekly Summary Period (kept strictly as weekly granularity)'
              : editingId
                ? 'Editing Recorded Entry'
                : 'Entry Date'}
          </div>

          {mode === 'weekly' ? (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <label className="text-[#34464A]">From</label>
              <input
                type="date"
                value={periodStart}
                onChange={(e) => setCustomPeriodStart(e.target.value)}
                className="svastha-input rounded-xl px-3 py-1.5"
              />
              <label className="text-[#34464A]">To</label>
              <input
                type="date"
                value={periodEnd}
                onChange={(e) => setCustomPeriodEnd(e.target.value)}
                className="svastha-input rounded-xl px-3 py-1.5"
              />
            </div>
          ) : (
            <input
              type="date"
              value={date}
              onChange={(e) => setCustomDate(e.target.value)}
              className="svastha-input rounded-xl px-3 py-1.5 text-xs"
            />
          )}
        </div>

        {/* 6 LIFESTYLE CATEGORIES */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* 1. NUTRITION */}
          <section className="svastha-card rounded-3xl p-5 space-y-4 lg:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#8C7A5B]/15 text-[#8C7A5B]">
                  <Utensils className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-[#172D33]">
                    1. Nutrition & Meals
                  </h2>
                  <p className="text-xs text-[#34464A]">
                    Fuels <strong>Digestive</strong> nutrient absorption,{' '}
                    <strong>Muscular</strong> amino-acid repair, and{' '}
                    <strong>Cardiovascular</strong> lipid/glucose balance.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-[#34464A]">
                  Foods Consumed (optional)
                </label>
                <input
                  type="text"
                  value={foodConsumed}
                  onChange={(e) => setFoodConsumed(e.target.value)}
                  placeholder="e.g. Oatmeal, lentil soup, roasted vegetables"
                  className="svastha-input mt-1 w-full rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#34464A]">
                  Number of Meals
                </label>
                <input
                  type="number"
                  min={0}
                  value={mealsCount}
                  onChange={(e) => setMealsCount(e.target.value)}
                  placeholder="e.g. 3"
                  className="svastha-input mt-1 w-full rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#34464A]">
                  Protein (g)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min={0}
                  value={proteinG}
                  onChange={(e) => setProteinG(e.target.value)}
                  placeholder="Skip if unknown"
                  className="svastha-input mt-1 w-full rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#34464A]">
                  Carbohydrates (g)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min={0}
                  value={carbsG}
                  onChange={(e) => setCarbsG(e.target.value)}
                  placeholder="Skip if unknown"
                  className="svastha-input mt-1 w-full rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-medium text-[#34464A]">Fats (g)</label>
                  <input
                    type="number"
                    step="0.5"
                    min={0}
                    value={fatsG}
                    onChange={(e) => setFatsG(e.target.value)}
                    placeholder="g"
                    className="svastha-input mt-1 w-full rounded-xl px-2.5 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#34464A]">Calories</label>
                  <input
                    type="number"
                    min={0}
                    value={calories}
                    onChange={(e) => setCalories(e.target.value)}
                    placeholder="kcal"
                    className="svastha-input mt-1 w-full rounded-xl px-2.5 py-2 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Integrated Nutrition Label Scanner inside Log Activities */}
            <NutritionScanner onApplyToNutrition={handleApplyScan} />
          </section>

          {/* 2. HYDRATION */}
          <section className="svastha-card rounded-3xl p-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#648798]/15 text-[#648798]">
                <Droplets className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#172D33]">
                  2. Hydration
                </h2>
                <p className="text-xs text-[#34464A]">
                  Supports blood circulation, renal filtration, digestion, and smooth
                  muscle contraction.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[#34464A]">
                  Water (Litres)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  value={waterLiters}
                  onChange={(e) => setWaterLiters(e.target.value)}
                  placeholder="e.g. 2.2"
                  className="svastha-input mt-1 w-full rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#34464A]">
                  Glasses (250 mL)
                </label>
                <input
                  type="number"
                  min={0}
                  value={waterGlasses}
                  onChange={(e) => setWaterGlasses(e.target.value)}
                  placeholder="e.g. 8"
                  className="svastha-input mt-1 w-full rounded-xl px-3 py-2 text-xs"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[4, 6, 8, 10].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setWaterGlasses(String(g));
                    setWaterLiters(String(Math.round(g * 0.25 * 100) / 100));
                  }}
                  className="rounded-full border border-[#648798]/30 bg-white px-3 py-1 text-[11px] font-medium text-[#3A5B6B] hover:bg-[#648798]/10"
                >
                  {g} glasses ({(g * 0.25).toFixed(1)}L)
                </button>
              ))}
            </div>
          </section>

          {/* 3. PHYSICAL ACTIVITY */}
          <section className="svastha-card rounded-3xl p-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#B86D52]/15 text-[#B86D52]">
                <Activity className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#172D33]">
                  3. Physical Activity
                </h2>
                <p className="text-xs text-[#34464A]">
                  Stimulates <strong>Muscular</strong>, <strong>Skeletal</strong>,{' '}
                  <strong>Respiratory</strong>, and <strong>Cardiovascular</strong>{' '}
                  adaptation.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[#34464A]">
                  Walking Steps
                </label>
                <input
                  type="number"
                  min={0}
                  value={steps}
                  onChange={(e) => setSteps(e.target.value)}
                  placeholder="Optional"
                  className="svastha-input mt-1 w-full rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#34464A]">
                  {mode === 'weekly'
                    ? 'Weekly Exercise (min)'
                    : 'Exercise Duration (min)'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={exerciseMinutes}
                  onChange={(e) => setExerciseMinutes(e.target.value)}
                  placeholder="e.g. 30"
                  className="svastha-input mt-1 w-full rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#34464A]">
                  Workout Type
                </label>
                <input
                  type="text"
                  value={workoutType}
                  onChange={(e) => setWorkoutType(e.target.value)}
                  placeholder="Brisk Walk, Yoga, Cycling..."
                  className="svastha-input mt-1 w-full rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#34464A]">
                  Intensity
                </label>
                <select
                  value={intensity}
                  onChange={(e) =>
                    setIntensity(
                      e.target.value as 'light' | 'moderate' | 'vigorous' | ''
                    )
                  }
                  className="svastha-input mt-1 w-full rounded-xl px-3 py-2 text-xs"
                >
                  <option value="">Select (optional)</option>
                  <option value="light">Light</option>
                  <option value="moderate">Moderate</option>
                  <option value="vigorous">Vigorous</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="text-xs font-medium text-[#34464A]">
                  Total Sitting Duration (minutes/day)
                </label>
                <input
                  type="number"
                  min={0}
                  value={sittingMinutes}
                  onChange={(e) => setSittingMinutes(e.target.value)}
                  placeholder="e.g. 360 for 6 hours"
                  className="svastha-input mt-1 w-full rounded-xl px-3 py-2 text-xs"
                />
              </div>
            </div>
          </section>

          {/* 4. SLEEP & RECOVERY */}
          <section className="svastha-card rounded-3xl p-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#648798]/15 text-[#648798]">
                <Moon className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#172D33]">
                  4. Sleep & Recovery
                </h2>
                <p className="text-xs text-[#34464A]">
                  Essential for <strong>Neural</strong> restoration, autonomic balance,
                  and overnight tissue repair.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[#34464A]">
                  Sleep Duration (hours)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  max={24}
                  value={sleepDuration}
                  onChange={(e) => setSleepDuration(e.target.value)}
                  placeholder="e.g. 7.5"
                  className="svastha-input mt-1 w-full rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#34464A]">
                  Sleep Quality (1–5)
                </label>
                <div className="mt-1 flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() =>
                        setSleepQuality((prev) => (prev === q ? null : q))
                      }
                      className={`flex-1 rounded-xl py-2 text-xs font-semibold border transition ${
                        sleepQuality === q
                          ? 'bg-[#172D33] text-[#EAE5DC] border-[#172D33]'
                          : 'bg-white text-[#34464A] border-[#172D33]/15'
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-[#34464A]">Bedtime</label>
                <input
                  type="time"
                  value={bedtime}
                  onChange={(e) => setBedtime(e.target.value)}
                  className="svastha-input mt-1 w-full rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#34464A]">
                  Wake-up Time
                </label>
                <input
                  type="time"
                  value={wakeTime}
                  onChange={(e) => setWakeTime(e.target.value)}
                  className="svastha-input mt-1 w-full rounded-xl px-3 py-2 text-xs"
                />
              </div>
            </div>
          </section>

          {/* 5. SCREEN TIME & SEDENTARY BEHAVIOUR */}
          <section className="svastha-card rounded-3xl p-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#C9AD89]/25 text-[#7D6442]">
                <Monitor className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#172D33]">
                  5. Screen Time & Sedentary Behaviour
                </h2>
                <p className="text-xs text-[#34464A]">
                  Manual self-entry (web browsers cannot read other phone apps
                  automatically). Connects to neck/spine posture and neural load.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[#34464A]">
                  Mobile Usage (min)
                </label>
                <input
                  type="number"
                  min={0}
                  value={mobileMinutes}
                  onChange={(e) => setMobileMinutes(e.target.value)}
                  placeholder="e.g. 120"
                  className="svastha-input mt-1 w-full rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#34464A]">
                  Laptop Usage (min)
                </label>
                <input
                  type="number"
                  min={0}
                  value={laptopMinutes}
                  onChange={(e) => setLaptopMinutes(e.target.value)}
                  placeholder="e.g. 240"
                  className="svastha-input mt-1 w-full rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#34464A]">
                  Total Screen Time (min)
                </label>
                <input
                  type="number"
                  min={0}
                  value={totalScreenMinutes}
                  onChange={(e) => setTotalScreenMinutes(e.target.value)}
                  placeholder="Auto-sums mobile+laptop"
                  className="svastha-input mt-1 w-full rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#34464A]">
                  Longest Continuous Sit (min)
                </label>
                <input
                  type="number"
                  min={0}
                  value={continuousSitting}
                  onChange={(e) => setContinuousSitting(e.target.value)}
                  placeholder="e.g. 90"
                  className="svastha-input mt-1 w-full rounded-xl px-3 py-2 text-xs"
                />
              </div>
            </div>

            {/* Optional App-wise Usage */}
            <div className="rounded-2xl bg-[#EAE5DC]/55 p-3 space-y-2">
              <p className="text-[11px] font-semibold text-[#172D33]">
                App-wise Usage (Optional, manually entered)
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={appNameInput}
                  onChange={(e) => setAppNameInput(e.target.value)}
                  placeholder="App name"
                  className="svastha-input flex-1 rounded-xl px-2.5 py-1.5 text-xs"
                />
                <input
                  type="number"
                  min={1}
                  value={appMinInput}
                  onChange={(e) => setAppMinInput(e.target.value)}
                  placeholder="Min"
                  className="svastha-input w-20 rounded-xl px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={addAppRow}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#172D33] px-3 py-1.5 text-xs font-semibold text-[#EAE5DC]"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
              {topApps.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {topApps.map((app, i) => (
                    <span
                      key={`${app.name}-${i}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11px] text-[#172D33] border border-[#172D33]/10"
                    >
                      {app.name}: {app.minutes}m
                      <button
                        type="button"
                        onClick={() =>
                          setTopApps((prev) => prev.filter((_, idx) => idx !== i))
                        }
                        className="text-[#A85B56] font-bold"
                        aria-label={`Remove ${app.name}`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* 6. MENTAL WELL-BEING */}
          <section className="svastha-card rounded-3xl p-5 space-y-3 lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#A85B56]/15 text-[#A85B56]">
                <Brain className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#172D33]">
                  6. Mental Well-being & Optional Heart Rate
                </h2>
                <p className="text-xs text-[#34464A]">
                  Links stress load, mood, and mindfulness directly to{' '}
                  <strong>Neural</strong> and <strong>Cardiovascular</strong> regulation.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <div>
                <label className="text-xs font-medium text-[#34464A]">
                  Stress Level (1–5)
                </label>
                <div className="mt-1 flex gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStressLevel((p) => (p === s ? null : s))}
                      className={`flex-1 rounded-xl py-2 text-xs font-semibold border transition ${
                        stressLevel === s
                          ? 'bg-[#A85B56] text-white border-[#A85B56]'
                          : 'bg-white text-[#34464A] border-[#172D33]/15'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#34464A]">Mood</label>
                <select
                  value={mood}
                  onChange={(e) =>
                    setMood(
                      e.target.value as
                        | 'calm'
                        | 'energized'
                        | 'neutral'
                        | 'tired'
                        | 'overwhelmed'
                        | ''
                    )
                  }
                  className="svastha-input mt-1 w-full rounded-xl px-3 py-2 text-xs"
                >
                  <option value="">Skip</option>
                  <option value="calm">Calm</option>
                  <option value="energized">Energized</option>
                  <option value="neutral">Neutral</option>
                  <option value="tired">Tired</option>
                  <option value="overwhelmed">Overwhelmed</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-[#34464A]">
                  Focus Level (1–5)
                </label>
                <div className="mt-1 flex gap-1">
                  {[1, 2, 3, 4, 5].map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFocusLevel((p) => (p === f ? null : f))}
                      className={`flex-1 rounded-xl py-2 text-xs font-semibold border transition ${
                        focusLevel === f
                          ? 'bg-[#172D33] text-[#EAE5DC] border-[#172D33]'
                          : 'bg-white text-[#34464A] border-[#172D33]/15'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#34464A]">
                  Measured Heart Rate (bpm, optional)
                </label>
                <input
                  type="number"
                  min={35}
                  max={210}
                  value={heartRateBpm}
                  onChange={(e) => setHeartRateBpm(e.target.value)}
                  placeholder="Only if measured"
                  className="svastha-input mt-1 w-full rounded-xl px-3 py-2 text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-[#34464A]">
                  Meditation / Relaxation Activity
                </label>
                <input
                  type="text"
                  value={relaxationActivity}
                  onChange={(e) => setRelaxationActivity(e.target.value)}
                  placeholder="e.g. Box breathing, journaling, walk"
                  className="svastha-input mt-1 w-full rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#34464A]">
                  Relaxation (min)
                </label>
                <input
                  type="number"
                  min={0}
                  value={relaxationMinutes}
                  onChange={(e) => setRelaxationMinutes(e.target.value)}
                  placeholder="min"
                  className="svastha-input mt-1 w-full rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#34464A]">
                  Personal Notes
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any context..."
                  className="svastha-input mt-1 w-full rounded-xl px-3 py-2 text-xs"
                />
              </div>
            </div>
          </section>
        </div>

        {feedback && (
          <div className="flex items-center gap-2 rounded-2xl border border-[#5E8E8D]/40 bg-[#5E8E8D]/12 px-4 py-3 text-xs font-medium text-[#2F5F5E]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3">
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-full border border-[#172D33]/20 px-5 py-2.5 text-xs font-semibold text-[#34464A]"
            >
              Cancel Edit
            </button>
          )}
          <button
            type="submit"
            className="rounded-full bg-[#172D33] px-7 py-3 text-sm font-semibold text-[#EAE5DC] hover:bg-[#224149] transition shadow-sm"
          >
            {editingId
              ? 'Save Record Changes'
              : mode === 'weekly'
                ? 'Save Weekly Summary'
                : 'Save Lifestyle Entry'}
          </button>
        </div>
      </form>

      {/* RECORD HISTORY & PERIOD LEDGER */}
      <section className="svastha-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#172D33]">
              Recorded Lifestyle Ledger
            </h2>
            <p className="text-xs text-[#34464A]">
              Every record shows its exact date or weekly period. Edit, add missed
              details, or delete records anytime.
            </p>
          </div>
          <span className="rounded-full bg-[#EAE5DC] px-3 py-1 text-xs font-semibold text-[#172D33]">
            {state.entries.length} {state.entries.length === 1 ? 'record' : 'records'}
          </span>
        </div>

        {state.entries.length === 0 ? (
          <div className="flex items-start gap-2 rounded-2xl border border-dashed border-[#172D33]/20 bg-[#F6F2EB] p-4 text-xs text-[#34464A]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#648798]" />
            <span>
              No lifestyle entries recorded yet. Log any single metric above or use
              Quick &amp; Voice logging—you never need to fill every field.
            </span>
          </div>
        ) : (
          <div className="space-y-3">
            {state.entries.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col gap-3 rounded-2xl border border-[#172D33]/10 bg-white/85 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        entry.mode === 'weekly'
                          ? 'bg-[#C9AD89]/30 text-[#6F5839]'
                          : entry.mode === 'quick'
                            ? 'bg-[#648798]/15 text-[#3A5B6B]'
                            : 'bg-[#172D33]/10 text-[#172D33]'
                      }`}
                    >
                      {formatEntryPeriod(entry)}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs text-[#34464A]">
                    {entry.sleep?.durationHours !== undefined && (
                      <span className="rounded-lg bg-[#EAE5DC]/60 px-2 py-0.5">
                        Sleep: <strong>{entry.sleep.durationHours}h</strong>
                      </span>
                    )}
                    {entry.hydration?.liters !== undefined && (
                      <span className="rounded-lg bg-[#EAE5DC]/60 px-2 py-0.5">
                        Water: <strong>{entry.hydration.liters}L</strong>
                      </span>
                    )}
                    {entry.activity?.exerciseMinutes !== undefined && (
                      <span className="rounded-lg bg-[#EAE5DC]/60 px-2 py-0.5">
                        Activity:{' '}
                        <strong>
                          {entry.activity.exerciseMinutes}m
                          {entry.activity.workoutType
                            ? ` (${entry.activity.workoutType})`
                            : ''}
                        </strong>
                      </span>
                    )}
                    {entry.activity?.steps !== undefined && (
                      <span className="rounded-lg bg-[#EAE5DC]/60 px-2 py-0.5">
                        Steps:{' '}
                        <strong>{entry.activity.steps.toLocaleString()}</strong>
                      </span>
                    )}
                    {entry.nutrition?.proteinG !== undefined && (
                      <span className="rounded-lg bg-[#EAE5DC]/60 px-2 py-0.5">
                        Protein: <strong>{entry.nutrition.proteinG}g</strong>
                      </span>
                    )}
                    {entry.screenTime?.totalMinutes !== undefined && (
                      <span className="rounded-lg bg-[#EAE5DC]/60 px-2 py-0.5">
                        Screen:{' '}
                        <strong>
                          {formatMinutesAsHours(entry.screenTime.totalMinutes)}
                        </strong>
                      </span>
                    )}
                    {entry.mental?.stressLevel !== undefined && (
                      <span className="rounded-lg bg-[#EAE5DC]/60 px-2 py-0.5">
                        Stress: <strong>{entry.mental.stressLevel}/5</strong>
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => loadEntryIntoForm(entry)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#172D33]/20 px-3 py-1.5 text-xs font-semibold text-[#172D33] hover:bg-[#172D33]/5"
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteEntry(entry.id)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#A85B56]/30 px-3 py-1.5 text-xs font-semibold text-[#87423D] hover:bg-[#A85B56]/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
