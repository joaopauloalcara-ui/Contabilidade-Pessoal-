import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import {
  CATEGORIES,
  CategoryId,
  Expense,
  PAYMENT_METHODS,
  PaymentMethod,
} from '../types/finance';
import {
  defaultDateForMonth,
  formatBRL,
  parseCurrencyInput,
} from '../utils/format';

interface QuickExpensePanelProps {
  activeMonth: string;
  currentBalance: number;
  onAddExpense: (expense: Omit<Expense, 'id' | 'createdAt'>) => void;
}

export function QuickExpensePanel({
  activeMonth,
  currentBalance,
  onAddExpense,
}: QuickExpensePanelProps) {
  const [description, setDescription] = useState('');
  const [amountRaw, setAmountRaw] = useState('');
  const [category, setCategory] = useState<CategoryId>('alimentacao');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix');
  const [date, setDate] = useState(() => defaultDateForMonth(activeMonth));
  const [isFixed, setIsFixed] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  // Keep date synced when month changes and user hasn't typed a description yet
  const effectiveDate = date.startsWith(activeMonth)
    ? date
    : defaultDateForMonth(activeMonth);

  const parsedAmount = parseCurrencyInput(amountRaw);
  const projectedBalance = currentBalance - parsedAmount;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || parsedAmount <= 0) return;

    onAddExpense({
      description: description.trim(),
      amount: parsedAmount,
      category,
      paymentMethod,
      date: effectiveDate,
      isFixed,
    });

    setDescription('');
    setAmountRaw('');
    setIsFixed(false);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
  };

  const canSubmit = description.trim().length > 0 && parsedAmount > 0;

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-5">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <h2 className="text-base font-bold text-slate-900">Lançamento rápido</h2>
        <span className="text-xs text-slate-500">Atualiza o saldo na hora</span>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div>
          <label htmlFor="quick-desc" className="block text-xs font-medium text-slate-700 mb-1.5">
            Descrição da despesa
          </label>
          <input
            id="quick-desc"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ex: Mercado, Almoço, Energia..."
            className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-teal-700 transition-colors"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="quick-amount" className="block text-xs font-medium text-slate-700 mb-1.5">
              Valor (R$)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-500">
                R$
              </span>
              <input
                id="quick-amount"
                type="text"
                inputMode="decimal"
                value={amountRaw}
                onChange={(e) => setAmountRaw(e.target.value)}
                placeholder="0,00"
                className="w-full h-11 pl-9 pr-3 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-teal-700 transition-colors"
              />
            </div>
          </div>

          <div>
            <label htmlFor="quick-date" className="block text-xs font-medium text-slate-700 mb-1.5">
              Data
            </label>
            <input
              id="quick-date"
              type="date"
              value={effectiveDate}
              onChange={(e) => setDate(e.target.value)}
              className="w-full h-11 px-3 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-teal-700 transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="quick-cat" className="block text-xs font-medium text-slate-700 mb-1.5">
              Categoria
            </label>
            <select
              id="quick-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as CategoryId)}
              className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-teal-700 transition-colors"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="quick-pay" className="block text-xs font-medium text-slate-700 mb-1.5">
              Pagamento
            </label>
            <select
              id="quick-pay"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
              className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-teal-700 transition-colors"
            >
              {PAYMENT_METHODS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer select-none py-1">
          <input
            type="checkbox"
            checked={isFixed}
            onChange={(e) => setIsFixed(e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700"
          />
          <span>Despesa fixa mensal (repetir no próximo mês)</span>
        </label>

        {/* Live remaining balance preview */}
        {parsedAmount > 0 && (
          <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <span className="text-slate-600">Saldo após este gasto</span>
            <span
              className={`font-mono font-bold tabular-nums ${
                projectedBalance < 0 ? 'text-rose-700' : 'text-teal-800'
              }`}
            >
              {formatBRL(projectedBalance)}
            </span>
          </div>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          className="w-full h-11 flex items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:bg-slate-200 disabled:text-slate-400 transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          {justAdded ? (
            <>
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>Despesa adicionada</span>
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Adicionar despesa</span>
            </>
          )}
        </button>
      </form>
    </section>
  );
}
