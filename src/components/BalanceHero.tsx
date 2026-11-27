import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CalendarRange,
  Check,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Sparkles,
  Wallet,
} from 'lucide-react';
import {
  formatBRL,
  formatInputDecimal,
  formatMonthLabel,
  getRemainingDaysInMonth,
  parseCurrencyInput,
} from '../utils/format';

interface BalanceHeroProps {
  activeMonth: string;
  onChangeMonth: (delta: number) => void;
  salary: number;
  extraTotal: number;
  totalIncome: number;
  totalExpenses: number;
  remainingBalance: number;
  consumedPercent: number;
  expenseCount: number;
  onSaveSalary: (salary: number, applyAsDefault: boolean) => void;
  onOpenSalaryModal: () => void;
  onOpenMonthsComparison: () => void;
  onLoadSample: () => void;
}

export function BalanceHero({
  activeMonth,
  onChangeMonth,
  salary,
  extraTotal,
  totalIncome,
  totalExpenses,
  remainingBalance,
  consumedPercent,
  expenseCount,
  onSaveSalary,
  onOpenSalaryModal,
  onOpenMonthsComparison,
  onLoadSample,
}: BalanceHeroProps) {
  const [editingSalary, setEditingSalary] = useState(false);
  const [salaryInput, setSalaryInput] = useState('');

  useEffect(() => {
    setSalaryInput(formatInputDecimal(salary));
    setEditingSalary(false);
  }, [activeMonth, salary]);

  const handleSalarySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseCurrencyInput(salaryInput);
    onSaveSalary(parsed, true);
    setEditingSalary(false);
  };

  const remainingDays = getRemainingDaysInMonth(activeMonth);
  const dailyAllowance =
    remainingDays > 0 && remainingBalance > 0 ? remainingBalance / remainingDays : 0;

  const isNegative = remainingBalance < 0;
  const isWarning = !isNegative && consumedPercent >= 75 && totalIncome > 0;
  const isNoIncome = totalIncome === 0;

  let statusLabel = 'Dentro do orçamento';
  let statusTextClass = 'text-emerald-700';
  let barColorClass = 'bg-teal-700';

  if (isNoIncome) {
    statusLabel = 'Defina seu salário mensal';
    statusTextClass = 'text-slate-600';
    barColorClass = 'bg-slate-400';
  } else if (isNegative) {
    statusLabel = 'Saldo negativo neste mês';
    statusTextClass = 'text-rose-700';
    barColorClass = 'bg-rose-600';
  } else if (consumedPercent >= 95) {
    statusLabel = 'Orçamento praticamente esgotado';
    statusTextClass = 'text-rose-700';
    barColorClass = 'bg-rose-600';
  } else if (isWarning) {
    statusLabel = 'Atenção ao ritmo de gastos';
    statusTextClass = 'text-amber-700';
    barColorClass = 'bg-amber-600';
  }

  const clampedBarPercent = Math.min(100, Math.max(0, consumedPercent));

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
      {/* Month selector + inline salary quick action */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-100">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onChangeMonth(-1)}
            aria-label="Mês anterior"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight px-1 whitespace-nowrap">
            {formatMonthLabel(activeMonth)}
          </h1>
          <button
            type="button"
            onClick={() => onChangeMonth(1)}
            aria-label="Próximo mês"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {totalIncome === 0 && expenseCount === 0 && (
            <button
              type="button"
              onClick={onLoadSample}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Testar com exemplo</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenMonthsComparison}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <CalendarRange className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Comparar meses</span>
          </button>
          <button
            type="button"
            onClick={onOpenSalaryModal}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Wallet className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Salário e Rendas</span>
          </button>
        </div>
      </div>

      {/* Primary KPI Grid: Remaining Balance is the focal anchor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-5 items-start">
        <div className="lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">
              Saldo restante automático
            </span>
            <span className={`text-xs font-semibold flex items-center gap-1 ${statusTextClass}`}>
              {isNegative && <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />}
              {statusLabel}
            </span>
          </div>

          <div
            className={`mt-1.5 text-3xl sm:text-4xl font-bold font-mono tabular-nums tracking-tight ${
              isNegative ? 'text-rose-700' : 'text-slate-900'
            }`}
          >
            {formatBRL(remainingBalance)}
          </div>

          {/* Progress meter */}
          <div className="mt-4">
            <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full ${barColorClass} transition-all duration-300`}
                style={{ width: `${clampedBarPercent}%` }}
              />
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span className="font-mono tabular-nums">
                {consumedPercent.toFixed(1).replace('.', ',')}% da renda comprometida
              </span>
              {remainingDays > 0 && remainingBalance > 0 && (
                <span>
                  Média livre:{' '}
                  <strong className="font-mono tabular-nums text-slate-700">
                    {formatBRL(dailyAllowance)}/dia
                  </strong>{' '}
                  ({remainingDays} {remainingDays === 1 ? 'dia' : 'dias'})
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right summary columns: Monthly Salary & Total Expenses */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 lg:pt-0 lg:border-l lg:border-slate-100 lg:pl-6">
          {/* Salary block with direct inline editing */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">Salário mensal</span>
              {!editingSalary && (
                <button
                  type="button"
                  onClick={() => {
                    setSalaryInput(formatInputDecimal(salary));
                    setEditingSalary(true);
                  }}
                  aria-label="Editar salário mensal"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-900 cursor-pointer"
                >
                  <Pencil className="w-3 h-3" aria-hidden="true" />
                  <span>{salary > 0 ? 'Alterar' : 'Definir'}</span>
                </button>
              )}
            </div>

            {editingSalary ? (
              <form onSubmit={handleSalarySubmit} className="mt-2 flex items-center gap-2">
                <div className="relative flex-1">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-500">
                    R$
                  </span>
                  <input
                    type="text"
                    inputMode="decimal"
                    autoFocus
                    value={salaryInput}
                    onChange={(e) => setSalaryInput(e.target.value)}
                    placeholder="0,00"
                    className="w-full h-10 pl-8 pr-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
                <button
                  type="submit"
                  aria-label="Salvar salário"
                  className="h-10 px-3 bg-teal-700 text-white rounded-lg hover:bg-teal-800 flex items-center justify-center cursor-pointer"
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>
            ) : (
              <>
                <div className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-900">
                  {formatBRL(salary)}
                </div>
                <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
                  {extraTotal > 0 ? (
                    <span className="font-mono tabular-nums">
                      + {formatBRL(extraTotal)} extra
                    </span>
                  ) : (
                    <span>Renda base do mês</span>
                  )}
                  <button
                    type="button"
                    onClick={onOpenSalaryModal}
                    className="inline-flex items-center gap-0.5 text-teal-700 hover:underline cursor-pointer"
                  >
                    <Plus className="w-3 h-3" aria-hidden="true" />
                    <span>Extra</span>
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Total Expenses block */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <span className="text-xs font-medium text-slate-500">Total de despesas</span>
            <div className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-900">
              {formatBRL(totalExpenses)}
            </div>
            <div className="mt-1.5 text-xs text-slate-500">
              {expenseCount === 0
                ? 'Nenhuma despesa registrada'
                : `${expenseCount} ${expenseCount === 1 ? 'lançamento no mês' : 'lançamentos no mês'}`}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
