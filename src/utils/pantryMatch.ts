import type { Recipe } from '../types';

export const matchGroupLabels = {
  0: 'Cook now',
  1: 'Missing one ingredient',
  2: 'Needs more ingredients',
} as const;

export function matchRecipe(recipe: Pick<Recipe, 'ingredients' | 'swaps'>, owned: ReadonlySet<string>, useFirst: ReadonlySet<string>) {
  const missing = [...new Set(recipe.ingredients.filter((item) => !item.optional && !owned.has(item.ingredientId)).map((item) => item.ingredientId))];
  const priority = [...new Set(recipe.ingredients.filter((item) => owned.has(item.ingredientId) && useFirst.has(item.ingredientId)).map((item) => item.ingredientId))];
  const group = missing.length === 0 ? 0 : missing.length === 1 ? 1 : 2;
  const swap = group === 1 ? recipe.swaps.find((item) => item.fromId === missing[0] && owned.has(item.toId)) : undefined;
  return { missing, priority, group, swap } as const;
}

export type PantryMatch = ReturnType<typeof matchRecipe>;

export function groupPantryMeals<T extends { recipe: Pick<Recipe, 'ingredients' | 'swaps'> }>(items: readonly T[], ownedIds: readonly string[], useFirstIds: readonly string[]) {
  const owned = new Set(ownedIds);
  const useFirst = new Set(useFirstIds);
  const groups: { item: T; match: PantryMatch }[][] = [[], [], []];
  for (const item of items) {
    const match = matchRecipe(item.recipe, owned, useFirst);
    groups[match.group].push({ item, match });
  }
  return groups.map((group) => group.sort((a, b) => a.match.missing.length - b.match.missing.length || b.match.priority.length - a.match.priority.length));
}
