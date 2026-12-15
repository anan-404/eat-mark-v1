import { useEffect } from 'react';
import { BottomNav } from './components/BottomNav';
import { TopTrackerBar } from './components/TopTrackerBar';
import { AppProvider, useApp } from './state/AppContext';
import { KitchenSetupView } from './views/KitchenSetupView';
import { MealExplorerView } from './views/MealExplorerView';
import { NutritionReferenceView } from './views/NutritionReferenceView';
import { PantryPricesView } from './views/PantryPricesView';
import { TruthCardView } from './views/TruthCardView';
import { ZeroWasteLoopView } from './views/ZeroWasteLoopView';

function MainShell() {
  const { activeTab } = useApp();
  useEffect(() => { window.scrollTo(0, 0); }, [activeTab]);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#f4f3ef] text-zinc-900 dark:bg-[#0a0a0d] dark:text-zinc-100">
      <TopTrackerBar />

      <main className="mx-auto max-w-2xl px-4 pt-4 pb-28">
        {activeTab === 'explorer' && <MealExplorerView />}
        {activeTab === 'loops' && <ZeroWasteLoopView />}
        {activeTab === 'setup' && <KitchenSetupView />}
        {activeTab === 'pantry' && <PantryPricesView />}
        {activeTab === 'nutrition' && <NutritionReferenceView />}
      </main>

      <TruthCardView />
      <BottomNav />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainShell />
    </AppProvider>
  );
}
