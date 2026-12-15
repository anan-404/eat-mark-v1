import { ArrowUpDown, Check, Fan, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MealCard } from '../components/MealCard';
import { useApp } from '../state/AppContext';
import type { MealSlot, SortOption } from '../types';
import { filterAndSortRecipes } from '../utils/filterSort';

const SLOTS: (MealSlot | 'All')[] = [
  'All',
  'Breakfast',
  'Lunch',
  'Dinner',
  'Tiffin',
  'Snack',
  'Pre/Post Workout',
  'No-Cook',
];

const SORT_LABELS: { value: SortOption; label: string }[] = [
  { value: 'cost_per_protein', label: 'Best ₹ / g Protein' },
  { value: 'lowest_cost', label: 'Lowest Cost (₹)' },
  { value: 'fastest_active', label: 'Fastest Active Time' },
];

const STAPLE_TONES = [
  'from-orange-500/30 to-amber-900/40',
  'from-emerald-500/30 to-teal-950/50',
  'from-indigo-500/30 to-slate-900/50',
  'from-rose-500/30 to-stone-900/50',
  'from-sky-500/30 to-zinc-900/50',
  'from-lime-500/30 to-emerald-950/50',
];

export function MealExplorerView() {
  const {
    state,
    computedRecipes,
    quickStaples,
    logQuickStaple,
    setPantryMode,
    setActiveTab,
  } = useApp();
  const [selectedSlot, setSelectedSlot] = useState<MealSlot | 'All'>('All');
  const [airFryerOnly, setAirFryerOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('cost_per_protein');
  const [loggedStapleId, setLoggedStapleId] = useState<string | null>(null);

  const meals = useMemo(
    () => filterAndSortRecipes(computedRecipes, state.profile, selectedSlot, sortBy, airFryerOnly),
    [computedRecipes, state.profile, selectedSlot, sortBy, airFryerOnly]
  );

  const handleStapleTap = (staple: (typeof quickStaples)[number]) => {
    logQuickStaple(staple);
    setLoggedStapleId(staple.id);
    setTimeout(() => setLoggedStapleId((cur) => (cur === staple.id ? null : cur)), 1100);
  };

  return (
    <div className="space-y-5">
      {/* Quick Staples Story Strip */}
      <section aria-label="Quick staples">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Quick Add Staples
          </span>
          <button
            type="button"
            onClick={() => setPantryMode(!state.pantryMode)}
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
              state.pantryMode
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'border-zinc-900/10 bg-white/60 text-zinc-600 dark:border-white/10 dark:bg-white/5 dark:text-zinc-400'
            }`}
          >
            Pantry: {state.pantryMode ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
          {quickStaples.map((staple, idx) => {
            const isLogged = loggedStapleId === staple.id;
            const tone = STAPLE_TONES[idx % STAPLE_TONES.length];
            const shortLabel = staple.label.replace(/^\d+\s+/, '');
            return (
              <button
                key={staple.id}
                type="button"
                onClick={() => handleStapleTap(staple)}
                title={`Log ${staple.label}`}
                className="group flex shrink-0 flex-col items-center gap-1.5 text-center"
              >
                <div
                  className={`relative flex h-14 w-14 items-center justify-center rounded-2xl border border-zinc-900/10 bg-gradient-to-br ${tone} p-1.5 text-[11px] font-bold leading-tight text-zinc-900 shadow-sm transition-transform group-active:scale-95 dark:border-white/15 dark:text-white`}
                >
                  {isLogged ? (
                    <Check className="h-5 w-5 text-emerald-400" />
                  ) : (
                    <span className="line-clamp-2">{shortLabel}</span>
                  )}
                  <span
                    aria-hidden="true"
                    className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#f4f3ef] dark:border-[#0a0a0d] ${
                      isLogged ? 'bg-emerald-400' : 'bg-[#ff5a26]'
                    }`}
                  />
                </div>
                <span className="max-w-[58px] truncate text-[10px] font-medium text-zinc-600 dark:text-zinc-400">
                  {staple.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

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
        <button
          type="button"
          aria-pressed={airFryerOnly}
          onClick={() => {
            setAirFryerOnly(!airFryerOnly);
            setSelectedSlot('All');
          }}
          className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold ${
            airFryerOnly
              ? 'border-emerald-600/50 bg-emerald-100 text-emerald-950 dark:bg-emerald-950 dark:text-emerald-100'
              : 'border-zinc-900/15 bg-white/70 text-zinc-800 dark:border-white/15 dark:bg-white/5 dark:text-zinc-100'
          }`}
        >
          <Fan aria-hidden="true" className="h-4 w-4" /> Low-oil air fryer
        </button>
        {airFryerOnly && (
          <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">
            Up to 1 tsp of added oil per recipe. These recipes need an air fryer, not a stove.
          </p>
        )}
      </div>

      {/* Slot Tabs */}
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
        {SLOTS.filter((slot) => airFryerOnly ? !['Breakfast', 'No-Cook', 'Pre/Post Workout'].includes(slot) : slot !== 'Snack').map((slot) => {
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
