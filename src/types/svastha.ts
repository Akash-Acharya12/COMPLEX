export type AppLanguage = 'en' | 'kn' | 'hi';

export type DataSourceType =
  | 'self_reported'
  | 'voice_confirmed'
  | 'device_measured'
  | 'scanned_reviewed'
  | 'estimated_calculated';

export type BodySystemId =
  | 'muscular'
  | 'skeletal'
  | 'neural'
  | 'cardiovascular'
  | 'respiratory'
  | 'digestive'
  | 'urinary';

export type OrganId =
  | 'brain'
  | 'spinal_cord'
  | 'heart'
  | 'lungs'
  | 'trachea'
  | 'liver'
  | 'stomach'
  | 'pancreas'
  | 'spleen'
  | 'kidneys'
  | 'small_intestine'
  | 'large_intestine'
  | 'urinary_bladder'
  | 'major_bones'
  | 'major_muscles'
  | 'vascular_tree'
  | 'peripheral_nerves';

export type AnatomyAnimationMode = 'idle' | 'breathing' | 'walking' | 'paused';

export type SystemVisibilityMap = Record<BodySystemId, boolean>;

export type ActivityLevel =
  | 'sedentary'
  | 'light'
  | 'moderate'
  | 'active'
  | 'very_active';

export type WellnessGoal =
  | 'balanced_wellness'
  | 'energy_sleep'
  | 'cardio_fitness'
  | 'strength_nutrition'
  | 'stress_recovery'
  | 'reduce_sedentary';

export type GenderIdentity = 'male' | 'female' | 'non_binary' | 'prefer_not_to_say';
export type AnatomicalModelId = 'male' | 'female' | 'neutral';
export type AppearancePreference = 'neutral' | 'feminine' | 'masculine';
export type AvatarTone = 'ivory' | 'sand' | 'slate' | 'bronze';

export interface UserProfile {
  id: string;
  name: string;
  age: number;
  gender: GenderIdentity;
  anatomicalModel: AnatomicalModelId;
  genderOrAppearance?: AppearancePreference;
  avatarTone: AvatarTone;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  wellnessGoal: WellnessGoal;
  limitations?: string;
  language?: AppLanguage;
  onboardingComplete: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BmiAssessment {
  bmi: number;
  isAdult: boolean;
  categoryLabel: string;
  categoryTone: 'blue' | 'teal' | 'sand' | 'coral' | 'neutral';
  explanation: string;
  disclaimer: string;
}

export interface BmiRecord {
  id: string;
  date: string; // YYYY-MM-DD
  weightKg: number;
  heightCm: number;
  bmi: number;
}

export interface NutritionScanResult {
  productName: string | null;
  servingSize: string | null;
  calories: number | null;
  proteinG: number | null;
  carbsG: number | null;
  fatsG: number | null;
  sugarG: number | null;
  ingredients: string[];
  allergens: string[];
  source: 'ai_vision' | 'manual_entry';
  analyzedAt: string;
  explanation?: {
    nutritionalValue: string;
    possibleBenefits: string;
    watchItems: string;
    allergenConcerns: string;
    goalFit: string;
  };
}

export interface NutritionLog {
  foodConsumed?: string;
  mealsCount?: number;
  proteinG?: number;
  carbsG?: number;
  fatsG?: number;
  calories?: number;
  scannedLabel?: NutritionScanResult;
}

export interface HydrationLog {
  liters?: number;
  glasses?: number;
}

export interface ActivityLog {
  steps?: number;
  exerciseMinutes?: number;
  workoutType?: string;
  intensity?: 'light' | 'moderate' | 'vigorous';
  sittingMinutes?: number;
}

export interface SleepLog {
  durationHours?: number;
  quality?: 1 | 2 | 3 | 4 | 5;
  bedtime?: string;
  wakeTime?: string;
}

export interface AppUsageItem {
  name: string;
  minutes: number;
}

export interface ScreenTimeLog {
  totalMinutes?: number;
  mobileMinutes?: number;
  laptopMinutes?: number;
  continuousSittingMinutes?: number;
  topApps?: AppUsageItem[];
}

export interface MentalLog {
  stressLevel?: 1 | 2 | 3 | 4 | 5;
  mood?: 'calm' | 'energized' | 'neutral' | 'tired' | 'overwhelmed';
  focusLevel?: 1 | 2 | 3 | 4 | 5;
  relaxationActivity?: string;
  relaxationMinutes?: number;
}

export type LogMode = 'daily' | 'quick' | 'weekly';

export interface LifestyleEntry {
  id: string;
  mode: LogMode;
  date: string; // YYYY-MM-DD (for daily/quick, or end date for weekly)
  periodStart?: string; // YYYY-MM-DD (for weekly)
  periodEnd?: string; // YYYY-MM-DD (for weekly)
  source?: DataSourceType;
  nutrition?: NutritionLog;
  hydration?: HydrationLog;
  activity?: ActivityLog;
  sleep?: SleepLog;
  screenTime?: ScreenTimeLog;
  mental?: MentalLog;
  heartRateBpm?: number; // Optional user-supplied heart rate reading
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BodyInsight {
  id: string;
  title: string;
  bodySystem: BodySystemId;
  granularity: 'daily' | 'weekly' | 'pattern';
  evidenceType: 'recorded_fact' | 'rule_estimate' | 'educational';
  whatReported: string;
  whyItMatters: string;
  possibleEffect: string;
  suggestion: string;
  severity: 'positive' | 'attention' | 'balance';
  periodLabel: string;
  aiEnhanced?: boolean;
}

export interface ExerciseSuggestion {
  id: string;
  name: string;
  purpose: string;
  duration: string;
  difficulty: 'Gentle' | 'Beginner' | 'Moderate';
  steps: string[];
  bodySystem: BodySystemId;
  cautionNote?: string;
  reasonTag: string;
}

export interface SvasthaState {
  profile: UserProfile | null;
  entries: LifestyleEntry[];
  bmiHistory: BmiRecord[];
  demoMode: boolean;
  supabaseSyncEnabled: boolean;
  language: AppLanguage;
}
