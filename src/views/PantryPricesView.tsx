import { RotateCcw } from 'lucide-react';
import { useApp } from '../state/AppContext';
import { getEffectivePricePerUnit, INGREDIENTS } from '../utils/nutritionMath';

export function PantryPricesView() {
  const {
    state,
    toggleOwnedPantry,
    setPriceOverride,
    resetAllPrices,
  } = useApp();

  const pantryStaples = INGREDIENTS.filter((i) => i.isPantryStaple);
  const marketItems = INGREDIENTS.filter((i) => !i.isPantryStaple);
  const hasOverrides = Object.keys(state.priceOverrides).length > 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-xl font-bold tracking-tight text-zinc-950 dark:text-white">
          Pantry &amp; Local City Prices
        </h1>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Check off staples you already own and adjust local prices — every meal and shopping list updates live.
        </p>
      </div>

      {/* Pantry Staples */}
      <section className="space-y-2">
        <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Pantry Staples You Already Own
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {pantryStaples.map((item) => {
            const owned = state.ownedPantryIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleOwnedPantry(item.id)}
                className={`flex items-center justify-between rounded-[18px] border p-3.5 text-left text-xs transition-all ${
                  owned
                    ? 'border-emerald-500/40 bg-emerald-500/12'
                    : 'border-zinc-900/10 bg-white/70 dark:border-white/10 dark:bg-white/[0.04]'
                }`}
              >
                <div>
                  <div className="font-semibold text-zinc-950 dark:text-white">
                    {item.name}
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    {item.packLabel}
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                    owned
                      ? 'bg-emerald-500 text-white'
                      : 'bg-zinc-900/10 text-zinc-600 dark:bg-white/10 dark:text-zinc-400'
                  }`}
                >
                  {owned ? 'Owned' : 'Need'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* City Price Overrides */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Local City Prices (₹)
          </h2>
          {hasOverrides && (
            <button
              type="button"
              onClick={resetAllPrices}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#ff5a26] hover:underline"
            >
              <RotateCcw className="h-3 w-3" />
              Reset defaults
            </button>
          )}
        </div>

        <div className="divide-y divide-zinc-900/10 rounded-[22px] border border-zinc-900/10 bg-white/75 dark:divide-white/10 dark:border-white/10 dark:bg-white/[0.04]">
          {marketItems.map((item) => {
            const currentPrice = getEffectivePricePerUnit(item, state.priceOverrides);
            const isModified = typeof state.priceOverrides[item.id] === 'number';
            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="truncate font-medium text-zinc-950 dark:text-white">
                    {item.name}
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    per <span className="num-mono">{item.priceUnitGrams}g</span> ·{' '}
                    {item.macrosPer100g.protein}g P/100g
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="num-mono text-zinc-500">₹</span>
                  <input
                    type="number"
                    min={0}
                    step={5}
                    aria-label={`Price for ${item.name}`}
                    value={currentPrice}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === '') {
                        setPriceOverride(item.id, null);
                      } else {
                        setPriceOverride(item.id, Number(val));
                      }
                    }}
                    className={`num-mono w-20 rounded-xl border px-2.5 py-1 text-right text-xs font-semibold focus:border-[#ff5a26] focus:outline-none ${
                      isModified
                        ? 'border-[#ff5a26]/60 bg-[#ff5a26]/10 text-[#ff5a26] dark:text-orange-300'
                        : 'border-zinc-900/10 bg-white text-zinc-900 dark:border-white/10 dark:bg-white/5 dark:text-white'
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
