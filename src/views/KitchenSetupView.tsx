import { Calculator } from 'lucide-react';
import { useState } from 'react';
import { NumberDraft } from '../components/NumberDraft';
import { useApp } from '../state/AppContext';
import type { CookingSpeed, DietType, GearLevel } from '../types';

const DIET_OPTIONS: { value: DietType; label: string; desc: string }[] = [
  { value: 'veg', label: 'Veg', desc: 'Dairy, soya, dals, grains' },
  { value: 'egg', label: 'Eggetarian', desc: 'Veg + whole eggs' },
  { value: 'non_veg', label: 'Non-Veg', desc: 'All including chicken' },
  { value: 'jain', label: 'Jain', desc: 'No onion, garlic, or root veg' },
];

const GEAR_OPTIONS: { value: GearLevel; label: string; desc: string }[] = [
  { value: 'no_cook', label: 'No-Cook / Kettle', desc: 'Hostel room, kettle only' },
  { value: 'induction', label: 'Induction / 1-Burner', desc: '1 pan or kadhai at a time' },
  { value: 'full_stove', label: 'Full Stove + Cooker', desc: 'Pressure cooker & multi-burner' },
];

const SPEED_OPTIONS: { value: CookingSpeed; label: string; desc: string }[] = [
  { value: 'beginner', label: 'Beginner', desc: 'Realistic prep + chopping times' },
  { value: 'fast', label: 'Fast', desc: 'Practiced hands & quick prep' },
];

export function KitchenSetupView() {
  const { state, updateProfile, setActiveTab } = useApp();
  const { profile } = state;

  const [showCalc, setShowCalc] = useState(false);
  const [bodyWeightKg, setBodyWeightKg] = useState(65);
  const [multiplier, setMultiplier] = useState(1.2);

  const applyWeightTarget = () => {
    const target = Math.round(bodyWeightKg * multiplier);
    updateProfile({ dailyProteinTargetG: target });
    setShowCalc(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-xl font-bold tracking-tight text-zinc-950 dark:text-white">
          Kitchen Setup
        </h1>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Meals in the Explorer filter automatically to match what you actually have.
        </p>
      </div>

      {/* Diet */}
      <section className="space-y-2">
        <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Diet
        </label>
        <div className="grid grid-cols-2 gap-2.5">
          {DIET_OPTIONS.map((opt) => {
            const active = profile.diet === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => updateProfile({ diet: opt.value })}
                className={`rounded-[18px] border p-3.5 text-left transition-all ${
                  active
                    ? 'border-[#ff5a26]/60 bg-[#ff5a26]/12 dark:border-[#ff5a26]/70 dark:bg-[#ff5a26]/15'
                    : 'border-zinc-900/10 bg-white/70 hover:border-zinc-900/20 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-white/20'
                }`}
              >
                <div className="text-sm font-semibold text-zinc-950 dark:text-white">
                  {opt.label}
                </div>
                <div className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                  {opt.desc}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Gear */}
      <section className="space-y-2">
        <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Cooking Gear
        </label>
        <div className="space-y-2">
          {GEAR_OPTIONS.map((opt) => {
            const active = profile.gear === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => updateProfile({ gear: opt.value })}
                className={`flex w-full items-center justify-between rounded-[18px] border p-3.5 text-left transition-all ${
                  active
                    ? 'border-[#ff5a26]/60 bg-[#ff5a26]/12 dark:border-[#ff5a26]/70 dark:bg-[#ff5a26]/15'
                    : 'border-zinc-900/10 bg-white/70 hover:border-zinc-900/20 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-white/20'
                }`}
              >
                <div>
                  <div className="text-sm font-semibold text-zinc-950 dark:text-white">
                    {opt.label}
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    {opt.desc}
                  </div>
                </div>
                <span
                  className={`h-3.5 w-3.5 rounded-full border ${
                    active
                      ? 'border-[#ff5a26] bg-[#ff5a26]'
                      : 'border-zinc-300 dark:border-white/25'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Fridge & Speed */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <section className="space-y-2">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Fridge Access
          </label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { val: true, label: 'Yes, Fridge' },
              { val: false, label: 'No Fridge' },
            ].map((opt) => (
              <button
                key={String(opt.val)}
                type="button"
                aria-pressed={profile.hasFridge === opt.val}
                onClick={() => updateProfile({ hasFridge: opt.val })}
                className={`rounded-[16px] border py-2.5 px-3 text-xs font-semibold transition-all ${
                  profile.hasFridge === opt.val
                    ? 'border-[#ff5a26]/60 bg-[#ff5a26]/15 text-[#ff5a26] dark:text-white'
                    : 'border-zinc-900/10 bg-white/70 text-zinc-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-2">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Cooking Speed
          </label>
          <div className="grid grid-cols-2 gap-2">
            {SPEED_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                aria-pressed={profile.speed === opt.value}
                onClick={() => updateProfile({ speed: opt.value })}
                className={`rounded-[16px] border py-2.5 px-3 text-xs font-semibold transition-all ${
                  profile.speed === opt.value
                    ? 'border-[#ff5a26]/60 bg-[#ff5a26]/15 text-[#ff5a26] dark:text-white'
                    : 'border-zinc-900/10 bg-white/70 text-zinc-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Budget & Protein Target */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <section className="rounded-[20px] border border-zinc-900/10 bg-white/75 p-4 dark:border-white/10 dark:bg-white/[0.04]">
          <label
            htmlFor="daily-budget"
            className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
          >
            Daily Budget (₹)
          </label>
          <div className="mt-2 flex items-center gap-2">
            <span className="num-mono text-sm text-zinc-500">₹</span>
            <NumberDraft
              id="daily-budget"
              minimum={50}
              maximum={1500}
              value={profile.dailyBudgetInr}
              onCommit={(value) => { if (value !== null) updateProfile({ dailyBudgetInr: value }); }}
              className="num-mono w-full rounded-xl border border-zinc-900/10 bg-white px-3 py-1.5 text-sm font-semibold text-zinc-900 focus:border-[#ff5a26] focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white"
            />
          </div>
        </section>

        <section className="rounded-[20px] border border-zinc-900/10 bg-white/75 p-4 dark:border-white/10 dark:bg-white/[0.04]">
          <div className="flex items-center justify-between">
            <label
              htmlFor="daily-protein"
              className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
            >
              Daily Protein (g)
            </label>
            <button
              type="button"
              onClick={() => setShowCalc((v) => !v)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#ff5a26] hover:underline"
            >
              <Calculator className="h-3 w-3" />
              Weight calc
            </button>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <NumberDraft
              id="daily-protein"
              minimum={30}
              maximum={250}
              value={profile.dailyProteinTargetG}
              onCommit={(value) => { if (value !== null) updateProfile({ dailyProteinTargetG: value }); }}
              className="num-mono w-full rounded-xl border border-zinc-900/10 bg-white px-3 py-1.5 text-sm font-semibold text-zinc-900 focus:border-[#ff5a26] focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white"
            />
            <span className="num-mono text-sm text-zinc-500">g</span>
          </div>

          {showCalc && (
            <div className="mt-3 space-y-2 border-t border-zinc-900/10 pt-2.5 text-xs dark:border-white/10">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="protein-body-weight" className="text-zinc-600 dark:text-zinc-400">Weight (kg)</label>
                <NumberDraft
                  id="protein-body-weight"
                  minimum={35}
                  maximum={150}
                  value={bodyWeightKg}
                  onCommit={(value) => { if (value !== null) setBodyWeightKg(value); }}
                  className="num-mono w-20 rounded-lg border border-zinc-900/10 bg-white px-2 py-1 text-right dark:border-white/10 dark:bg-white/5"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="protein-multiplier" className="text-zinc-600 dark:text-zinc-400">Activity</label>
                <select
                  id="protein-multiplier"
                  value={multiplier}
                  onChange={(e) => setMultiplier(Number(e.target.value))}
                  className="rounded-lg border border-zinc-900/10 bg-white px-2 py-1 text-xs dark:border-white/10 dark:bg-zinc-900"
                >
                  <option value={1.0}>General (1.0g/kg)</option>
                  <option value={1.2}>Active / Gym beginner (1.2g/kg)</option>
                  <option value={1.5}>Muscle gain (1.5g/kg)</option>
                </select>
              </div>
              <p className="text-zinc-600 dark:text-zinc-400">Optional personal logging goal. This is not an RDA or a medical recommendation.</p>
              <button
                type="button"
                onClick={applyWeightTarget}
                className="w-full rounded-full bg-[#ff5a26] py-1.5 text-xs font-semibold text-white hover:bg-[#e84e1d]"
              >
                Set Target to {Math.round(bodyWeightKg * multiplier)}g
              </button>
            </div>
          )}
        </section>
      </div>

      <button
        type="button"
        onClick={() => setActiveTab('explorer')}
        className="w-full rounded-full bg-zinc-950 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
      >
        See Matching Meals →
      </button>
    </div>
  );
}
