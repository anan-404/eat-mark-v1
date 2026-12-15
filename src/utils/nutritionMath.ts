import ingredientsData from '../data/ingredients.json';
import { costForQuantity, resolvePurchaseUnit, type PurchaseUnits } from './groceryCost';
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

export function computeIngredientAmount(
  ingredient: Ingredient,
  rawGrams: number,
  priceOverrides: Record<string, number>,
  purchaseUnits: PurchaseUnits = {},
): { macros: Macros; costInr: number } {
  const factor = rawGrams / 100;
  const unit = resolvePurchaseUnit(ingredient, priceOverrides, purchaseUnits);
  const costInr = costForQuantity(rawGrams, unit).portionCostInr;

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
  purchaseUnits?: PurchaseUnits;
  ownedPantryIds: string[];
  pantryMode: boolean;
  speed: CookingSpeed;
}

export function computeRecipe(
  recipe: Recipe,
  options: ComputeRecipeOptions
): ComputedRecipe {
  const { priceOverrides, purchaseUnits, ownedPantryIds, pantryMode, speed } = options;

  let protein = 0;
  let carbs = 0;
  let fat = 0;
  let kcal = 0;
  let totalCostInr = 0;
  let effectiveCostInr = 0;
  let checkoutCostInr = 0;
  let hasSampleCheckoutPrice = false;

  const items: ComputedIngredient[] = recipe.ingredients.map((ri) => {
    const ingredient = INGREDIENT_MAP[ri.ingredientId];
    if (!ingredient) {
      throw new Error(`Missing ingredient: ${ri.ingredientId}`);
    }

    const { macros, costInr } = computeIngredientAmount(
      ingredient,
      ri.rawGrams,
      priceOverrides, purchaseUnits
    );

    const excludedByPantry =
      pantryMode &&
      ownedPantryIds.includes(ingredient.id);

    const pack = resolvePurchaseUnit(ingredient, priceOverrides, purchaseUnits);
    const buying = costForQuantity(ri.rawGrams, pack);
    if (!ri.optional) {
      protein += macros.protein;
      carbs += macros.carbs;
      fat += macros.fat;
      kcal += macros.kcal;
      totalCostInr += costInr;
      if (!excludedByPantry) {
        effectiveCostInr += costInr;
        checkoutCostInr += buying.checkoutCostInr;
        hasSampleCheckoutPrice ||= pack.sample;
      }
    }

    return {
      ...ri,
      ingredient,
      macros,
      costInr,
      excludedByPantry,
      packGrams: pack.grams,
      packPriceInr: pack.priceInr,
      unitsToBuy: buying.unitsToBuy,
      checkoutCostInr: buying.checkoutCostInr,
      gramsLeftOver: buying.gramsLeftOver,
      samplePrice: pack.sample,
    };
  });

  const costPerGramProtein = protein > 0 ? effectiveCostInr / protein : 0;

  return {
    recipe,
    macros: { protein, carbs, fat, kcal },
    totalCostInr,
    effectiveCostInr,
    checkoutCostInr,
    hasSampleCheckoutPrice,
    costPerGramProtein,
    activeMinutes: recipe.activeTimeMin[speed],
    items,
  };
}

export function computeSwapDelta(
  recipe: Recipe,
  swap: RecipeSwap,
  priceOverrides: Record<string, number>,
  purchaseUnits: PurchaseUnits = {},
): { proteinDeltaG: number; costDeltaInr: number; toName: string; fromName: string } {
  const fromItem = recipe.ingredients.find((i) => i.ingredientId === swap.fromId);
  const fromIng = INGREDIENT_MAP[swap.fromId];
  const toIng = INGREDIENT_MAP[swap.toId];

  if (!fromItem || !fromIng || !toIng) {
    return { proteinDeltaG: 0, costDeltaInr: 0, toName: swap.toId, fromName: swap.fromId };
  }

  const fromCalc = computeIngredientAmount(fromIng, fromItem.rawGrams, priceOverrides, purchaseUnits);
  const toCalc = computeIngredientAmount(toIng, swap.toGrams, priceOverrides, purchaseUnits);

  return {
    proteinDeltaG: toCalc.macros.protein - fromCalc.macros.protein,
    costDeltaInr: toCalc.costInr - fromCalc.costInr,
    toName: toIng.name,
    fromName: fromIng.name,
  };
}
