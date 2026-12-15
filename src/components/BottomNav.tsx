import { BookOpen, CalendarRange, IndianRupee, SlidersHorizontal, Utensils } from 'lucide-react';
import { type ActiveTab, useApp } from '../state/AppContext';

const TABS: { id: ActiveTab; label: string; icon: typeof Utensils }[] = [
  { id: 'explorer', label: 'Meals', icon: Utensils },
  { id: 'loops', label: 'Loop', icon: CalendarRange },
  { id: 'setup', label: 'Kitchen', icon: SlidersHorizontal },
  { id: 'pantry', label: 'Pantry', icon: IndianRupee },
  { id: 'nutrition', label: 'Nutrition', icon: BookOpen },
];

export function BottomNav() {
  const { activeTab, setActiveTab } = useApp();

  return (
    <div className="pointer-events-none fixed bottom-4 inset-x-0 z-30 px-4">
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto mx-auto grid max-w-md grid-cols-5 items-center rounded-[22px] border border-zinc-900/10 bg-white/80 p-1.5 shadow-[0_18px_40px_rgba(0,0,0,0.16)] backdrop-blur-2xl dark:border-white/15 dark:bg-zinc-900/75 dark:shadow-[0_20px_50px_rgba(0,0,0,0.65)]"
      >
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-0.5 rounded-2xl py-2 text-[11px] font-medium transition-all duration-200 ${
                active
                  ? 'text-zinc-950 dark:text-white'
                  : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-3 top-1 h-7 rounded-xl bg-gradient-to-tr from-[#ff5a26]/25 via-fuchsia-500/20 to-indigo-400/25 blur-[2px] dark:from-[#ff5a26]/35 dark:via-fuchsia-500/25 dark:to-indigo-400/30"
                />
              )}
              <Icon
                className={`relative h-[18px] w-[18px] transition-transform duration-200 ${
                  active ? 'scale-110 stroke-[2.2]' : 'stroke-[1.75]'
                }`}
              />
              <span className="relative tracking-tight">{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
