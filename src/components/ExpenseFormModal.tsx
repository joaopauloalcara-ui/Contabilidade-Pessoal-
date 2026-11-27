import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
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
  formatInputDecimal,
  parseCurrencyInput,
} from '../utils/format';
import { CategoryIcon } from './CategoryIcon';

interface ExpenseFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeMonth: string;
  currentBalance: number;
  editingExpense: Expense | null;
  onSave: (
    data: Omit<Expense, 'id' | 'createdAt'>,
    existingId?: string,
    installments?: number
  ) => void;
}

export function ExpenseFormModal({
  isOpen,
  onClose,
  activeMonth,
  currentBalance,
  editingExpense,
  onSave,
}: ExpenseFormModalProps) {
  const [description, setDescription] = useState('');
  const [amountRaw, setAmountRaw] = useState('');
  const [category, setCategory] = useState<CategoryId>('alimentacao');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix');
  const [date, setDate] = useState(() => defaultDateForMonth(activeMonth));
  const [isFixed, setIsFixed] = useState(false);
  const [installments, setInstallments] = useState(1);

  useEffect(() => {
    if (!isOpen) return;
    if (editingExpense) {
      setDescription(editingExpense.description);
      setAmountRaw(formatInputDecimal(editingExpense.amount));
      setCategory(editingExpense.category);
      setPaymentMethod(editingExpense.paymentMethod);
      setDate(editingExpense.date);
      setIsFixed(Boolean(editingExpense.isFixed));
      setInstallments(1);
    } else {
      setDescription('');
      setAmountRaw('');
      setCategory('alimentacao');
      setPaymentMethod('pix');
      setDate(defaultDateForMonth(activeMonth));
      setIsFixed(false);
      setInstallments(1);
    }
  }, [isOpen, editingExpense, activeMonth]);

  if (!isOpen) return null;

  const parsedAmount = parseCurrencyInput(amountRaw);
  const delta = editingExpense ? parsedAmount - editingExpense.amount : parsedAmount;
  const projectedBalance = currentBalance - delta;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || parsedAmount <= 0) return;

    onSave(
      {
        description: description.trim(),
        amount: parsedAmount,
        category,
        paymentMethod,
        date,
        isFixed,
      },
      editingExpense?.id,
      editingExpense ? 1 : isFixed ? 1 : installments
    );
    onClose();
  };

  const canSubmit = description.trim().length > 0 && parsedAmount > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="expense-modal-title"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 shadow-xl max-h-[92vh] flex flex-col">
        {/* Mobile grab handle */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 bg-slate-300 rounded-full" />
        </div>

        <div className="flex items-center justify-between px-5 py-3.5 sm:py-4 border-b border-slate-100">
          <h2 id="expense-modal-title" className="text-base font-bold text-slate-900">
            {editingExpense ? 'Editar despesa' : 'Nova despesa'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
          <div>
            <label htmlFor="modal-amount" className="block text-xs font-medium text-slate-700 mb-1.5">
              Valor da despesa (R$)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-mono text-slate-500">
                R$
              </span>
              <input
                id="modal-amount"
                type="text"
                inputMode="decimal"
                autoFocus
                value={amountRaw}
                onChange={(e) => setAmountRaw(e.target.value)}
                placeholder="0,00"
                className="w-full h-12 pl-11 pr-4 text-xl font-bold font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-teal-700"
              />
            </div>
          </div>

          <div>
            <label htmlFor="modal-desc" className="block text-xs font-medium text-slate-700 mb-1.5">
              O que você pagou?
            </label>
            <input
              id="modal-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex: Supermercado, Uber, Conta de luz..."
              className="w-full h-11 px-3.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-teal-700"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-2">Categoria</span>
            <div className="grid grid-cols-4 gap-2">
              {CATEGORIES.map((c) => {
                const selected = category === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.id)}
                    className={`min-h-[48px] px-2 py-2 rounded-xl border text-center flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                      selected
                        ? 'border-teal-700 bg-teal-50 text-teal-900 font-semibold'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <CategoryIcon category={c.id} className="w-4 h-4" />
                    <span className="text-[11px] leading-tight truncate max-w-full">
                      {c.id === 'contas' ? 'Contas' : c.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="block text-xs font-medium text-slate-700 mb-1.5">Pagamento</span>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl">
                {PAYMENT_METHODS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`min-h-[36px] text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                      paymentMethod === m.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="modal-date" className="block text-xs font-medium text-slate-700 mb-1.5">
                Data
              </label>
              <input
                id="modal-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-[80px] sm:h-11 px-3 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-teal-700"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 py-1">
            <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isFixed}
                onChange={(e) => {
                  setIsFixed(e.target.checked);
                  if (e.target.checked) setInstallments(1);
                }}
                className="w-4 h-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700"
              />
              <span>Despesa fixa mensal</span>
            </label>

            {!editingExpense && !isFixed && (
              <div className="flex items-center gap-2">
                <label htmlFor="modal-installments" className="text-xs text-slate-600">
                  Repetir/parcelar:
                </label>
                <select
                  id="modal-installments"
                  value={installments}
                  onChange={(e) => setInstallments(Number(e.target.value))}
                  className="h-9 px-2.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                >
                  <option value={1}>Somente este mês</option>
                  {[2, 3, 4, 5, 6, 8, 10, 12].map((n) => (
                    <option key={n} value={n}>
                      {n} meses seguidos
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Live automatic remaining balance preview */}
          <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-xs font-medium text-slate-600">
              Saldo restante previsto
            </span>
            <span
              className={`text-sm font-bold font-mono tabular-nums ${
                projectedBalance < 0 ? 'text-rose-700' : 'text-teal-800'
              }`}
            >
              {formatBRL(projectedBalance)}
            </span>
          </div>

          <div className="flex items-center gap-3 pt-1 pb-safe">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-12 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="flex-[2] h-12 rounded-xl text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:bg-slate-200 disabled:text-slate-400 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              {editingExpense ? 'Salvar alterações' : 'Confirmar despesa'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
