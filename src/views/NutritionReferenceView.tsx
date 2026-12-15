import { BookOpen, Calculator, ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { minerals, profiles, sources, vitamins, type Profile, type ReferenceRow } from '../data/nutritionReference';
import { activityLabels, estimateEnergy, inputBounds, type ActivityLevel } from '../utils/energyReference';

const panel = 'rounded-2xl border border-zinc-900/10 bg-white/80 p-4 dark:border-white/10 dark:bg-zinc-900/60 sm:p-5';
const muted = 'text-sm leading-relaxed text-zinc-600 dark:text-zinc-400';
const field = 'mt-1.5 w-full rounded-xl border border-zinc-900/15 bg-white px-3 py-2.5 text-sm text-zinc-900 dark:border-white/20 dark:bg-zinc-950 dark:text-white';
const number = new Intl.NumberFormat('en-IN');

function NutrientTable({ title, rows }: { title: string; rows: readonly ReferenceRow[] }) {
  return (
    <details className={panel + ' group'}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-display text-lg font-bold [&::-webkit-details-marker]:hidden">
        {title} <span className="ml-auto text-xs font-normal text-zinc-500 dark:text-zinc-400">{rows.length} references</span>
        <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 group-open:rotate-180" />
      </summary>
      <table className="mt-3 w-full table-fixed text-left text-sm">
        <caption className="sr-only">{title} per day for Indian reference adults</caption>
        <thead className="text-xs text-zinc-600 dark:text-zinc-400">
          <tr><th scope="col" className="w-1/2 pb-2">Nutrient</th><th scope="col" className="pb-2">Men</th><th scope="col" className="pb-2">Women</th></tr>
        </thead>
        <tbody>
          {rows.map(([name, men, women, basis]) => (
            <tr key={name} className="border-t border-zinc-900/10 dark:border-white/10">
              <th scope="row" className="py-2.5 pr-2 align-top font-medium">
                {name}<span className="block text-xs font-normal text-zinc-600 dark:text-zinc-400">{basis}</span>
              </th>
              <td className="py-2.5 pr-1 align-top">{men}</td><td className="py-2.5 align-top">{women}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

function EnergyCalculator() {
  const [result, setResult] = useState<number | null>(null);
  const [error, setError] = useState('');
  return (
    <details className={panel + ' group'}>
      <summary className="flex cursor-pointer list-none items-center gap-2 font-display text-lg font-bold [&::-webkit-details-marker]:hidden">
        <Calculator aria-hidden="true" className="h-4 w-4 shrink-0" />
        Estimate daily energy
        <ChevronDown aria-hidden="true" className="ml-auto h-4 w-4 shrink-0 group-open:rotate-180" />
      </summary>
      <p id="energy-context" className={'mt-3 ' + muted}>Optional, for weight-stable adults aged 19–100. This uses a separate US/Canada reference model. It estimates total daily burn, including rest and movement. It does not measure exercise calories or prescribe an intake. Entries are not saved.</p>
      <form
        aria-describedby="energy-context"
        className="mt-3 space-y-3"
        onChange={() => { setResult(null); setError(''); }}
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const value = estimateEnergy(data.get('profile') as Profile, data.get('activity') as ActivityLevel, Number(data.get('age')), Number(data.get('height')), Number(data.get('weight')));
          setResult(value === null ? null : Math.round(value / 50) * 50);
          setError(value === null ? 'Check the age, height and weight ranges above.' : '');
        }}
      >
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm font-medium">Sex used in equation
            <select className={field} name="profile" defaultValue="" required>
              <option value="" disabled>Select</option><option value="men">Male</option><option value="women">Female</option>
            </select>
          </label>
          <label className="text-sm font-medium">Usual activity
            <select className={field} name="activity" defaultValue="" required>
              <option value="" disabled>Select</option>
              {activityLabels.map((level) => <option key={level}>{level}</option>)}
            </select>
          </label>
        </div>
        <p className={muted}>Consider a typical full day, not just workout time.</p>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {([
            ['age', 'Age (years)', 1],
            ['height', 'Height (cm)', 0.1],
            ['weight', 'Weight (kg)', 0.1],
          ] as const).map(([name, label, step]) => {
            const [min, max] = inputBounds[name];
            return <label key={name} className="text-xs font-medium sm:text-sm">{label}
              <input className={field} type="number" name={name} min={min} max={max} step={step} required />
            </label>;
          })}
        </div>
        <label className="flex items-start gap-2 text-sm leading-relaxed">
          <input type="checkbox" name="eligibility" required className="mt-1 shrink-0" />
          Use only for a weight-stable adult who is not pregnant or breastfeeding.
        </label>
        <button type="submit" className="rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white dark:bg-white dark:text-zinc-950">Show estimate</button>
        <div aria-live="polite">
          {error && <p>{error}</p>}
          {result !== null && <p><strong className="num-mono">About {number.format(result)} kcal/day</strong><span className={'block ' + muted}>Individual needs can differ substantially from this estimate.</span></p>}
        </div>
      </form>
    </details>
  );
}

export function NutritionReferenceView() {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    title.current?.focus({ preventScroll: true });
  }, []);

  return (
    <article aria-labelledby="nutrition-title" className="space-y-4">
      <div className="pb-1">
        <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-zinc-600 dark:text-zinc-400"><BookOpen aria-hidden="true" className="h-4 w-4" /> E.A.T. field guide</p>
        <h1 id="nutrition-title" tabIndex={-1} ref={title} className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Nutrition reference</h1>
        <p className={'mt-2 ' + muted}>See what daily nutrition figures mean and where they come from. These references do not change your meal log or protein goal.</p>
      </div>

      <section className={panel} aria-labelledby="energy-title">
        <h2 id="energy-title" className="font-display text-xl font-bold">Daily energy</h2>
        <p className={'mt-1 ' + muted}>ICMR–NIN estimates for reference Indian adults by type of work, not fixed calorie goals. Age alone cannot tell you how much you burn.</p>
        <table className="mt-3 w-full text-left text-sm">
          <caption className="sr-only">Estimated energy needs in kcal per day for Indian reference adults</caption>
          <thead className="text-xs text-zinc-600 dark:text-zinc-400">
            <tr><th scope="col" className="pb-2">Workload</th><th scope="col" className="pb-2">Men · 65 kg</th><th scope="col" className="pb-2">Women · 55 kg</th></tr>
          </thead>
          <tbody>
            {['Sedentary', 'Moderate', 'Heavy'].map((label, i) => (
              <tr key={label} className="border-t border-zinc-900/10 dark:border-white/10">
                <th scope="row" className="py-2.5 font-medium">{label}</th>
                <td className="num-mono py-2.5">{number.format(profiles.men.kcal[i])}</td>
                <td className="num-mono py-2.5">{number.format(profiles.women.kcal[i])}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className={muted}>Figures are kcal/day. At a stable weight, average energy intake and total daily burn are roughly in balance.</p>
      </section>

      <EnergyCalculator />

      <section className={panel} aria-labelledby="macros-title">
        <h2 id="macros-title" className="font-display text-xl font-bold">Macros and fibre</h2>
        <dl className="mt-3 grid gap-3 sm:grid-cols-2">
          <div><dt className="font-semibold">Protein · {profiles.men.protein} g / {profiles.women.protein} g</dt><dd className={muted}>Indian adult RDA (men / women at the reference weights), based on 0.83 g/kg/day of good-quality protein.</dd></div>
          <div><dt className="font-semibold">Carbs · about 45–75%</dt><dd className={muted}>WHO range as a share of energy for most people. Prefer whole grains, pulses, fruit and vegetables.</dd></div>
          <div><dt className="font-semibold">Total fat · 15–30%</dt><dd className={muted}>WHO general adult guidance as a share of energy. Total fat includes fat already in food, not just cooking oil.</dd></div>
          <div><dt className="font-semibold">Fibre · {profiles.men.fibre} g / {profiles.women.fibre} g</dt><dd className={muted}>Indian sedentary adult adequate intake (men / women).</dd></div>
        </dl>
        <div className="mt-4 border-t border-zinc-900/10 pt-3 dark:border-white/10">
          <h3 className="text-sm font-semibold">Limits are not targets</h3>
          <p className={muted}>WHO guidance: free sugars below 10% of energy, saturated fat at most 10%, trans fat at most 1%, and salt below 5 g/day (less than 2,000 mg sodium). Free sugars include those in honey, syrups and fruit juice.</p>
        </div>
      </section>

      <section className={panel} aria-labelledby="water-title">
        <h2 id="water-title" className="font-display text-xl font-bold">Hydration</h2>
        <p className={'mt-1 ' + muted}>ICMR–NIN gives about 2 litres per day from drinking water and other beverages as a general guide for healthy people. Heat and vigorous activity can raise fluid needs.</p>
      </section>

      <NutrientTable title="Vitamins" rows={vitamins} />
      <NutrientTable title="Minerals" rows={minerals} />

      <footer className={panel}>
        <h2 className="font-display font-bold">Reading these numbers</h2>
        <p className={'mt-1 ' + muted}>RDA means Recommended Dietary Allowance. AI means Adequate Intake, used when evidence is insufficient to set an RDA. References are for healthy, non-pregnant, non-breastfeeding adults; B-vitamin rows that vary by workload use the sedentary values. They are not supplement doses or a diagnosis. Children and people with health conditions need different guidance.</p>
        <ul className="mt-3 space-y-1 text-sm">
          <li><a className="underline underline-offset-2" href={sources.nin}>ICMR–NIN (2020): energy and protein, tables 1a and 2a</a></li>
          <li><a className="underline underline-offset-2" href={sources.fssai}>FSSAI: ICMR–NIN adult values and additional references, Annexures IA–IB</a></li>
          <li><a className="underline underline-offset-2" href={sources.dietary}>ICMR–NIN Dietary Guidelines for Indians (2024): hydration, guideline 14</a></li>
          <li><a className="underline underline-offset-2" href={sources.who}>WHO: healthy diet, fats, carbohydrates, sugar and salt</a></li>
          <li><a className="underline underline-offset-2" href={sources.energy}>National Academies (2023): adult energy equations, table 5-16</a></li>
        </ul>
      </footer>
    </article>
  );
}
