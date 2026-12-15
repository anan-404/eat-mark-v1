import { ArrowDown, Clock, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useApp } from '../state/AppContext';
import { ingredientMatches } from '../utils/ingredientSearch';
import { INGREDIENTS, INGREDIENT_MAP } from '../utils/nutritionMath';

const quickPicks = ['lauki_raw', 'masoor_dal_red', 'rice_raw', 'moong_dal_yellow', 'spinach_raw', 'tomato', 'paneer', 'atta_roti', 'potato_raw', 'peas_raw', 'capsicum', 'chickpeas_cooked'];

export function PantryFinder({ matchCount, closeCount, onShowMatches }: { matchCount: number; closeCount: number; onShowMatches: () => void }) {
  const { state, toggleOwnedPantry, toggleUseFirstPantry } = useApp();
  const [query, setQuery] = useState('');
  const [lastAdded, setLastAdded] = useState('');
  const [showAll, setShowAll] = useState(false);
  const owned = useMemo(() => new Set(state.ownedPantryIds), [state.ownedPantryIds]);
  const priority = useMemo(() => new Set(state.useFirstPantryIds), [state.useFirstPantryIds]);
  const searching = Boolean(query.trim());
  const unowned = searching || showAll
    ? INGREDIENTS.filter((item) => !owned.has(item.id) && ingredientMatches(item.id, item.name, query))
    : quickPicks.map((id) => INGREDIENT_MAP[id]).filter((item) => item && !owned.has(item.id));

  return (
    <section aria-labelledby="pantry-finder-heading" className="space-y-4 rounded-[22px] border border-emerald-600/30 bg-white/75 p-4 dark:bg-emerald-950/25">
      <div>
        <h2 id="pantry-finder-heading" className="font-display text-lg font-bold">What’s in your kitchen?</h2>
        <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">Add what you have. Use the clock to put an ingredient first. Matches check the ingredient list, not how much you have.</p>
      </div>
      <div className="flex flex-wrap gap-2" aria-label="Ingredients on hand">
        {state.ownedPantryIds.map((id) => {
          const ingredient = INGREDIENT_MAP[id];
          if (!ingredient) return null;
          const first = priority.has(id);
          return (
            <div key={id} className={`flex max-w-full items-center gap-1 rounded-xl border px-2 text-xs font-semibold ${
              first ? 'border-amber-500/60 bg-amber-100 text-amber-950 dark:bg-amber-950 dark:text-amber-100' : 'border-zinc-900/15 bg-zinc-50 dark:border-white/15 dark:bg-zinc-900'
            }`}>
              <span className="py-1.5">{ingredient.name}</span>
              <button type="button" onClick={() => toggleUseFirstPantry(id)} aria-label={`Use ${ingredient.name} first`} aria-pressed={first} className="rounded-lg p-2 transition hover:bg-black/10 dark:hover:bg-white/10"><Clock aria-hidden="true" className="h-3.5 w-3.5" /></button>
              <button type="button" onClick={() => toggleOwnedPantry(id)} aria-label={`Remove ${ingredient.name}`} className="rounded-lg p-2 transition hover:bg-black/10 dark:hover:bg-white/10"><X aria-hidden="true" className="h-3.5 w-3.5" /></button>
            </div>
          );
        })}
        {state.ownedPantryIds.length === 0 && <p className="text-sm text-zinc-600 dark:text-zinc-400">Nothing marked on hand yet.</p>}
      </div>
      <label className="flex items-center gap-2 rounded-xl border border-zinc-900/15 bg-white px-3 py-1 dark:border-white/15 dark:bg-zinc-950">
        <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-zinc-500" />
        <span className="sr-only">Find an ingredient</span>
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search lauki, dal, rice…" className="min-w-0 flex-1 bg-transparent py-2 text-base" />
      </label>
      <div className="flex max-h-44 flex-wrap items-start gap-2 overflow-y-auto pb-1">
        {unowned.map((ingredient) => (
          <button key={ingredient.id} type="button" onClick={() => { toggleOwnedPantry(ingredient.id); setLastAdded(ingredient.name); setQuery(''); }}
            className="rounded-xl border border-zinc-900/10 bg-zinc-100 px-2.5 py-1.5 text-left text-xs font-semibold hover:bg-zinc-200 dark:border-white/15 dark:bg-white/10 dark:hover:bg-white/20">
            + {ingredient.name}
          </button>
        ))}
        {!unowned.length && <p className="text-sm text-zinc-600 dark:text-zinc-400">{searching ? 'No other ingredients match. Check what you’ve already added or try another name.' : 'You’ve added all ingredients in this list.'}</p>}
      </div>
      <p aria-live="polite" className="text-xs text-emerald-800 dark:text-emerald-200">{lastAdded ? `Added ${lastAdded}.` : null}</p>
      {!searching && (
        <button type="button" aria-expanded={showAll} onClick={() => setShowAll(!showAll)} className="text-sm font-semibold underline underline-offset-4">
          {showAll ? 'Show quick picks' : 'Browse all ingredients'}
        </button>
      )}
      <button type="button" onClick={onShowMatches} className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl bg-emerald-800 px-3 py-2 text-left text-sm font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-200 dark:text-emerald-950">
        See meal matches <span className="ml-auto text-xs font-normal">{matchCount} ready · {closeCount} close</span><ArrowDown aria-hidden="true" className="h-4 w-4 shrink-0" />
      </button>
    </section>
  );
}
