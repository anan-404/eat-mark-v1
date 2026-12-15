export type DietType = 'veg' | 'egg' | 'non_veg' | 'jain';
export type GearLevel = 'no_cook' | 'induction' | 'full_stove';
export type CookingSpeed = 'beginner' | 'fast';
export type MealSlot =
  | 'Breakfast'
  | 'Lunch'
  | 'Dinner'
  | 'Snack'
  | 'Pre/Post Workout'
  | 'No-Cook';

export type SortOption = 'lowest_checkout' | 'cost_per_protein' | 'lowest_cost' | 'fastest_active';

export type IngredientCategory =
  | 'protein'
  | 'dairy'
  | 'grain'
  | 'veg'
  | 'pantry_staple';

export interface Macros {
  protein: number;
  carbs: number;
  fat: number;
  kcal: number;
}

export interface Ingredient {
  id: string;
  name: string;
  category: IngredientCategory;
  dietTags: DietType[];
  macrosPer100g: Macros;
  defaultPriceInr: number;
  priceUnitGrams: number;
  packSizeGrams: number;
  packLabel: string;
  isPerishable: boolean;
  isPantryStaple: boolean;
  householdUnit: string;
}

export interface RecipeIngredient {
  ingredientId: string;
  rawGrams: number;
  displayMeasure: string;
  optional?: boolean;
}

export interface RecipeSwap {
  fromId: string;
  toId: string;
  toGrams: number;
  note: string;
}

export interface Recipe {
  id: string;
  title: string;
  subtitle: string;
  slots: MealSlot[];
  diet: DietType;
  jainSafe: boolean;
  jainNote?: string;
  minGear: GearLevel;
  requiresFridge: boolean;
  everydayDinner?: boolean;
  airFryer?: { tempC: number; minMinutes: number; maxMinutes: number; source: string };
  activeTimeMin: {
    beginner: number;
    fast: number;
  };
  passiveTimeMin: number;
  vessels: string[];
  ingredients: RecipeIngredient[];
  swaps: RecipeSwap[];
  steps: string[];
}

export interface ComputedIngredient extends RecipeIngredient {
  ingredient: Ingredient;
  macros: Macros;
  costInr: number;
  excludedByPantry: boolean;
  packGrams: number;
  packPriceInr: number;
  unitsToBuy: number;
  checkoutCostInr: number;
  gramsLeftOver: number;
  samplePrice: boolean;
}

export interface ComputedRecipe {
  recipe: Recipe;
  macros: Macros;
  totalCostInr: number;
  effectiveCostInr: number;
  checkoutCostInr: number;
  hasSampleCheckoutPrice: boolean;
  costPerGramProtein: number;
  activeMinutes: number;
  items: ComputedIngredient[];
}

export interface ZeroWasteLoopDay {
  day: number;
  label: string;
  recipeIds: string[];
}

export interface ZeroWasteLoop {
  id: string;
  title: string;
  subtitle: string;
  diet: DietType;
  minGear: GearLevel;
  requiresFridge: boolean;
  sharedPacksNote: string;
  days: ZeroWasteLoopDay[];
}

export interface QuickStaple {
  id: string;
  label: string;
  ingredientId: string;
  rawGrams: number;
}

export interface KitchenProfile {
  diet: DietType;
  gear: GearLevel;
  hasFridge: boolean;
  speed: CookingSpeed;
  dailyBudgetInr: number;
  dailyProteinTargetG: number;
}

export interface DailyLogEntry {
  id: string;
  label: string;
  proteinG: number;
  costInr: number;
  kcal: number;
  timestamp: number;
}
