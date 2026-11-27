import { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { ExtraIncome } from '../types/finance';
import {
  defaultDateForMonth,
  formatBRL,
  formatInputDecimal,
  formatMonthLabel,
  formatShortDate,
  parseCurrencyInput,
} from '../utils/format';

interface SalaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeMonth: string;
  salary: number;
  extraIncomes: ExtraIncome[];
  onSaveSalary: (salary: number, applyAsDefault: boolean) => void;
  onAddExtraIncome: (income: Omit<ExtraIncome, 'id'>) => void;
  onRemoveExtraIncome: (id: string) => void;
}

export function SalaryModal({
  isOpen,
  onClose,
  activeMonth,
  salary,
  extraIncomes,
  onSaveSalary,
  onAddExtraIncome,
  onRemoveExtraIncome,
}: SalaryModalProps) {
  const [salaryRaw, setSalaryRaw] = useState('');
  const [applyDefault, setApplyDefault] = useState(true);
  const [extraDesc, setExtraDesc] = useState('');
  const [extraAmountRaw, setExtraAmountRaw] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setSalaryRaw(formatInputDecimal(salary));
    setApplyDefault(true);
    setExtraDesc('');
    setExtraAmountRaw('');
  }, [isOpen, salary, activeMonth]);

  if (!isOpen) return null;

  const handleSaveSalary = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseCurrencyInput(salaryRaw);
    onSaveSalary(parsed, applyDefault);
    onClose();
  };

  const handleAddExtra = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseCurrencyInput(extraAmountRaw);
    if (!extraDesc.trim() || amount <= 0) return;

    onAddExtraIncome({
      description: extraDesc.trim(),
      amount,
      date: defaultDateForMonth(activeMonth),
    });
    setExtraDesc('');
    setExtraAmountRaw('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="salary-modal-title"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 shadow-xl max-h-[90vh] flex flex-col">
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 bg-slate-300 rounded-full" />
        </div>

        <div className="flex items-center justify-between px-5 py-3.5 sm:py-4 border-b border-slate-100">
          <div>
            <h2 id="salary-modal-title" className="text-base font-bold text-slate-900">
              Salário e rendas extras
            </h2>
            <p className="text-xs text-slate-500">{formatMonthLabel(activeMonth)}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-6 overflow-y-auto pb-safe">
          {/* Monthly salary form */}
          <form onSubmit={handleSaveSalary} className="space-y-3">
            <label htmlFor="salary-input" className="block text-xs font-medium text-slate-700">
              Valor do salário mensal líquido (R$)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-mono text-slate-500">
                R$
              </span>
              <input
                id="salary-input"
                type="text"
                inputMode="decimal"
                value={salaryRaw}
                onChange={(e) => setSalaryRaw(e.target.value)}
                placeholder="0,00"
                className="w-full h-12 pl-11 pr-4 text-lg font-bold font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-teal-700"
              />
            </div>

            <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={applyDefault}
                onChange={(e) => setApplyDefault(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700"
              />
              <span>Usar este salário como padrão para novos meses</span>
            </label>

            <button
              type="submit"
              className="w-full h-11 rounded-xl text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 transition-colors cursor-pointer"
            >
              Salvar salário
            </button>
          </form>

          {/* Extra income section */}
          <div className="pt-5 border-t border-slate-200 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Rendas extras do mês</h3>
            <p className="text-xs text-slate-500">
              Adicione bônus, 13º, férias, freelas ou reembolsos que somam ao saldo.
            </p>

            <form onSubmit={handleAddExtra} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={extraDesc}
                onChange={(e) => setExtraDesc(e.target.value)}
                placeholder="Descrição (ex: Freela)"
                className="flex-1 h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-teal-700"
              />
              <div className="flex gap-2">
                <div className="relative flex-1 sm:w-32">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-500">
                    R$
                  </span>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={extraAmountRaw}
                    onChange={(e) => setExtraAmountRaw(e.target.value)}
                    placeholder="0,00"
                    className="w-full h-11 pl-8 pr-2.5 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-teal-700"
                  />
                </div>
                <button
                  type="submit"
                  aria-label="Adicionar renda extra"
                  className="h-11 px-3.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 flex items-center justify-center gap-1 text-xs font-semibold cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Somar</span>
                </button>
              </div>
            </form>

            {extraIncomes.length > 0 && (
              <ul className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                {extraIncomes.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between px-3.5 py-2.5 bg-white"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 truncate">
                        {item.description}
                      </div>
                      <div className="text-xs text-slate-500">{formatShortDate(item.date)}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-sm font-semibold font-mono tabular-nums text-emerald-700">
                        + {formatBRL(item.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveExtraIncome(item.id)}
                        aria-label={`Remover ${item.description}`}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
