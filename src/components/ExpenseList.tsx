import { useMemo, useState } from 'react';
import { Pencil, Plus, Repeat, Search, Trash2 } from 'lucide-react';
import {
  CATEGORIES,
  CategoryId,
  Expense,
  PAYMENT_METHODS,
  PaymentMethod,
  getCategoryMeta,
  getPaymentLabel,
} from '../types/finance';
import { formatBRL, formatShortDate } from '../utils/format';
import { CategoryIcon } from './CategoryIcon';

interface ExpenseListProps {
  expenses: Expense[];
  compact?: boolean;
  previousMonthFixedCount: number;
  onImportFixed: () => void;
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
  onAddNew: () => void;
  onViewAll?: () => void;
}

export function ExpenseList({
  expenses,
  compact = false,
  previousMonthFixedCount,
  onImportFixed,
  onEdit,
  onDelete,
  onAddNew,
  onViewAll,
}: ExpenseListProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryId | 'all'>('all');
  const [paymentFilter, setPaymentFilter] = useState<PaymentMethod | 'all'>('all');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredExpenses = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = expenses.filter((exp) => {
      if (categoryFilter !== 'all' && exp.category !== categoryFilter) return false;
      if (paymentFilter !== 'all' && exp.paymentMethod !== paymentFilter) return false;
      if (query && !exp.description.toLowerCase().includes(query)) return false;
      return true;
    });

    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === 'amount') {
        return b.amount - a.amount;
      }
      if (a.date !== b.date) {
        return b.date.localeCompare(a.date);
      }
      return b.createdAt - a.createdAt;
    });

    return compact ? sorted.slice(0, 8) : sorted;
  }, [expenses, search, categoryFilter, paymentFilter, sortBy, compact]);

  const filteredTotal = useMemo(
    () => filteredExpenses.reduce((sum, item) => sum + item.amount, 0),
    [filteredExpenses]
  );

  return (
    <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            {compact ? 'Últimos lançamentos' : 'Todos os lançamentos'}
          </h2>
          {!compact && expenses.length > 0 && (
            <p className="text-xs text-slate-500 mt-0.5">
              {filteredExpenses.length}{' '}
              {filteredExpenses.length === 1 ? 'item exibido' : 'itens exibidos'}
              <span aria-hidden="true"> · </span>
              <span className="font-mono tabular-nums font-medium text-slate-700">
                {formatBRL(filteredTotal)}
              </span>
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {previousMonthFixedCount > 0 && (
            <button
              type="button"
              onClick={onImportFixed}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Repeat className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Repetir {previousMonthFixedCount} fixas</span>
            </button>
          )}
          {compact && expenses.length > 8 && onViewAll && (
            <button
              type="button"
              onClick={onViewAll}
              className="text-xs font-semibold text-teal-700 hover:text-teal-900 cursor-pointer whitespace-nowrap"
            >
              Ver todos ({expenses.length})
            </button>
          )}
        </div>
      </div>

      {/* Filters bar (full view or when there are expenses) */}
      {!compact && expenses.length > 0 && (
        <div className="px-5 py-3 bg-slate-50/70 border-b border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar despesa..."
              aria-label="Buscar despesa"
              className="w-full h-10 pl-9 pr-3 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-teal-700"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as CategoryId | 'all')}
            aria-label="Filtrar por categoria"
            className="h-10 px-3 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-teal-700"
          >
            <option value="all">Todas as categorias</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>

          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value as PaymentMethod | 'all')}
            aria-label="Filtrar por pagamento"
            className="h-10 px-3 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-teal-700"
          >
            <option value="all">Todos os pagamentos</option>
            {PAYMENT_METHODS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'date' | 'amount')}
            aria-label="Ordenar despesas"
            className="h-10 px-3 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-teal-700"
          >
            <option value="date">Mais recentes</option>
            <option value="amount">Maior valor</option>
          </select>
        </div>
      )}

      {/* Empty state */}
      {expenses.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-semibold text-slate-800">
            Nenhuma despesa registrada neste mês
          </p>
          <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
            Ao adicionar uma despesa, o seu saldo restante será recalculado automaticamente.
          </p>
          <button
            type="button"
            onClick={onAddNew}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Registrar primeira despesa</span>
          </button>
        </div>
      ) : filteredExpenses.length === 0 ? (
        <div className="px-6 py-10 text-center">
          <p className="text-sm font-medium text-slate-700">
            Nenhum gasto encontrado com esses filtros.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategoryFilter('all');
              setPaymentFilter('all');
            }}
            className="mt-3 text-xs font-semibold text-teal-700 hover:underline cursor-pointer"
          >
            Limpar filtros
          </button>
        </div>
      ) : (
        <>
          {/* Mobile Tap List View */}
          <ul className="divide-y divide-slate-100 md:hidden">
            {filteredExpenses.map((exp) => {
              const cat = getCategoryMeta(exp.category);
              const isConfirming = confirmDeleteId === exp.id;
              return (
                <li key={exp.id} className="px-4 py-3.5 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onEdit(exp)}
                    className="flex items-center gap-3 min-w-0 flex-1 text-left min-h-[44px]"
                  >
                    <div
                      className={`w-10 h-10 rounded-full ${cat.bgTint} ${cat.textTint} flex items-center justify-center shrink-0`}
                    >
                      <CategoryIcon category={exp.category} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-slate-900 truncate">
                        {exp.description}
                      </div>
                      <div className="text-xs text-slate-500 truncate mt-0.5">
                        <span>{cat.label}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{formatShortDate(exp.date)}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{getPaymentLabel(exp.paymentMethod)}</span>
                        {exp.isFixed && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span>Fixa</span>
                          </>
                        )}
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <span className="text-sm font-bold font-mono tabular-nums text-slate-900">
                      {formatBRL(exp.amount)}
                    </span>
                    {isConfirming ? (
                      <button
                        type="button"
                        onClick={() => {
                          onDelete(exp.id);
                          setConfirmDeleteId(null);
                        }}
                        className="min-h-[40px] px-2.5 ml-1 text-xs font-semibold text-white bg-rose-600 rounded-lg"
                      >
                        Excluir
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(exp.id)}
                        aria-label={`Excluir ${exp.description}`}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-rose-600 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Desktop Ledger Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                  <th className="py-3 pl-5 pr-3">Descrição</th>
                  <th className="py-3 px-3">Categoria e data</th>
                  <th className="py-3 px-3">Pagamento</th>
                  <th className="py-3 px-3 text-right">Valor</th>
                  <th className="py-3 pl-3 pr-5 text-right w-28">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredExpenses.map((exp) => {
                  const cat = getCategoryMeta(exp.category);
                  const isConfirming = confirmDeleteId === exp.id;
                  return (
                    <tr
                      key={exp.id}
                      className="hover:bg-slate-50/80 transition-colors group"
                    >
                      <td className="py-3 pl-5 pr-3">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-8 h-8 rounded-full ${cat.bgTint} ${cat.textTint} flex items-center justify-center shrink-0`}
                          >
                            <CategoryIcon category={exp.category} className="w-4 h-4" />
                          </div>
                          <span className="font-medium text-slate-900 truncate max-w-[260px]">
                            {exp.description}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-500 whitespace-nowrap">
                        <span className="text-slate-700 font-medium">{cat.label}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{formatShortDate(exp.date)}</span>
                        {exp.isFixed && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span className="text-teal-700 font-medium">Fixa</span>
                          </>
                        )}
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-600 whitespace-nowrap">
                        {getPaymentLabel(exp.paymentMethod)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-semibold tabular-nums text-slate-900 whitespace-nowrap">
                        {formatBRL(exp.amount)}
                      </td>
                      <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                        {isConfirming ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                onDelete(exp.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2 py-1 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-md cursor-pointer"
                            >
                              Confirmar
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                            >
                              Não
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onEdit(exp)}
                              aria-label={`Editar ${exp.description}`}
                              className="p-2 rounded-lg text-slate-400 hover:text-teal-700 hover:bg-teal-50 transition-colors cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(exp.id)}
                              aria-label={`Excluir ${exp.description}`}
                              className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
