import ingredientsData from '../data/ingredients.json';
import type {
  ComputedIngredient,
  ComputedRecipe,
  CookingSpeed,
  Ingredient,
  Macros,
  Recipe,
  RecipeSwap,
} from '../types';

export const INGREDIENTS: Ingredient[] = ingredientsData as Ingredient[];

export const INGREDIENT_MAP: Record<string, Ingredient> = Object.fromEntries(
  INGREDIENTS.map((item) => [item.id, item])
);

export function getEffectivePricePerUnit(
  ingredient: Ingredient,
  priceOverrides: Record<string, number>
): number {
  const override = priceOverrides[ingredient.id];
  return typeof override === 'number' && override >= 0
    ? override
    : ingredient.defaultPriceInr;
}

export function computeIngredientAmount(
  ingredient: Ingredient,
  rawGrams: number,
  priceOverrides: Record<string, number>
): { macros: Macros; costInr: number } {
  const factor = rawGrams / 100;
  const unitPrice = getEffectivePricePerUnit(ingredient, priceOverrides);
  const costInr = (rawGrams / ingredient.priceUnitGrams) * unitPrice;

  return {
    macros: {
      protein: ingredient.macrosPer100g.protein * factor,
      carbs: ingredient.macrosPer100g.carbs * factor,
      fat: ingredient.macrosPer100g.fat * factor,
      kcal: ingredient.macrosPer100g.kcal * factor,
    },
    costInr,
  };
}

export interface ComputeRecipeOptions {
  priceOverrides: Record<string, number>;
  ownedPantryIds: string[];
  pantryMode: boolean;
  speed: CookingSpeed;
}

export function computeRecipe(
  recipe: Recipe,
  options: ComputeRecipeOptions
): ComputedRecipe {
  const { priceOverrides, ownedPantryIds, pantryMode, speed } = options;

  let protein = 0;
  let carbs = 0;
  let fat = 0;
  let kcal = 0;
  let totalCostInr = 0;
  let effectiveCostInr = 0;

  const items: ComputedIngredient[] = recipe.ingredients.map((ri) => {
    const ingredient = INGREDIENT_MAP[ri.ingredientId];
    if (!ingredient) {
      throw new Error(`Missing ingredient: ${ri.ingredientId}`);
    }

    const { macros, costInr } = computeIngredientAmount(
      ingredient,
      ri.rawGrams,
      priceOverrides
    );

    const excludedByPantry =
      pantryMode &&
      ingredient.isPantryStaple &&
      ownedPantryIds.includes(ingredient.id);

    protein += macros.protein;
    carbs += macros.carbs;
    fat += macros.fat;
    kcal += macros.kcal;
    totalCostInr += costInr;
    if (!excludedByPantry) {
      effectiveCostInr += costInr;
    }

    return {
      ...ri,
      ingredient,
      macros,
      costInr,
      excludedByPantry,
    };
  });

  const costPerGramProtein = protein > 0 ? effectiveCostInr / protein : 0;

  return {
    recipe,
    macros: { protein, carbs, fat, kcal },
    totalCostInr,
    effectiveCostInr,
    costPerGramProtein,
    activeMinutes: recipe.activeTimeMin[speed],
    items,
  };
}

export function computeSwapDelta(
  recipe: Recipe,
  swap: RecipeSwap,
  priceOverrides: Record<string, number>
): { proteinDeltaG: number; costDeltaInr: number; toName: string; fromName: string } {
  const fromItem = recipe.ingredients.find((i) => i.ingredientId === swap.fromId);
  const fromIng = INGREDIENT_MAP[swap.fromId];
  const toIng = INGREDIENT_MAP[swap.toId];

  if (!fromItem || !fromIng || !toIng) {
    return { proteinDeltaG: 0, costDeltaInr: 0, toName: swap.toId, fromName: swap.fromId };
  }

  const fromCalc = computeIngredientAmount(fromIng, fromItem.rawGrams, priceOverrides);
  const toCalc = computeIngredientAmount(toIng, swap.toGrams, priceOverrides);

  return {
    proteinDeltaG: toCalc.macros.protein - fromCalc.macros.protein,
    costDeltaInr: toCalc.costInr - fromCalc.costInr,
    toName: toIng.name,
    fromName: fromIng.name,
  };
}
