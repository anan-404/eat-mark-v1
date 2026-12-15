import { Check, RotateCcw, Search } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../state/AppContext';
import { resolvePurchaseUnit } from '../utils/groceryCost';
import { ingredientMatches } from '../utils/ingredientSearch';
import { INGREDIENTS } from '../utils/nutritionMath';
import type { Ingredient } from '../types';

const rupees = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });
const field = 'mt-1.5 w-full rounded-lg border border-zinc-900/15 bg-white px-2.5 py-2 text-base dark:border-white/15 dark:bg-zinc-950';

function ShopPrice({ item }: { item: Ingredient }) {
  const { state, setPurchaseUnit, toggleOwnedPantry } = useApp();
  const unit = resolvePurchaseUnit(item, state.priceOverrides, state.purchaseUnits);
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const owned = state.ownedPantryIds.includes(item.id);

  return (
    <div className="py-3">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="break-words text-sm font-semibold">{item.name}</h3>
          <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">
            {unit.grams} g for ₹{rupees.format(unit.priceInr)} · {unit.sample ? 'Sample price' : 'Your shop price'}
          </p>
        </div>
        <button type="button" onClick={() => { setEditing(!editing); setSaved(false); }} aria-expanded={editing}
          aria-label={`Edit buy amount and price for ${item.name}`} className="shrink-0 rounded-lg border border-current px-2.5 py-2 text-xs font-semibold">
          {editing ? 'Close' : 'Edit'}
        </button>
      </div>
      {editing && (
        <form className="mt-3 space-y-3" onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          setPurchaseUnit(item.id, { grams: Number(form.get('grams')), priceInr: Number(form.get('price')) });
          setEditing(false);
          setSaved(true);
        }}>
          <div className="grid grid-cols-2 gap-2">
            <label className="text-xs font-medium">Buyable amount (g)
              <input type="number" name="grams" min="1" max="100000" required defaultValue={unit.grams} className={field} />
            </label>
            <label className="text-xs font-medium">Price for that amount (₹)
              <input type="number" name="price" min="0" max="100000" step=".01" required defaultValue={Number(unit.priceInr.toFixed(2))} className={field} />
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="submit" className="rounded-xl bg-emerald-800 px-3 py-2 text-sm font-semibold text-white dark:bg-emerald-200 dark:text-emerald-950">Save shop price</button>
            <button type="button" onClick={() => { setPurchaseUnit(item.id, null); setEditing(false); }} className="rounded-lg px-2 py-2 text-xs underline">Use sample</button>
          </div>
        </form>
      )}
      {saved && <p role="status" className="mt-1 text-xs font-semibold text-emerald-800 dark:text-emerald-200">Shop price saved</p>}
      <button type="button" aria-pressed={owned} onClick={() => toggleOwnedPantry(item.id)}
        aria-label={`${item.name} on hand`} className="mt-1.5 inline-flex items-center gap-1 rounded-lg px-1.5 py-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
        {owned && <Check aria-hidden="true" className="h-3.5 w-3.5" />}{owned ? 'On hand' : '+ Mark on hand'}
      </button>
    </div>
  );
}

export function PantryPricesView() {
  const { state, setPantryMode, resetAllPrices } = useApp();
  const [query, setQuery] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const items = INGREDIENTS.filter((item) => ingredientMatches(item.id, item.name, query));
  const hasOverrides = Object.keys(state.purchaseUnits).length > 0 || Object.keys(state.priceOverrides).length > 0;
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-xl font-bold">Pantry &amp; shop prices</h1>
        <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">Enter the quantity your shop will sell and the total price for it. For loose items, use the amount you can actually ask for, such as 250 g. Sample prices are for trying the app, not today’s market prices.</p>
      </div>
      <button type="button" role="switch" aria-checked={state.pantryMode}
        onClick={() => setPantryMode(!state.pantryMode)}
        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-emerald-600/35 bg-white/70 p-3 text-left dark:bg-emerald-950/30">
        <span><span className="block text-sm font-semibold">Exclude on-hand items from shopping</span>
        <span className="block text-xs text-zinc-600 dark:text-zinc-400">Check that you have enough. Portion values still include these items.</span></span>
        <span aria-hidden="true" className="text-xs font-semibold">{state.pantryMode ? 'On' : 'Off'}</span>
      </button>
      <section aria-labelledby="shop-prices-heading">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h2 id="shop-prices-heading" className="font-display text-base font-bold">Your local shop</h2>
          {hasOverrides && !confirmReset && <button type="button" onClick={() => setConfirmReset(true)} className="inline-flex shrink-0 items-center gap-1 text-xs underline"><RotateCcw aria-hidden="true" className="h-3.5 w-3.5" /> Reset prices</button>}
        </div>
        {confirmReset && <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
          <span>Clear the prices you entered?</span>
          <button type="button" onClick={() => { resetAllPrices(); setConfirmReset(false); }} className="rounded-lg bg-red-700 px-2 py-1.5 text-white">Clear entered prices</button>
          <button type="button" onClick={() => setConfirmReset(false)} className="min-h-8 px-2 underline">Cancel</button>
        </div>}
        <label className="mb-2 flex items-center gap-2 rounded-xl border border-zinc-900/15 bg-white px-3 dark:border-white/15 dark:bg-zinc-950">
          <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-zinc-500" />
          <span className="sr-only">Search shop ingredients</span>
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search chicken keema, rice…" className="min-w-0 flex-1 bg-transparent py-2.5 text-base" />
        </label>
        <div className="divide-y divide-zinc-900/10 rounded-2xl border border-zinc-900/10 bg-white/70 px-3 dark:divide-white/10 dark:border-white/10 dark:bg-white/5">
          {items.map((item) => <ShopPrice key={item.id} item={item} />)}
          {!items.length && <p className="py-3 text-sm">No ingredients found. Try a shorter name.</p>}
        </div>
      </section>
    </div>
  );
}
