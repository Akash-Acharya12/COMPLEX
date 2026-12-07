import { NutritionScanResult, WellnessGoal } from '@/types/svastha';
import { WELLNESS_GOAL_LABELS } from './healthMath';

export function buildNutritionExplanation(
  scan: Omit<NutritionScanResult, 'explanation'>,
  goal?: WellnessGoal
): NutritionScanResult['explanation'] {
  const parts: string[] = [];
  if (scan.calories !== null) parts.push(`${scan.calories} kcal`);
  if (scan.proteinG !== null) parts.push(`${scan.proteinG}g protein`);
  if (scan.carbsG !== null) parts.push(`${scan.carbsG}g carbs`);
  if (scan.fatsG !== null) parts.push(`${scan.fatsG}g fat`);
  if (scan.sugarG !== null) parts.push(`${scan.sugarG}g sugar`);

  const nutritionalValue =
    parts.length > 0
      ? `Based strictly on the reported label${scan.servingSize ? ` (serving: ${scan.servingSize})` : ''}: ${parts.join(', ')}. Any unlisted nutrients are marked as not reported rather than estimated.`
      : 'No numeric macronutrient values were reported on this label entry.';

  const benefits: string[] = [];
  if (scan.proteinG !== null && scan.proteinG >= 10) {
    benefits.push(
      `Contains ${scan.proteinG}g protein per serving, which can contribute meaningfully to muscular tissue maintenance and satiety.`
    );
  }
  if (scan.sugarG !== null && scan.sugarG <= 5) {
    benefits.push(
      `Low reported sugar (${scan.sugarG}g), which helps avoid sharp post-snack glucose swings.`
    );
  }
  if (
    scan.ingredients.some((i) =>
      /oats|whole|lentil|chickpea|chia|flax|almond|walnut|quinoa|yogurt/i.test(i)
    )
  ) {
    benefits.push('Lists whole-food or fermented ingredients that typically support digestive nourishment.');
  }
  const possibleBenefits =
    benefits.length > 0
      ? benefits.join(' ')
      : 'May provide convenient energy depending on portion size and the rest of your daily meals.';

  const watch: string[] = [];
  if (scan.sugarG !== null && scan.sugarG >= 12) {
    watch.push(
      `Notable added/total sugar (${scan.sugarG}g per serving) — frequent high-sugar intake can challenge steady energy and cardiovascular markers.`
    );
  }
  if (
    scan.ingredients.some((i) =>
      /palm oil|hydrogenated|corn syrup|high fructose|maltodextrin|artificial/i.test(i)
    )
  ) {
    watch.push(
      'Contains refined sweeteners, emulsifiers, or industrial oils worth keeping moderate in everyday meals.'
    );
  }
  if (scan.fatsG !== null && scan.fatsG >= 18) {
    watch.push(`Relatively energy-dense fat content (${scan.fatsG}g per serving); keep portion size in mind.`);
  }
  const watchItems =
    watch.length > 0
      ? watch.join(' ')
      : 'No glaring red flags among the reported fields; always review sodium and serving count on the physical pack.';

  const allergenConcerns =
    scan.allergens.length > 0
      ? `Listed allergens: ${scan.allergens.join(', ')}. Avoid if you have a known sensitivity or allergy to any of these ingredients.`
      : 'No allergens were explicitly listed in this entry. Always verify the physical package allergen box before consuming.';

  const goalName = goal ? WELLNESS_GOAL_LABELS[goal] : 'Balanced Wellness';
  let goalFit = `Reviewed against your goal (${goalName}): `;
  if (goal === 'strength_nutrition') {
    if (scan.proteinG !== null && scan.proteinG >= 12) {
      goalFit += 'Good protein contribution for muscle recovery and strength goals.';
    } else if (scan.proteinG !== null) {
      goalFit += `Modest protein (${scan.proteinG}g); consider pairing with a higher-protein food.`;
    } else {
      goalFit += 'Protein amount was not reported; pair with a known protein source if aiming for muscle recovery.';
    }
  } else if (goal === 'energy_sleep' || goal === 'cardio_fitness') {
    if (scan.sugarG !== null && scan.sugarG > 14) {
      goalFit += 'Higher sugar content may cause quick energy peaks and dips; enjoy earlier in the day or in modest portions.';
    } else {
      goalFit += 'Fits smoothly alongside balanced whole meals and steady hydration.';
    }
  } else {
    goalFit += 'Can fit within a balanced pattern when aligned with your meal context and serving size.';
  }

  return {
    nutritionalValue,
    possibleBenefits,
    watchItems,
    allergenConcerns,
    goalFit,
  };
}
