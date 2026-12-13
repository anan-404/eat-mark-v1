import type { Ingredient, Recipe, ZeroWasteLoop } from '../types';
import { getEffectivePricePerUnit, INGREDIENT_MAP } from './nutritionMath';

export interface ConsolidatedGroceryItem {
  ingredient: Ingredient;
  totalGrams: number;
  packsNeeded: number;
  estimatedPackCostInr: number;
  excludedByPantry: boolean;
}

export function buildLoopShoppingList(
  loop: ZeroWasteLoop,
  recipeMap: Record<string, Recipe>,
  priceOverrides: Record<string, number>,
  ownedPantryIds: string[],
  pantryMode: boolean
): ConsolidatedGroceryItem[] {
  const totals: Record<string, number> = {};

  for (const day of loop.days) {
    for (const recipeId of day.recipeIds) {
      const recipe = recipeMap[recipeId];
      if (!recipe) continue;
      for (const ri of recipe.ingredients) {
        totals[ri.ingredientId] = (totals[ri.ingredientId] || 0) + ri.rawGrams;
      }
    }
  }

  const items: ConsolidatedGroceryItem[] = Object.entries(totals)
    .map(([ingredientId, totalGrams]) => {
      const ingredient = INGREDIENT_MAP[ingredientId];
      if (!ingredient) return null;

      const excludedByPantry =
        pantryMode &&
        ingredient.isPantryStaple &&
        ownedPantryIds.includes(ingredient.id);

      const packsNeeded = Math.max(
        1,
        Math.ceil(totalGrams / ingredient.packSizeGrams)
      );
      const unitPrice = getEffectivePricePerUnit(ingredient, priceOverrides);
      const packPrice =
        (ingredient.packSizeGrams / ingredient.priceUnitGrams) * unitPrice;

      return {
        ingredient,
        totalGrams,
        packsNeeded,
        estimatedPackCostInr: packsNeeded * packPrice,
        excludedByPantry,
      };
    })
    .filter((x): x is ConsolidatedGroceryItem => x !== null);

  return items.sort((a, b) => {
    if (a.ingredient.isPerishable !== b.ingredient.isPerishable) {
      return a.ingredient.isPerishable ? -1 : 1;
    }
    return a.ingredient.name.localeCompare(b.ingredient.name);
  });
}

export function formatWhatsAppList(
  loop: ZeroWasteLoop,
  items: ConsolidatedGroceryItem[]
): string {
  const activeItems = items.filter((i) => !i.excludedByPantry);
  const totalCost = activeItems.reduce(
    (sum, i) => sum + i.estimatedPackCostInr,
    0
  );

  const lines = [
    `*${loop.title} — 3-Day Shopping List*`,
    '',
    ...activeItems.map((item) => {
      const packText =
        item.packsNeeded > 1
          ? `${item.packsNeeded}x ${item.ingredient.packLabel}`
          : item.ingredient.packLabel;
      return `• ${item.ingredient.name}: ${packText} (uses ${Math.round(item.totalGrams)}g) — ~₹${Math.round(item.estimatedPackCostInr)}`;
    }),
    '',
    `Estimated Pack Total: ~₹${Math.round(totalCost)}`,
  ];

  return lines.join('\n');
}
