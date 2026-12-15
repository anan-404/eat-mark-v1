import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { groupPantryMeals, matchRecipe } from '../src/utils/pantryMatch.ts';

const readData = (name) => JSON.parse(readFileSync(new URL(`../src/data/${name}.json`, import.meta.url)));
const dinners = readData('recipes').filter((item) => item.everydayDinner);
const knownIngredients = new Set(readData('ingredients').map(({ id }) => id));

test('ten dinners have valid ingredients, Dinner tags and instructions', () => {
  assert.equal(dinners.length, 10);
  assert.equal(new Set(dinners.map(({ id }) => id)).size, 10);
  for (const dinner of dinners) {
    assert(dinner.slots.includes('Dinner'));
    assert(dinner.ingredients.every(({ ingredientId, rawGrams }) => knownIngredients.has(ingredientId) && rawGrams > 0));
    assert(dinner.steps.length >= 3);
  }
});

test('rice, lauki and masoor make the khichdi with oil and spices', () => {
  const recipe = dinners.find(({ id }) => id === 'dinner_lauki_masoor');
  const owned = new Set(['rice_raw', 'lauki_raw', 'masoor_dal_red', 'cooking_oil', 'basic_spices']);
  assert.equal(matchRecipe(recipe, owned, new Set(['lauki_raw'])).group, 0);
  assert.deepEqual(matchRecipe(recipe, owned, new Set(['lauki_raw'])).priority, ['lauki_raw']);
  owned.delete('lauki_raw');
  owned.add('cauliflower_raw');
  const match = matchRecipe(recipe, owned, new Set(['lauki_raw']));
  assert.equal(match.group, 1);
  assert.deepEqual(match.missing, ['lauki_raw']);
  assert.equal(match.swap?.toId, 'cauliflower_raw');
  assert.deepEqual(match.priority, []);
});

test('missing optional ingredients never block a meal and use-first sorts within groups', () => {
  const item = (id, needed) => ({ id, recipe: { ingredients: needed.map(([ingredientId, optional]) => ({ingredientId, optional})),swaps:[] } });
  const meals = [item('simple',[['dal']]),item('preferred',[['spinach'],['lime',true]]),item('not-ready',[['spinach'],['potato']]),item('not-close',[['onion'],['ginger']])];
  const groups = groupPantryMeals(meals, ['dal','spinach'], ['spinach']);
  assert.deepEqual(groups.map((group) => group.map(({item}) => item.id)), [['preferred','simple'],['not-ready'],['not-close']]);
});
