import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import loopsData from '../data/loops.json';
import quickStaplesData from '../data/quickStaples.json';
import recipesData from '../data/recipes.json';
import type {
  ComputedRecipe,
  DailyLogEntry,
  KitchenProfile,
  QuickStaple,
  Recipe,
  ZeroWasteLoop,
} from '../types';
import {
  computeIngredientAmount,
  computeRecipe,
  INGREDIENT_MAP,
  INGREDIENTS,
} from '../utils/nutritionMath';

const STORAGE_KEY = 'ration_v1_state';

export type ActiveTab = 'explorer' | 'loops' | 'setup' | 'pantry' | 'nutrition';

interface PersistedState {
  profile: KitchenProfile;
  pantryMode: boolean;
  ownedPantryIds: string[];
  useFirstPantryIds: string[];
  priceOverrides: Record<string, number>;
  dailyLogByDate: Record<string, DailyLogEntry[]>;
  theme: 'light' | 'dark';
}

const DEFAULT_PANTRY_IDS = INGREDIENTS.filter((i) => i.isPantryStaple).map(
  (i) => i.id
);

const DEFAULT_STATE: PersistedState = {
  profile: {
    diet: 'veg',
    gear: 'induction',
    hasFridge: true,
    speed: 'beginner',
    dailyBudgetInr: 200,
    dailyProteinTargetG: 75,
  },
  pantryMode: true,
  ownedPantryIds: DEFAULT_PANTRY_IDS,
  useFirstPantryIds: [],
  priceOverrides: {},
  dailyLogByDate: {},
  theme: 'dark',
};

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      profile: {
        ...DEFAULT_STATE.profile,
        ...(parsed.profile || {}),
      },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

interface AppContextValue {
  state: PersistedState;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  selectedRecipeId: string | null;
  setSelectedRecipeId: (id: string | null) => void;
  updateProfile: (patch: Partial<KitchenProfile>) => void;
  setPantryMode: (enabled: boolean) => void;
  toggleOwnedPantry: (ingredientId: string) => void;
  toggleUseFirstPantry: (ingredientId: string) => void;
  setPriceOverride: (ingredientId: string, priceInr: number | null) => void;
  resetAllPrices: () => void;
  toggleTheme: () => void;
  logMeal: (computed: ComputedRecipe) => void;
  logQuickStaple: (staple: QuickStaple) => void;
  removeLogEntry: (entryId: string) => void;
  clearTodayLog: () => void;
  todayEntries: DailyLogEntry[];
  todayTotals: { proteinG: number; costInr: number; kcal: number };
  computedRecipes: ComputedRecipe[];
  recipeMap: Record<string, Recipe>;
  loops: ZeroWasteLoop[];
  quickStaples: QuickStaple[];
}

const AppContext = createContext<AppContextValue | null>(null);

export const RECIPES: Recipe[] = recipesData as Recipe[];
export const LOOPS: ZeroWasteLoop[] = loopsData as ZeroWasteLoop[];
export const QUICK_STAPLES: QuickStaple[] = quickStaplesData as QuickStaple[];

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadState);
  const [activeTab, setActiveTab] = useState<ActiveTab>('explorer');
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);

  const todayKey = getTodayKey();

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  const updateProfile = (patch: Partial<KitchenProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  };

  const setPantryMode = (enabled: boolean) => {
    setState((prev) => ({ ...prev, pantryMode: enabled }));
  };

  const toggleOwnedPantry = (ingredientId: string) => {
    setState((prev) => {
      const exists = prev.ownedPantryIds.includes(ingredientId);
      return {
        ...prev,
        ownedPantryIds: exists
          ? prev.ownedPantryIds.filter((id) => id !== ingredientId)
          : [...prev.ownedPantryIds, ingredientId],
        useFirstPantryIds: exists
          ? prev.useFirstPantryIds.filter((id) => id !== ingredientId)
          : prev.useFirstPantryIds,
      };
    });
  };

  const toggleUseFirstPantry = (ingredientId: string) => {
    setState((prev) => {
      if (!prev.ownedPantryIds.includes(ingredientId)) return prev;
      return {
        ...prev,
        useFirstPantryIds: prev.useFirstPantryIds.includes(ingredientId)
          ? prev.useFirstPantryIds.filter((id) => id !== ingredientId)
          : [...prev.useFirstPantryIds, ingredientId],
      };
    });
  };

  const setPriceOverride = (ingredientId: string, priceInr: number | null) => {
    setState((prev) => {
      const next = { ...prev.priceOverrides };
      if (priceInr === null || Number.isNaN(priceInr)) {
        delete next[ingredientId];
      } else {
        next[ingredientId] = Math.max(0, priceInr);
      }
      return { ...prev, priceOverrides: next };
    });
  };

  const resetAllPrices = () => {
    setState((prev) => ({ ...prev, priceOverrides: {} }));
  };

  const toggleTheme = () => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const appendLog = (entry: Omit<DailyLogEntry, 'id' | 'timestamp'>) => {
    const fullEntry: DailyLogEntry = {
      ...entry,
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
    };
    setState((prev) => {
      const existing = prev.dailyLogByDate[todayKey] || [];
      return {
        ...prev,
        dailyLogByDate: {
          ...prev.dailyLogByDate,
          [todayKey]: [...existing, fullEntry],
        },
      };
    });
  };

  const logMeal = (computed: ComputedRecipe) => {
    appendLog({
      label: computed.recipe.title,
      proteinG: computed.macros.protein,
      costInr: computed.effectiveCostInr,
      kcal: computed.macros.kcal,
    });
  };

  const logQuickStaple = (staple: QuickStaple) => {
    const ing = INGREDIENT_MAP[staple.ingredientId];
    if (!ing) return;
    const calc = computeIngredientAmount(
      ing,
      staple.rawGrams,
      state.priceOverrides
    );
    appendLog({
      label: staple.label,
      proteinG: calc.macros.protein,
      costInr: calc.costInr,
      kcal: calc.macros.kcal,
    });
  };

  const removeLogEntry = (entryId: string) => {
    setState((prev) => {
      const existing = prev.dailyLogByDate[todayKey] || [];
      return {
        ...prev,
        dailyLogByDate: {
          ...prev.dailyLogByDate,
          [todayKey]: existing.filter((e) => e.id !== entryId),
        },
      };
    });
  };

  const clearTodayLog = () => {
    setState((prev) => ({
      ...prev,
      dailyLogByDate: {
        ...prev.dailyLogByDate,
        [todayKey]: [],
      },
    }));
  };

  const computedRecipes = useMemo(() => {
    return RECIPES.map((recipe) =>
      computeRecipe(recipe, {
        priceOverrides: state.priceOverrides,
        ownedPantryIds: state.ownedPantryIds,
        pantryMode: state.pantryMode,
        speed: state.profile.speed,
      })
    );
  }, [state.priceOverrides, state.ownedPantryIds, state.pantryMode, state.profile.speed]);

  const recipeMap = useMemo(
    () => Object.fromEntries(RECIPES.map((r) => [r.id, r])),
    []
  );

  const todayEntries = state.dailyLogByDate[todayKey] || [];

  const todayTotals = useMemo(() => {
    return todayEntries.reduce(
      (acc, e) => ({
        proteinG: acc.proteinG + e.proteinG,
        costInr: acc.costInr + e.costInr,
        kcal: acc.kcal + e.kcal,
      }),
      { proteinG: 0, costInr: 0, kcal: 0 }
    );
  }, [todayEntries]);

  return (
    <AppContext.Provider
      value={{
        state,
        activeTab,
        setActiveTab,
        selectedRecipeId,
        setSelectedRecipeId,
        updateProfile,
        setPantryMode,
        toggleOwnedPantry,
        toggleUseFirstPantry,
        setPriceOverride,
        resetAllPrices,
        toggleTheme,
        logMeal,
        logQuickStaple,
        removeLogEntry,
        clearTodayLog,
        todayEntries,
        todayTotals,
        computedRecipes,
        recipeMap,
        loops: LOOPS,
        quickStaples: QUICK_STAPLES,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
