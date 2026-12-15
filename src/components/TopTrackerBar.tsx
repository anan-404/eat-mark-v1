import { Moon, Plus, Sun, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../state/AppContext';
import { INGREDIENT_MAP } from '../utils/nutritionMath';

export function TopTrackerBar() {
  const {
    state,
    toggleTheme,
    todayTotals,
    todayEntries,
    quickStaples,
    logQuickStaple,
    removeLogEntry,
    clearTodayLog,
  } = useApp();

  const [showQuickLog, setShowQuickLog] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const matchingStaples = quickStaples.filter((item) => INGREDIENT_MAP[item.ingredientId]?.dietTags.includes(state.profile.diet));

  const proteinPct = Math.min(
    100,
    Math.round((todayTotals.proteinG / Math.max(1, state.profile.dailyProteinTargetG)) * 100)
  );
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-900/10 bg-[#f4f3ef]/85 backdrop-blur-xl dark:border-white/10 dark:bg-[#0a0a0d]/85">
      <div className="mx-auto max-w-2xl px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-tr from-[#ff5a26] via-amber-400 to-indigo-400 shadow-sm"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white">
                <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
              </svg>
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-base font-bold tracking-tight text-zinc-950 dark:text-white">
                E.A.T. V 1
              </span>
              <span className="hidden sm:inline text-[11px] text-zinc-500 dark:text-zinc-400">
                Real Food · Real Time · Real Money
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-expanded={showQuickLog}
              onClick={() => { setShowQuickLog((v) => !v); setConfirmClear(false); }}
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-900/10 bg-zinc-900/5 px-3 py-1.5 text-xs font-semibold text-zinc-900 transition-colors hover:bg-zinc-900/10 dark:border-white/15 dark:bg-white/10 dark:text-white dark:hover:bg-white/15"
            >
              {showQuickLog ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5 text-[#ff5a26]" />}
              Quick Log
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle light/dark mode"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-900/10 bg-white/60 text-zinc-700 transition-colors hover:bg-white dark:border-white/15 dark:bg-white/10 dark:text-zinc-200 dark:hover:bg-white/15"
            >
              {state.theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Slim Daily Protein & Rupee Bar */}
        <div className="mt-2.5 grid grid-cols-2 gap-3">
          <div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-zinc-500 dark:text-zinc-400">Protein</span>
              <span className="num-mono font-semibold text-zinc-900 dark:text-zinc-100">
                {Math.round(todayTotals.proteinG)}g / {state.profile.dailyProteinTargetG}g
              </span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-zinc-900/10 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${proteinPct}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-1 text-[11px]">
              <span className="text-zinc-600 dark:text-zinc-400">Portion value logged</span>
              <span className="num-mono shrink-0 font-semibold">₹{Math.round(todayTotals.costInr)}</span>
            </div>
            <p className="mt-0.5 text-[10px] text-zinc-600 dark:text-zinc-400">Not your shop spend</p>
          </div>

        </div>

        {/* Quick-Log & Today's Log Drawer */}
        {showQuickLog && (
          <div className="mt-3 rounded-2xl border border-zinc-900/10 bg-white/90 max-h-[48dvh] overflow-y-auto p-3.5 shadow-xl backdrop-blur-xl dark:border-white/15 dark:bg-zinc-900/90">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Quick log · {Math.round(todayTotals.kcal)} kcal logged
              </p>
              {todayEntries.length > 0 && !confirmClear && (
                <button type="button" onClick={() => setConfirmClear(true)} className="text-xs font-medium underline">
                  Clear today
                </button>
              )}
            </div>
            {confirmClear && (
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                <span>Remove all of today’s entries?</span>
                <button type="button" onClick={() => { clearTodayLog(); setConfirmClear(false); }} className="rounded-lg bg-red-700 px-2 py-1.5 font-semibold text-white">Clear entries</button>
                <button type="button" onClick={() => setConfirmClear(false)} className="rounded-lg border border-current px-2 py-1.5">Cancel</button>
              </div>
            )}

            <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {matchingStaples.map((staple) => (
                <button
                  key={staple.id}
                  type="button"
                  onClick={() => logQuickStaple(staple)}
                  className="rounded-xl border border-zinc-900/10 bg-zinc-900/[0.03] px-2.5 py-2 text-left text-xs font-medium text-zinc-800 transition-all hover:border-[#ff5a26]/50 hover:bg-[#ff5a26]/10 active:scale-[0.98] dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:border-[#ff5a26]/60"
                >
                  + {staple.label}
                </button>
              ))}
            </div>

            {todayEntries.length > 0 && (
              <div className="mt-3 border-t border-zinc-900/10 pt-2.5 dark:border-white/10">
                <p className="mb-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  Logged today ({todayEntries.length})
                </p>
                <div className="max-h-36 space-y-1 overflow-y-auto">
                  {todayEntries.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between rounded-lg bg-zinc-900/[0.04] px-2.5 py-1.5 text-xs dark:bg-white/[0.05]"
                    >
                      <span className="truncate font-medium text-zinc-800 dark:text-zinc-200">
                        {entry.label}
                      </span>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="num-mono text-emerald-600 dark:text-emerald-400">
                          {Math.round(entry.proteinG)}g
                        </span>
                        <span className="hidden num-mono text-zinc-600 dark:text-zinc-400 min-[390px]:inline">{Math.round(entry.kcal)} kcal</span>
                        <span className="num-mono text-zinc-500 dark:text-zinc-400">
                          ₹{Math.round(entry.costInr)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeLogEntry(entry.id)}
                          aria-label={`Remove ${entry.label}`}
                          className="text-zinc-400 hover:text-[#ff5a26]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
