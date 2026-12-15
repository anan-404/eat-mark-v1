import type {
  ComputedRecipe,
  DietType,
  GearLevel,
  KitchenProfile,
  MealSlot,
  SortOption,
} from '../types';

const GEAR_RANK: Record<GearLevel, number> = {
  no_cook: 0,
  induction: 1,
  full_stove: 2,
};

export function isDietCompatible(
  recipeDiet: DietType,
  jainSafe: boolean,
  userDiet: DietType
): boolean {
  if (userDiet === 'jain') return jainSafe;
  if (userDiet === 'veg') return recipeDiet === 'veg' || recipeDiet === 'jain';
  if (userDiet === 'egg')
    return recipeDiet === 'veg' || recipeDiet === 'jain' || recipeDiet === 'egg';
  return true; // non_veg allows all
}

export function isGearCompatible(
  minGear: GearLevel,
  userGear: GearLevel
): boolean {
  return GEAR_RANK[minGear] <= GEAR_RANK[userGear];
}

export function filterAndSortRecipes(
  computedRecipes: ComputedRecipe[],
  profile: KitchenProfile,
  selectedSlot: MealSlot | 'All',
  sortBy: SortOption,
  airFryerOnly = false
): ComputedRecipe[] {
  const filtered = computedRecipes.filter(({ recipe }) => {
    if (Boolean(recipe.airFryer) !== airFryerOnly) return false;
    if (!isDietCompatible(recipe.diet, recipe.jainSafe, profile.diet)) {
      return false;
    }
    if (!isGearCompatible(recipe.minGear, profile.gear)) {
      return false;
    }
    if (recipe.requiresFridge && !profile.hasFridge) {
      return false;
    }
    if (selectedSlot !== 'All' && !recipe.slots.includes(selectedSlot)) {
      return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (sortBy === 'lowest_checkout') {
      return a.checkoutCostInr - b.checkoutCostInr || a.effectiveCostInr - b.effectiveCostInr;
    }
    if (sortBy === 'cost_per_protein') {
      return a.costPerGramProtein - b.costPerGramProtein;
    }
    if (sortBy === 'lowest_cost') {
      return a.effectiveCostInr - b.effectiveCostInr;
    }
    return a.activeMinutes - b.activeMinutes;
  });
}
