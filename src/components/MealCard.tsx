import { Check, Clock, UtensilsCrossed } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../state/AppContext';
import type { ComputedRecipe } from '../types';
import { INGREDIENT_MAP } from '../utils/nutritionMath';
import type { PantryMatch } from '../utils/pantryMatch';

const DIET_LABELS: Record<string, string> = {
  veg: 'VEG',
  egg: 'EGG',
  non_veg: 'NON-VEG',
  jain: 'JAIN',
};

const DIET_BACKDROPS: Record<string, string> = {
  veg: 'from-emerald-950 via-[#121a17] to-[#0a0a0d]',
  jain: 'from-teal-950 via-[#11191a] to-[#0a0a0d]',
  egg: 'from-indigo-950 via-[#141420] to-[#0a0a0d]',
  non_veg: 'from-orange-950 via-[#1c1210] to-[#0a0a0d]',
};

const DIET_GLOW: Record<string, string> = {
  veg: 'bg-emerald-500/20',
  jain: 'bg-teal-400/20',
  egg: 'bg-amber-400/20',
  non_veg: 'bg-[#ff5a26]/25',
};

export function MealCard({ item, pantryMatch }: { item: ComputedRecipe; pantryMatch?: PantryMatch }) {
  const { setSelectedRecipeId, logMeal } = useApp();
  const [justLogged, setJustLogged] = useState(false);

  const { recipe, macros, checkoutCostInr, totalCostInr, hasSampleCheckoutPrice, activeMinutes } = item;
  const oilText = item.items.find((ingredient) => ingredient.ingredientId === 'cooking_oil')?.displayMeasure;
  const backdrop = DIET_BACKDROPS[recipe.diet] || DIET_BACKDROPS.veg;
  const glow = DIET_GLOW[recipe.diet] || DIET_GLOW.veg;

  const handleMadeThis = (e: React.MouseEvent) => {
    e.stopPropagation();
    logMeal(item);
    setJustLogged(true);
    setTimeout(() => setJustLogged(false), 1400);
  };

  return (
    <div
      onClick={() => setSelectedRecipeId(recipe.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          setSelectedRecipeId(recipe.id);
        }
      }}
      className={`group relative cursor-pointer overflow-hidden rounded-[22px] border border-zinc-900/15 bg-gradient-to-br ${backdrop} p-4 text-white shadow-[0_14px_34px_rgba(0,0,0,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:border-white/25 dark:border-white/12 dark:shadow-[0_18px_40px_rgba(0,0,0,0.5)]`}
    >
      {/* Ambient radial light */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full blur-3xl transition-opacity duration-300 group-hover:opacity-90 ${glow}`}
      />

      {/* Frosted Top Pill Row */}
      <div className="relative flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 backdrop-blur-md">
          <span className="text-[10px] font-bold tracking-wider text-white">
            {DIET_LABELS[recipe.diet]}
          </span>
          <span className="text-[10px] text-white/50">·</span>
          <span className="inline-flex items-center gap-1 text-[11px] text-white/80">
            <UtensilsCrossed className="h-3 w-3" />
            <span className="num-mono">{recipe.vessels.length}</span>
          </span>
          {recipe.jainSafe && recipe.diet !== 'jain' && (
            <>
              <span className="text-[10px] text-white/50">·</span>
              <span className="text-[10px] font-medium text-emerald-300">Jain-ok</span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={handleMadeThis}
          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold backdrop-blur-md transition-all ${
            justLogged
              ? 'bg-emerald-500 text-white shadow-sm'
              : 'border border-white/20 bg-white/12 text-white hover:bg-white/25'
          }`}
        >
          {justLogged && <Check className="h-3 w-3" />}
          {justLogged ? 'Logged' : 'Made This'}
        </button>
      </div>

      {/* Main Title + Subtitle */}
      <div className="relative mt-6">
        <div className="text-[11px] font-medium text-white/55">
          {recipe.slots.slice(0, 2).join(' · ')}
        </div>
        <h3 className="font-display mt-0.5 text-xl font-extrabold uppercase leading-tight tracking-tight text-white">
          {recipe.title}
        </h3>
        <p className="mt-1 line-clamp-1 text-xs text-white/65">
          {recipe.subtitle}
        </p>
      </div>

      {pantryMatch && (
        <div className="relative mt-3 space-y-1 rounded-lg border border-white/10 bg-black/20 px-2.5 py-2 text-xs leading-relaxed">
          {pantryMatch.priority.length > 0 && (
            <p className="font-semibold text-amber-200">Use first: {pantryMatch.priority.map((id) => INGREDIENT_MAP[id].name).join(', ')}</p>
          )}
          {pantryMatch.missing.length > 0 && (
            <p className="text-white/85">Missing: {pantryMatch.missing.map((id) => INGREDIENT_MAP[id].name).join(', ')}</p>
          )}
          {pantryMatch.swap && <p className="text-emerald-200">Try {INGREDIENT_MAP[pantryMatch.swap.toId].name} instead. Open the recipe for the swap.</p>}
          {!pantryMatch.missing.length && !pantryMatch.priority.length && <p className="text-emerald-200">You have the required ingredients.</p>}
        </div>
      )}

      {recipe.airFryer && (
        <p className="relative mt-3 text-xs font-semibold text-amber-200">
          Air fryer · {recipe.airFryer.tempC}°C · {recipe.airFryer.minMinutes}–{recipe.airFryer.maxMinutes} min · {oilText} oil
        </p>
      )}

      {/* Bottom Coral Cost Pill + Inline Stats */}
      <div className="relative mt-4 flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-white/85">
          <span className="num-mono inline-flex items-center rounded-full bg-[#ff5a26] px-2.5 py-0.5 text-xs font-bold text-white shadow-sm">
            Shop ₹{checkoutCostInr.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </span>
          <span className="num-mono font-bold text-emerald-400">
            {Math.round(macros.protein)}g prot
          </span>
          <span className="text-white/35">·</span>
          <span className="inline-flex items-center gap-1 text-white/75">
            <Clock className="h-3 w-3" />
            <span className="num-mono">{activeMinutes}m</span>
            {recipe.passiveTimeMin > 0 && (
              <span className="num-mono text-white/45">+{recipe.passiveTimeMin}m</span>
            )}
          </span>
        </div>

        <div className="text-xs text-white/75">
          Portion ₹{totalCostInr.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          {hasSampleCheckoutPrice && <span className="block text-[11px] text-white/60">Includes sample prices</span>}
        </div>
      </div>
    </div>
  );
}
