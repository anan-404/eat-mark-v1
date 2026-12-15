import type { Ingredient, Recipe, ZeroWasteLoop } from '../types';
import { costForQuantity, resolvePurchaseUnit, type PurchaseUnits } from './groceryCost';
import { INGREDIENT_MAP } from './nutritionMath';

export interface ConsolidatedGroceryItem {
  ingredient: Ingredient;
  totalGrams: number;
  packsNeeded: number;
  estimatedPackCostInr: number;
  unitGrams: number;
  samplePrice: boolean;
  excludedByPantry: boolean;
}

export function buildLoopShoppingList(
  loop: ZeroWasteLoop,
  recipeMap: Record<string, Recipe>,
  priceOverrides: Record<string, number>,
  ownedPantryIds: string[],
  pantryMode: boolean,
  purchaseUnits: PurchaseUnits = {},
): ConsolidatedGroceryItem[] {
  const totals: Record<string, number> = {};

  for (const day of loop.days) {
    for (const recipeId of day.recipeIds) {
      const recipe = recipeMap[recipeId];
      if (!recipe) continue;
      for (const ri of recipe.ingredients) {
        if (ri.optional) continue;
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
          ownedPantryIds.includes(ingredient.id);

      const pack = resolvePurchaseUnit(ingredient, priceOverrides, purchaseUnits);
      const { unitsToBuy: packsNeeded, checkoutCostInr } = costForQuantity(totalGrams, pack);
      return {
        ingredient,
        totalGrams,
        packsNeeded,
        estimatedPackCostInr: checkoutCostInr,
        unitGrams: pack.grams,
        samplePrice: pack.sample,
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
      return `• ${item.ingredient.name}: buy ${item.packsNeeded} × ${item.unitGrams}g (uses ${Math.round(item.totalGrams)}g) — ₹${Math.round(item.estimatedPackCostInr)}${item.samplePrice ? ' (sample price)' : ''}`;
    }),
    '',
    `Estimated shop total: ~₹${Math.round(totalCost)}`,
  ];

  return lines.join('\n');
}
