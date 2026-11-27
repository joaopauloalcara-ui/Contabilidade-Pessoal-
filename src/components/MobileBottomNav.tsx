import { CalendarRange, LayoutDashboard, ListOrdered, PieChart, Plus } from 'lucide-react';
import { ActiveTab } from '../types/finance';

interface MobileBottomNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenExpenseModal: () => void;
}

export function MobileBottomNav({
  activeTab,
  onSelectTab,
  onOpenExpenseModal,
}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Menu inferior"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
    >
      <div className="grid grid-cols-5 items-center h-[54px] px-1">
        <button
          type="button"
          onClick={() => onSelectTab('overview')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
            activeTab === 'overview' ? 'text-teal-700' : 'text-slate-500'
          }`}
        >
          <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
          <span className="whitespace-nowrap">Resumo</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('transactions')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
            activeTab === 'transactions' ? 'text-teal-700' : 'text-slate-500'
          }`}
        >
          <ListOrdered className="w-4 h-4" aria-hidden="true" />
          <span className="whitespace-nowrap">Gastos</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('months')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
            activeTab === 'months' ? 'text-teal-700' : 'text-slate-500'
          }`}
        >
          <CalendarRange className="w-4 h-4" aria-hidden="true" />
          <span className="whitespace-nowrap">Meses</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('categories')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
            activeTab === 'categories' ? 'text-teal-700' : 'text-slate-500'
          }`}
        >
          <PieChart className="w-4 h-4" aria-hidden="true" />
          <span className="whitespace-nowrap">Categorias</span>
        </button>

        <button
          type="button"
          onClick={onOpenExpenseModal}
          className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold text-white bg-teal-700 rounded-xl mx-0.5 my-1 active:scale-[0.97] transition-transform"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span className="whitespace-nowrap">Despesa</span>
        </button>
      </div>
    </nav>
  );
}
