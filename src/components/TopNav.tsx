import { Download, Plus } from 'lucide-react';
import { ActiveTab } from '../types/finance';

interface TopNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenExpenseModal: () => void;
  onOpenBackupModal: () => void;
}

export function TopNav({
  activeTab,
  onSelectTab,
  onOpenExpenseModal,
  onOpenBackupModal,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
      {/* Desktop Top Bar: strict 3-zone contract */}
      <div className="hidden md:flex items-center justify-between gap-8 max-w-6xl mx-auto px-6 h-16">
        <button
          type="button"
          onClick={() => onSelectTab('overview')}
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        >
          SaldoLivre
        </button>

        <nav className="flex items-center gap-7 text-sm font-medium" aria-label="Navegação principal">
          <button
            type="button"
            onClick={() => onSelectTab('overview')}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'overview'
                ? 'border-teal-700 text-slate-900'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Visão Geral
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('transactions')}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'transactions'
                ? 'border-teal-700 text-slate-900'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Lançamentos
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('months')}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'months'
                ? 'border-teal-700 text-slate-900'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Meses e Futuro
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('categories')}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'categories'
                ? 'border-teal-700 text-slate-900'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Categorias
          </button>
          <button
            type="button"
            onClick={onOpenBackupModal}
            className="py-1.5 border-b-2 border-transparent text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Dados e Backup
          </button>
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenExpenseModal}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Nova Despesa</span>
          </button>
        </div>
      </div>

      {/* Mobile Compact Top Bar (44px height to respect <= 15% mobile sticky cap) */}
      <div className="flex md:hidden items-center justify-between px-4 h-11">
        <button
          type="button"
          onClick={() => onSelectTab('overview')}
          className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          SaldoLivre
        </button>

        <button
          type="button"
          onClick={onOpenBackupModal}
          aria-label="Exportar ou fazer backup dos dados"
          className="min-h-[44px] min-w-[44px] flex items-center justify-end gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Backup</span>
        </button>
      </div>
    </header>
  );
}
