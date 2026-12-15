import { ArrowLeft, ArrowRight, ArrowRightLeft, Check, ChevronLeft, Clock, UtensilsCrossed } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../state/AppContext';
import { computeSwapDelta } from '../utils/nutritionMath';

export function TruthCardView() {
  const {
    state,
    selectedRecipeId,
    setSelectedRecipeId,
    setActiveTab,
    computedRecipes,
    logMeal,
  } = useApp();

  const [loggedRecipeId, setLoggedRecipeId] = useState<string | null>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const open = Boolean(selectedRecipeId);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus({ preventScroll: true });
    };
  }, [open]);

  if (!selectedRecipeId) return null;

  const currentIdx = computedRecipes.findIndex((c) => c.recipe.id === selectedRecipeId);
  const computed = currentIdx >= 0 ? computedRecipes[currentIdx] : null;
  if (!computed) return null;

  const { recipe, macros, totalCostInr, checkoutCostInr, hasSampleCheckoutPrice, activeMinutes, items } = computed;

  const justLogged = loggedRecipeId === recipe.id;
  const oil = items.find((item) => item.ingredientId === 'cooking_oil');
  const recipeGroup = computedRecipes.filter((item) => Boolean(item.recipe.airFryer) === Boolean(recipe.airFryer));
  const groupIndex = recipeGroup.findIndex((item) => item.recipe.id === recipe.id);
  const rupees = (value: number) => value.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  const shoppingItems = items.filter((item) => !item.optional && !item.excludedByPantry);
  const handleLog = () => {
    logMeal(computed);
    setLoggedRecipeId(recipe.id);
    setTimeout(() => setLoggedRecipeId((last) => last === recipe.id ? null : last), 1400);
  };

  const cycleRecipe = (dir: -1 | 1) => {
    if (recipeGroup.length <= 1) return;
    const nextIdx = (groupIndex + dir + recipeGroup.length) % recipeGroup.length;
    setSelectedRecipeId(recipeGroup[nextIdx].recipe.id);
  };

  return (
    <div
      ref={surfaceRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="truth-card-title"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.stopPropagation();
          setSelectedRecipeId(null);
        } else if (event.key === 'Tab') {
          const items = surfaceRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]');
          if (!items?.length) return;
          const first = items[0], last = items[items.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault(); last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault(); first.focus();
          }
        }
      }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-end sm:justify-center bg-black/75 p-2 sm:p-4 backdrop-blur-md"
      onClick={() => setSelectedRecipeId(null)}
    >
      {/* Top Floating Chrome Bar (matches reference top header) */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="mb-2.5 flex w-full max-w-xl items-center justify-between px-1"
      >
        <button
          type="button"
          onClick={() => setSelectedRecipeId(null)}
          ref={closeRef}
          aria-label="Close Truth Card"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/20"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <span className="num-mono text-xs font-medium text-white/80">
          @{recipe.diet}_eat_v1
        </span>

        <button
          type="button"
          onClick={handleLog}
          className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
            justLogged
              ? 'bg-emerald-500 text-white'
              : 'bg-white text-zinc-950 hover:bg-zinc-200'
          }`}
        >
          {justLogged && <Check className="h-3.5 w-3.5" />}
          {justLogged ? 'Logged' : 'Made This'}
        </button>
      </div>

      {/* Smoked-Glass Sheet */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[calc(100dvh-5rem)] sm:max-h-[84dvh] w-full max-w-xl overflow-y-auto rounded-[28px] border border-white/15 bg-gradient-to-b from-zinc-800/80 via-zinc-950/95 to-[#0a0a0d] p-5 text-white shadow-[0_28px_80px_rgba(0,0,0,0.75)] backdrop-blur-2xl"
      >
        {/* Drag Handle */}
        <div aria-hidden="true" className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/30" />

        {/* Title + Subtitle */}
        <h2 id="truth-card-title" className="font-display text-2xl sm:text-3xl font-bold leading-tight tracking-tight text-white">
          {recipe.title}
        </h2>
        <div className="mt-1 text-xs font-medium text-white/55">
          {recipe.slots.join(' · ')}
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-white/75">
          {recipe.subtitle}
        </p>

        {recipe.airFryer && (
          <section aria-label="Air fryer settings" className="mt-4 rounded-2xl border border-amber-300/25 bg-amber-300/10 p-3 text-sm">
            <p className="font-semibold text-amber-200">
              {recipe.airFryer.tempC}°C · {recipe.airFryer.minMinutes}–{recipe.airFryer.maxMinutes} min
              {oil && ` · ${oil.displayMeasure} added oil`}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-white/75">Amounts and estimates are for the whole recipe. Start checking at the shorter time because air fryers vary.</p>
            <a href={recipe.airFryer.source} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-xs text-amber-200 underline underline-offset-2">Cooking reference</a>
          </section>
        )}

        {/* 3 Clean Stat Columns (no box borders) */}
        <div className="mt-5 grid grid-cols-3 gap-4 border-y border-white/10 py-3.5">
          <div>
            <div className="num-mono text-xl font-bold text-white">
              {Math.round(macros.protein)}g
            </div>
            <div className="text-[11px] text-white/55">Protein</div>
          </div>
          <div>
            <div className="num-mono text-xl font-bold text-white">
              {Math.round(macros.kcal)}
            </div>
            <div className="text-[11px] text-white/55">Calories</div>
          </div>
          <div>
            <div className="num-mono text-xl font-bold text-[#ff5a26]">
              ₹{rupees(checkoutCostInr)}
            </div>
            <div className="text-[11px] text-white/55">
              Estimated shop total
            </div>
          </div>
        </div>

        <section aria-label="Grocery cost breakdown" className="mt-4 rounded-2xl border border-white/15 bg-white/5 p-3">
          <div className="flex flex-wrap justify-between gap-2">
            <h3 className="font-semibold">What you’ll buy</h3>
            <p className="text-xs text-white/75">Portion value: ₹{rupees(totalCostInr)}</p>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-white/75">
            Portion value is what the recipe uses, including what you own. Shop total is what you pay for buyable units you still need. Optional items aren’t included.
          </p>
          {hasSampleCheckoutPrice && <p className="mt-2 text-xs text-amber-200">Some prices are samples. Enter your local buy size and price before budgeting.</p>}
          {shoppingItems.length ? (
            <ul className="mt-2 divide-y divide-white/10">
              {shoppingItems.map((item) => (
                <li key={item.ingredientId} className="flex items-start justify-between gap-3 py-2 text-xs">
                  <div>
                    <p className="font-medium">{item.ingredient.name}</p>
                    <p className="text-white/70">Buy {item.unitsToBuy} × {item.packGrams} g · Use {item.rawGrams} g · {rupees(item.gramsLeftOver)} g left</p>
                    <p className="text-white/55">₹{rupees(item.packPriceInr)} per {item.packGrams} g{item.samplePrice ? ' · sample' : ''}</p>
                  </div>
                  <span className="shrink-0 font-semibold">₹{rupees(item.checkoutCostInr)}</span>
                </li>
              ))}
            </ul>
          ) : <p className="mt-2 text-sm text-emerald-200">Nothing to buy if you have enough of the items marked on hand.</p>}
          <button type="button" onClick={() => { setSelectedRecipeId(null); setActiveTab('pantry'); }} className="mt-1 inline-flex min-h-9 items-center text-xs font-semibold underline">Edit local shop prices</button>
        </section>

        {/* Compact Dark Tag Pills */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/8 px-2.5 py-1 text-[11px] text-white/80">
            <Clock className="h-3 w-3 text-[#ff5a26]" />
            <span className="num-mono">{activeMinutes}m</span> active
            {recipe.passiveTimeMin > 0 && (
              <span className="text-white/50">+{recipe.passiveTimeMin}m wait</span>
            )}
          </span>
          {recipe.vessels.map((v) => (
            <span
              key={v}
              className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/8 px-2.5 py-1 text-[11px] text-white/75"
            >
              <UtensilsCrossed className="h-2.5 w-2.5 text-white/50" />
              {v}
            </span>
          ))}
        </div>

        {/* Horizontal Rounded-Square Ingredient Strip */}
        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between text-[11px] text-white/55">
            <span className="uppercase tracking-wider">{recipe.airFryer ? 'Ingredients' : 'Raw Ingredients'} ({items.length})</span>
            {state.pantryMode && (
              <span className="text-emerald-400">Pantry Mode ON</span>
            )}
          </div>
          <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
            {items.map((item) => (
              <div
                key={item.ingredientId}
                className="flex w-28 shrink-0 flex-col justify-between rounded-2xl border border-white/12 bg-white/[0.06] p-2.5"
              >
                <div className="line-clamp-2 text-xs font-semibold leading-snug text-white">
                  {item.ingredient.name}{item.optional ? ' (optional)' : ''}
                </div>
                <div className="mt-2 space-y-0.5">
                  <div className="num-mono text-[11px] text-white/60">
                    {item.rawGrams}g · {item.displayMeasure}
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="num-mono font-semibold text-emerald-400">
                      {item.macros.protein.toFixed(0)}g P
                    </span>
                    <span className="num-mono text-white/75">
                      {item.excludedByPantry ? (
                        <span className="line-through text-white/40">₹{Math.round(item.costInr)}</span>
                      ) : (
                        `₹${item.costInr.toFixed(0)}`
                      )}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Circular Prev / Next Recipe Switcher */}
        {recipeGroup.length > 1 && (
          <div className="mt-4 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => cycleRecipe(-1)}
              aria-label="Previous recipe"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => cycleRecipe(1)}
              aria-label="Next recipe"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-zinc-950 transition-colors hover:bg-zinc-200"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Jain Adaptation / Smart Swaps Note */}
        {state.profile.diet === 'jain' && recipe.jainNote && (
          <div className="mt-4 rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-3 text-xs text-emerald-200">
            <span className="font-semibold text-emerald-300">Jain adaptation:</span> {recipe.jainNote}
          </div>
        )}

        {recipe.swaps.length > 0 && (
          <div className="mt-4 space-y-2 border-t border-white/10 pt-4">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/55">
              <ArrowRightLeft className="h-3 w-3 text-[#ff5a26]" />
              Smart Indian Swaps
            </div>
            {recipe.swaps.map((swap, idx) => {
              const delta = computeSwapDelta(recipe, swap, state.priceOverrides, state.purchaseUnits);
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-xs"
                >
                  <div className="font-semibold text-white">
                    {delta.fromName} → {delta.toName} ({swap.toGrams}g)
                  </div>
                  <div className="mt-0.5 text-white/65">{swap.note}</div>
                  <div className="num-mono mt-1 text-[11px] font-medium text-emerald-400">
                    {delta.proteinDeltaG >= 0 ? '+' : ''}
                    {delta.proteinDeltaG.toFixed(1)}g protein ·{' '}
                    {delta.costDeltaInr >= 0 ? '+₹' : '-₹'}
                    {Math.abs(Math.round(delta.costDeltaInr))} portion value
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Steps */}
        <div className="mt-4 border-t border-white/10 pt-4">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-white/55">
            Steps
          </h3>
          <ol className="mt-2.5 space-y-2">
            {recipe.steps.map((step, idx) => (
              <li
                key={idx}
                className="flex gap-2.5 rounded-2xl border border-white/8 bg-white/[0.03] p-3 text-xs text-white/85"
              >
                <span className="num-mono flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-[11px] font-bold text-white">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
