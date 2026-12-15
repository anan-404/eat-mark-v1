import { Check, Copy, PackageCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useApp } from '../state/AppContext';
import { isDietCompatible, isGearCompatible } from '../utils/filterSort';
import { buildLoopShoppingList, formatWhatsAppList } from '../utils/shoppingList';

export function ZeroWasteLoopView() {
  const {
    state,
    loops,
    recipeMap,
    computedRecipes,
    setSelectedRecipeId,
    setActiveTab,
  } = useApp();

  const fittingLoops = loops.filter((loop) =>
    isGearCompatible(loop.minGear, state.profile.gear) &&
    (!loop.requiresFridge || state.profile.hasFridge) &&
    loop.days.every((day) => day.recipeIds.every((id) => {
      const recipe = recipeMap[id];
      return recipe && isDietCompatible(recipe.diet, recipe.jainSafe, state.profile.diet) &&
        isGearCompatible(recipe.minGear, state.profile.gear) &&
        (!recipe.requiresFridge || state.profile.hasFridge);
    })),
  );
  const [activeLoopId, setActiveLoopId] = useState<string>(() =>
    fittingLoops.find((loop) => loop.diet === state.profile.diet)?.id ?? fittingLoops[0]?.id ?? '');
  const [copied, setCopied] = useState(false);
  const [manualCopy, setManualCopy] = useState(false);
  const activeLoop = fittingLoops.find((loop) => loop.id === activeLoopId) ?? fittingLoops[0];

  const computedMap = useMemo(
    () => Object.fromEntries(computedRecipes.map((c) => [c.recipe.id, c])),
    [computedRecipes]
  );

  const shoppingItems = useMemo(
    () =>
      activeLoop ? buildLoopShoppingList(
        activeLoop,
        recipeMap,
        state.priceOverrides,
        state.ownedPantryIds,
        state.pantryMode,
        state.purchaseUnits,
      ) : [],
    [
      activeLoop,
      recipeMap,
      state.priceOverrides,
      state.ownedPantryIds,
      state.pantryMode,
      state.purchaseUnits,
    ]
  );

  const totalPackCost = shoppingItems
    .filter((i) => !i.excludedByPantry)
    .reduce((sum, i) => sum + i.estimatedPackCostInr, 0);

  if (!activeLoop) return (
    <div className="space-y-3">
      <h1 className="font-display text-xl font-bold">3-Day Zero-Waste Loop</h1>
      <p className="text-sm">No three-day plans match your diet, equipment and fridge settings. Your individual meal matches are still available.</p>
      <button type="button" onClick={() => setActiveTab('explorer')} className="rounded-xl bg-zinc-900 px-4 py-2 text-sm text-white dark:bg-white dark:text-zinc-950">Browse meals</button>
    </div>
  );

  const listText = formatWhatsAppList(activeLoop, shoppingItems);
  const handleCopyWhatsApp = async () => {
    setManualCopy(false);
    try {
      await navigator.clipboard.writeText(listText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      setManualCopy(true);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-xl font-bold tracking-tight text-zinc-950 dark:text-white">
          3-Day Zero-Waste Loop
        </h1>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          A three-day plan that reuses ingredients and estimates the packs you need. Pack sizes and leftovers vary.
        </p>
      </div>

      {/* Loop Selector */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {fittingLoops.map((loop) => {
          const active = loop.id === activeLoop.id;
          return (
            <button
              key={loop.id}
              type="button"
              aria-pressed={active}
              onClick={() => { setActiveLoopId(loop.id); setManualCopy(false); setCopied(false); }}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                  : 'border border-zinc-900/10 bg-white/60 text-zinc-600 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:bg-white/10'
              }`}
            >
              {loop.title}
            </button>
          );
        })}
      </div>

      {/* Pack-Sharing Summary */}
      <div className="rounded-[20px] border border-emerald-500/25 bg-emerald-500/10 p-4 backdrop-blur-md">
        <div className="flex items-start gap-2.5">
          <PackageCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div>
            <div className="text-xs font-semibold text-emerald-950 dark:text-emerald-200">
              {activeLoop.subtitle}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-emerald-900/80 dark:text-emerald-300/80">
              {activeLoop.sharedPacksNote}
              {activeLoop.diet === 'non_veg' && <> <a href="https://www.foodsafety.gov/food-safety-charts/cold-food-storage-charts" className="underline">Safe storage guide</a>.</>}
            </p>
          </div>
        </div>
      </div>

      {/* 3 Days Breakdown */}
      <div className="space-y-3">
        {activeLoop.days.map((day) => (
          <div
            key={day.day}
            className="rounded-[22px] border border-zinc-900/10 bg-white/75 p-4 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.04]"
          >
            <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {day.label}
            </div>
            <div className="mt-2.5 space-y-2">
              {day.recipeIds.map((id, idx) => {
                const c = computedMap[id];
                if (!c) return null;
                return (
                  <button
                    key={`${id}_${idx}`}
                    type="button"
                    onClick={() => setSelectedRecipeId(id)}
                    className="flex w-full items-center justify-between rounded-2xl border border-zinc-900/8 bg-zinc-900/[0.03] px-3.5 py-2.5 text-left transition-colors hover:border-[#ff5a26]/50 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-white/25"
                  >
                    <div>
                      <div className="text-xs font-semibold text-zinc-900 dark:text-white">
                        {c.recipe.title}
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        <span className="num-mono">{c.activeMinutes}m</span> active ·{' '}
                        {c.recipe.vessels.length} vessels
                      </div>
                    </div>
                    <div className="num-mono text-right text-xs">
                      <div className="font-bold text-emerald-600 dark:text-emerald-400">
                        {Math.round(c.macros.protein)}g
                      </div>
                      <div className="text-[#ff5a26]">
                        ₹{Math.round(c.effectiveCostInr)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Consolidated Pack-Level Shopping List */}
      <div className="rounded-[22px] border border-zinc-900/10 bg-white/75 p-4 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.04]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-bold text-zinc-950 dark:text-white">
              Consolidated Pack List
            </h2>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Estimated shop total:{' '}
              <span className="num-mono font-semibold text-[#ff5a26]">
                ₹{Math.round(totalPackCost)}
              </span>{' '}
              (3 days)
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopyWhatsApp}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              copied
                ? 'bg-emerald-500 text-white'
                : 'bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200'
            }`}
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied!' : 'Copy for WhatsApp'}
          </button>
        </div>

        {manualCopy && (
          <label className="mt-3 block text-xs">
            Select and copy this list.
            <textarea readOnly value={listText} rows={7} onFocus={(e) => e.currentTarget.select()} className="mt-1 block w-full rounded-xl border border-current bg-transparent p-2 text-sm" />
          </label>
        )}

        <div className="mt-3 divide-y divide-zinc-900/10 dark:divide-white/10">
          {shoppingItems.map((item) => (
            <div
              key={item.ingredient.id}
              className={`flex items-center justify-between py-2.5 text-xs ${
                item.excludedByPantry ? 'opacity-45' : ''
              }`}
            >
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-medium text-zinc-900 dark:text-white">
                    {item.ingredient.name}
                  </span>
                  {item.ingredient.isPerishable && (
                    <span className="rounded-full bg-[#ff5a26]/15 px-2 py-0.5 text-[10px] font-semibold text-[#ff5a26]">
                      Perishable
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {item.excludedByPantry ? 'On hand: allow' : 'Buy'}{' '}
                  <span className="num-mono font-medium">
                    {item.packsNeeded} × {item.unitGrams} g
                  </span>{' '}
                  · uses <span className="num-mono">{Math.round(item.totalGrams)}g</span>
                  {!item.excludedByPantry && item.samplePrice && ' · sample price'}
                </div>
              </div>

              <div className="num-mono font-semibold text-zinc-800 dark:text-zinc-200">
                {item.excludedByPantry ? 'Owned' : `₹${Math.round(item.estimatedPackCostInr)}`}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
