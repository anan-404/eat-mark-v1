import { ArrowUpDown, CookingPot, Fan, SlidersHorizontal } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { MealCard } from '../components/MealCard';
import { PantryFinder } from '../components/PantryFinder';
import { useApp } from '../state/AppContext';
import type { MealSlot, SortOption } from '../types';
import { filterAndSortRecipes } from '../utils/filterSort';
import { groupPantryMeals, matchGroupLabels } from '../utils/pantryMatch';

const SLOTS: (MealSlot | 'All')[] = [
  'All',
  'Breakfast',
  'Lunch',
  'Dinner',
  'Snack',
  'Pre/Post Workout',
  'No-Cook',
];

const SORT_LABELS: { value: SortOption; label: string }[] = [
  { value: 'lowest_checkout', label: 'Lowest shop cost' },
  { value: 'cost_per_protein', label: 'Best portion ₹ / g protein' },
  { value: 'lowest_cost', label: 'Lowest portion cost' },
  { value: 'fastest_active', label: 'Fastest Active Time' },
];

export function MealExplorerView() {
  const {
    state,
    computedRecipes,
    setActiveTab,
  } = useApp();
  const resultsRef = useRef<HTMLHeadingElement>(null);
  const [selectedSlot, setSelectedSlot] = useState<MealSlot | 'All'>('All');
  const [airFryerOnly, setAirFryerOnly] = useState(false);
  const [pantryFinder, setPantryFinder] = useState(false);
  const [dinnersOnly, setDinnersOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('lowest_checkout');

  const meals = useMemo(
    () => filterAndSortRecipes(computedRecipes, state.profile, selectedSlot, sortBy, airFryerOnly)
      .filter(({ recipe }) => !dinnersOnly || recipe.everydayDinner),
    [computedRecipes, state.profile, selectedSlot, sortBy, airFryerOnly, dinnersOnly]
  );

  const matchedMeals = useMemo(
    () => pantryFinder ? groupPantryMeals(meals, state.ownedPantryIds, state.useFirstPantryIds) : [],
    [pantryFinder, meals, state.ownedPantryIds, state.useFirstPantryIds],
  );

  return (
    <div className="space-y-5">
      {/* Header + Sort */}
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="font-display text-xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Meals ({meals.length})
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            <span className="capitalize">{state.profile.diet.replace('_', '-')}</span> ·{' '}
            {airFryerOnly ? 'air fryer' : state.profile.gear.replace('_', ' ')}
            {!state.profile.hasFridge && ' · No fridge'}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <ArrowUpDown className="h-3.5 w-3.5 text-zinc-400" />
          <select
            aria-label="Sort meals"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="rounded-full border border-zinc-900/10 bg-white/80 px-3 py-1.5 text-xs font-medium text-zinc-800 focus:border-[#ff5a26] focus:outline-none dark:border-white/15 dark:bg-white/8 dark:text-zinc-200"
          >
            {SORT_LABELS.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-zinc-900 text-white">
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <div aria-label="Meal collections" className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={pantryFinder}
            onClick={() => {
              if (!pantryFinder) setSelectedSlot('All');
              setPantryFinder(!pantryFinder);
            }}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold ${
              pantryFinder ? 'border-emerald-600/50 bg-emerald-100 text-emerald-950 dark:bg-emerald-950 dark:text-emerald-100' : 'border-emerald-600/45 bg-white/70 hover:bg-emerald-50 dark:bg-emerald-950/30'
            }`}
          >
            <CookingPot aria-hidden="true" className="h-4 w-4" /> Cook with what I have
          </button>
          <button
            type="button"
            aria-pressed={dinnersOnly}
            onClick={() => {
              setDinnersOnly(!dinnersOnly);
              setAirFryerOnly(false);
              setSelectedSlot('All');
            }}
            className={`inline-flex items-center rounded-xl border px-3.5 py-2 text-sm font-semibold ${
              dinnersOnly ? 'border-emerald-600/50 bg-emerald-100 text-emerald-950 dark:bg-emerald-950 dark:text-emerald-100' : 'border-zinc-900/15 bg-white/70 dark:border-white/15 dark:bg-white/5'
            }`}
          >
            Everyday dinners
          </button>
          <button
            type="button"
            aria-pressed={airFryerOnly}
            onClick={() => {
              setAirFryerOnly(!airFryerOnly);
              setDinnersOnly(false);
              setSelectedSlot('All');
            }}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold ${
              airFryerOnly ? 'border-emerald-600/50 bg-emerald-100 text-emerald-950 dark:bg-emerald-950 dark:text-emerald-100' : 'border-zinc-900/15 bg-white/70 dark:border-white/15 dark:bg-white/5'
            }`}
          >
            <Fan aria-hidden="true" className="h-4 w-4" /> Low-oil air fryer
          </button>
        </div>
        {airFryerOnly && (
          <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">
            Up to 1 tsp of added oil per recipe. These recipes need an air fryer, not a stove.
          </p>
        )}
      </div>

      <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
        <strong>Shop</strong> is the estimated spend on full packs. <strong>Portion</strong> is the value of the amount used. <button type="button" className="font-semibold underline" onClick={() => setActiveTab('pantry')}>Set your shop prices</button>.
      </p>

      {pantryFinder && (
        <PantryFinder
          matchCount={matchedMeals[0].length}
          closeCount={matchedMeals[1].length}
          onShowMatches={() => {
            resultsRef.current?.focus({ preventScroll: true });
            resultsRef.current?.scrollIntoView({ block: 'start' });
          }}
        />
      )}

      {/* Slot Tabs */}
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
        {SLOTS.filter((slot) => dinnersOnly ? ['All', 'Lunch', 'Dinner'].includes(slot) : airFryerOnly ? !['Breakfast', 'No-Cook', 'Pre/Post Workout'].includes(slot) : slot !== 'Snack').map((slot) => {
          const active = selectedSlot === slot;
          return (
            <button
              key={slot}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedSlot(slot)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                  : 'border border-zinc-900/10 bg-white/60 text-zinc-600 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:bg-white/10'
              }`}
            >
              {slot}
            </button>
          );
        })}
      </div>

      {/* Meal List */}
      {pantryFinder && <h2 ref={resultsRef} tabIndex={-1} className="scroll-mt-40 font-display text-lg font-bold">Meal matches</h2>}
      {meals.length === 0 ? (
        <div className="rounded-[22px] border border-dashed border-zinc-900/20 bg-white/60 p-6 text-center dark:border-white/15 dark:bg-white/[0.03]">
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            No meals match these filters.
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {airFryerOnly
              ? 'Try All or check your diet and fridge settings.'
              : 'Try All or check your kitchen setup.'}
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('setup')}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#ff5a26] px-4 py-2 text-xs font-semibold text-white"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Edit Kitchen Setup
          </button>
        </div>
      ) : pantryFinder ? (
        <div className="space-y-5">
          <p role="status" className="text-sm text-zinc-600 dark:text-zinc-400">
            {matchedMeals[0].length} ready to cook · {matchedMeals[1].length} one ingredient away
          </p>
          {matchedMeals.map((group, index) => {
            const label = matchGroupLabels[index as keyof typeof matchGroupLabels];
            if (!group.length) return null;
            const cards = group.map(({ item, match }) => <MealCard key={item.recipe.id} item={item} pantryMatch={match} />);
            return index === 2 && (matchedMeals[0].length || matchedMeals[1].length) ? (
              <details key={label} className="rounded-2xl border border-zinc-900/10 p-3 dark:border-white/10">
                <summary className="cursor-pointer text-sm font-semibold">{label} ({group.length})</summary>
                <div className="mt-3 space-y-3">{cards}</div>
              </details>
            ) : (
              <section key={label} aria-label={label} className="space-y-3">
                <h2 className="font-display text-lg font-bold">{label} ({group.length})</h2>
                {cards}
              </section>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3.5">
          {meals.map((item) => (
            <MealCard key={item.recipe.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
