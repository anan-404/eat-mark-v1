import type { Ingredient } from '../types';

export interface PurchaseUnit {
  grams: number;
  priceInr: number;
}
export type PurchaseUnits = Record<string, PurchaseUnit>;

export function isPurchaseUnit(input: unknown): input is PurchaseUnit {
  if (!input || typeof input !== 'object') return false;
  const { grams, priceInr } = input as Partial<PurchaseUnit>;
  return typeof grams === 'number' && Number.isFinite(grams) && grams > 0 && grams <= 100000 &&
    typeof priceInr === 'number' && Number.isFinite(priceInr) && priceInr >= 0 && priceInr <= 100000;
}

export function resolvePurchaseUnit(ingredient: Ingredient, legacyPrices: Record<string, number>, purchaseUnits: PurchaseUnits = {}) {
  const saved = purchaseUnits[ingredient.id];
  if (isPurchaseUnit(saved)) return { ...saved, sample: false };
  const earlier = legacyPrices[ingredient.id];
  const legacy = typeof earlier === 'number' && Number.isFinite(earlier) && earlier >= 0;
  return {
    grams: ingredient.packSizeGrams,
    priceInr: (legacy ? earlier : ingredient.defaultPriceInr) * ingredient.packSizeGrams / ingredient.priceUnitGrams,
    // A legacy price used the old reference quantity and did not confirm a buyable pack.
    sample: true,
  };
}

export function costForQuantity(gramsUsed: number, unit: PurchaseUnit) {
  const unitsToBuy = gramsUsed > 0 ? Math.ceil(gramsUsed / unit.grams) : 0;
  return {
    portionCostInr: Math.round(gramsUsed / unit.grams * unit.priceInr * 100) / 100,
    unitsToBuy,
    checkoutCostInr: Math.round(unitsToBuy * unit.priceInr * 100) / 100,
    gramsLeftOver: Math.max(0, unitsToBuy * unit.grams - gramsUsed),
  };
}
