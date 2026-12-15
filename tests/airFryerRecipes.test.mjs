import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { filterAndSortRecipes } from '../src/utils/filterSort.ts';

const readData = (name) => JSON.parse(readFileSync(new URL(`../src/data/${name}.json`, import.meta.url)));
const recipes = readData('recipes');
const ingredientIds = new Set(readData('ingredients').map(({ id }) => id));
const fryer = recipes.filter(({ airFryer }) => airFryer);
const computeStubs = recipes.map((recipe) => ({ recipe, activeMinutes: recipe.activeTimeMin.fast, costPerGramProtein: 1, effectiveCostInr: 20 }));
const profile = { diet: 'veg', gear: 'induction', hasFridge: true };

test('five low-oil recipes have complete ingredient and cooking records', () => {
  assert.equal(fryer.length, 5);
  for (const recipe of fryer) {
    assert(recipe.ingredients.every(({ ingredientId, rawGrams }) => ingredientIds.has(ingredientId) && rawGrams > 0));
    assert(recipe.ingredients.filter(({ ingredientId }) => ingredientId === 'cooking_oil')
      .reduce((sum, item) => sum + item.rawGrams, 0) <= 4);
    const { tempC, minMinutes, maxMinutes, source } = recipe.airFryer;
    assert(tempC >= 170 && tempC <= 200 && maxMinutes >= minMinutes && minMinutes > 0);
    assert(source.startsWith('https://'));
    assert(recipe.steps.every((step) => step.length > 20));
  }
});

test('air fryer is opt-in and can use the collection even with no stove', () => {
  assert(filterAndSortRecipes(computeStubs, profile, 'All', 'lowest_cost').every(({ recipe }) => !recipe.airFryer));
  assert.deepEqual(
    filterAndSortRecipes(computeStubs, { ...profile, gear: 'no_cook' }, 'All', 'lowest_cost', true).map(({ recipe }) => recipe.id),
    fryer.map(({ id }) => id)
  );
});

test('air fryer selection still respects slots, Jain diets and no-fridge profiles', () => {
  const entries = filterAndSortRecipes(computeStubs, { ...profile, diet: 'jain', hasFridge: false }, 'Tiffin', 'lowest_cost', true);
  assert.deepEqual(entries.map(({ recipe }) => recipe.id), ['air_kurkuri_bhindi', 'air_achari_gobi', 'air_masala_chana']);
});
