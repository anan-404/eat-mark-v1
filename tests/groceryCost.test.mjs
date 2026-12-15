import assert from 'node:assert/strict';
import test from 'node:test';
import { costForQuantity, isPurchaseUnit, resolvePurchaseUnit } from '../src/utils/groceryCost.ts';
import { ingredientMatches } from '../src/utils/ingredientSearch.ts';

const keema = { id:'chicken_keema', priceUnitGrams:500, defaultPriceInr:210, packSizeGrams:500 };

test('120 g costs ₹50.40 as a portion, not at the till', () => {
  const pack = resolvePurchaseUnit(keema, {});
  assert.equal(pack.sample, true);
  const estimate = costForQuantity(120, pack);
  assert.equal(estimate.portionCostInr, 50.4);
  assert.equal(estimate.checkoutCostInr, 210);
  assert.equal(estimate.gramsLeftOver, 380);
});

test('real buying unit changes checkout and extra amount, never prorates the checkout', () => {
  const unit = resolvePurchaseUnit(keema, {}, {chicken_keema:{grams:250,priceInr:115}});
  assert.equal(unit.sample, false);
  assert.deepEqual(costForQuantity(120,unit),{portionCostInr:55.2,unitsToBuy:1,checkoutCostInr:115,gramsLeftOver:130});
  assert.equal(costForQuantity(255,unit).checkoutCostInr,230);
  assert.equal(costForQuantity(0,unit).checkoutCostInr,0);
  assert.equal(costForQuantity(500,unit).unitsToBuy,2);
  assert.equal(isPurchaseUnit({grams:0,priceInr:10}),false);
});

test('cached legacy prices stay sample and are scaled against the old unit', () => {
  const unit = resolvePurchaseUnit({...keema, priceUnitGrams:1000}, {chicken_keema:440});
  assert.deepEqual(unit,{grams:500,priceInr:220,sample:true});
});

test('pantry search recognizes everyday Indian ingredient names', () => {
  assert(ingredientMatches('lauki_raw','Lauki (bottle gourd)','doodhi'));
  assert(ingredientMatches('rice_raw','White rice','chawal'));
  assert(ingredientMatches('masoor_dal_red','Masoor Dal','masoor daal'));
  assert(!ingredientMatches('chicken_keema','Chicken Keema','palak'));
});
