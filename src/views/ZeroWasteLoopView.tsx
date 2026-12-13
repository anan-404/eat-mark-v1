import { Check, Copy, PackageCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useApp } from '../state/AppContext';
import { buildLoopShoppingList, formatWhatsAppList } from '../utils/shoppingList';

export function ZeroWasteLoopView() {
  const {
    state,
    loops,
    recipeMap,
    computedRecipes,
    setSelectedRecipeId,
  } = useApp();

  const defaultLoopId =
    loops.find((l) => l.diet === state.profile.diet)?.id || loops[0]?.id;
  const [activeLoopId, setActiveLoopId] = useState<string>(defaultLoopId);
  const [copied, setCopied] = useState(false);

  const activeLoop = loops.find((l) => l.id === activeLoopId) || loops[0];

  const computedMap = useMemo(
    () => Object.fromEntries(computedRecipes.map((c) => [c.recipe.id, c])),
    [computedRecipes]
  );

  const shoppingItems = useMemo(
    () =>
      buildLoopShoppingList(
        activeLoop,
        recipeMap,
        state.priceOverrides,
        state.ownedPantryIds,
        state.pantryMode
      ),
    [
      activeLoop,
      recipeMap,
      state.priceOverrides,
      state.ownedPantryIds,
      state.pantryMode,
    ]
  );

  const totalPackCost = shoppingItems
    .filter((i) => !i.excludedByPantry)
    .reduce((sum, i) => sum + i.estimatedPackCostInr, 0);

  const handleCopyWhatsApp = async () => {
    const text = formatWhatsAppList(activeLoop, shoppingItems);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-xl font-bold tracking-tight text-zinc-950 dark:text-white">
          3-Day Zero-Waste Loop
        </h1>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Grouped meals that finish the exact same perishable packs in 72 hours so nothing spoils.
        </p>
      </div>

      {/* Loop Selector */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {loops.map((loop) => {
          const active = loop.id === activeLoop.id;
          return (
            <button
              key={loop.id}
              type="button"
              onClick={() => setActiveLoopId(loop.id)}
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
            <p className="mt-1 text-[11px] leading-relaxed text-emerald-900/80 dark:text-emerald-300/80">
              {activeLoop.sharedPacksNote}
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
              Est. pack total:{' '}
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
                  Buy{' '}
                  <span className="num-mono font-medium">
                    {item.packsNeeded}x {item.ingredient.packLabel}
                  </span>{' '}
                  · uses <span className="num-mono">{Math.round(item.totalGrams)}g</span>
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
