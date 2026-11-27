import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarRange,
  CheckCircle2,
  SlidersHorizontal,
} from 'lucide-react';
import { MonthBudget } from '../types/finance';
import { formatBRL, formatMonthLabel, shiftMonthKey } from '../utils/format';

interface MonthsComparisonProps {
  activeMonth: string;
  currentMonth: MonthBudget;
  defaultSalary: number;
  allMonths: Record<string, MonthBudget>;
  onSelectMonth: (monthKey: string) => void;
  onOpenNewExpense: () => void;
}

type HorizonCount = 6 | 12;

interface MonthProjection {
  monthKey: string;
  shortLabel: string;
  fullLabel: string;
  isCurrent: boolean;
  salary: number;
  extraIncome: number;
  totalIncome: number;
  registeredExpenses: number;
  projectedFixed: number;
  projectedVariable: number;
  totalExpenses: number;
  remainingBalance: number;
  consumedPercent: number;
  status: 'ok' | 'warning' | 'over' | 'no-income';
  registeredCount: number;
}

const SHORT_MONTH_LABELS = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
];

function getShortMonthLabel(monthKey: string): string {
  const [yStr, mStr] = monthKey.split('-');
  const idx = Number(mStr) - 1;
  const m = SHORT_MONTH_LABELS[idx] ?? mStr;
  return `${m}/${yStr.slice(2)}`;
}

export function MonthsComparison({
  activeMonth,
  currentMonth,
  defaultSalary,
  allMonths,
  onSelectMonth,
  onOpenNewExpense,
}: MonthsComparisonProps) {
  const [horizon, setHorizon] = useState<HorizonCount>(6);
  const [projectFixed, setProjectFixed] = useState(true);
  const [includeVariableEstimate, setIncludeVariableEstimate] = useState(false);
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);

  // Fixed expenses and variable baseline from the currently active month
  const referenceFixedExpenses = useMemo(
    () => currentMonth.expenses.filter((e) => e.isFixed),
    [currentMonth.expenses]
  );

  const referenceVariableTotal = useMemo(
    () =>
      currentMonth.expenses
        .filter((e) => !e.isFixed)
        .reduce((sum, e) => sum + e.amount, 0),
    [currentMonth.expenses]
  );

  const projections: MonthProjection[] = useMemo(() => {
    const list: MonthProjection[] = [];

    for (let i = 0; i < horizon; i++) {
      const mk = i === 0 ? activeMonth : shiftMonthKey(activeMonth, i);
      const saved = allMonths[mk];

      const salary = saved ? saved.salary : defaultSalary || currentMonth.salary;
      const extraIncome = saved
        ? saved.extraIncomes.reduce((s, item) => s + item.amount, 0)
        : 0;
      const totalIncome = salary + extraIncome;

      const savedExpenses = saved ? saved.expenses : [];
      const registeredExpenses = savedExpenses.reduce((s, e) => s + e.amount, 0);

      // For future months (i > 0), project fixed expenses from reference month if not already registered
      let projectedFixed = 0;
      if (i > 0 && projectFixed && referenceFixedExpenses.length > 0) {
        const existingDescriptions = new Set(
          savedExpenses.map((e) => e.description.trim().toLowerCase())
        );
        for (const fixedExp of referenceFixedExpenses) {
          if (!existingDescriptions.has(fixedExp.description.trim().toLowerCase())) {
            projectedFixed += fixedExp.amount;
          }
        }
      }

      const projectedVariable =
        i > 0 && includeVariableEstimate ? referenceVariableTotal : 0;

      const totalExpenses = registeredExpenses + projectedFixed + projectedVariable;
      const remainingBalance = totalIncome - totalExpenses;
      const consumedPercent =
        totalIncome > 0
          ? (totalExpenses / totalIncome) * 100
          : totalExpenses > 0
          ? 100
          : 0;

      let status: MonthProjection['status'] = 'ok';
      if (totalIncome <= 0) {
        status = totalExpenses > 0 ? 'over' : 'no-income';
      } else if (remainingBalance < 0) {
        status = 'over';
      } else if (consumedPercent >= 85) {
        status = 'warning';
      }

      list.push({
        monthKey: mk,
        shortLabel: getShortMonthLabel(mk),
        fullLabel: formatMonthLabel(mk),
        isCurrent: i === 0,
        salary,
        extraIncome,
        totalIncome,
        registeredExpenses,
        projectedFixed,
        projectedVariable,
        totalExpenses,
        remainingBalance,
        consumedPercent,
        status,
        registeredCount: savedExpenses.length,
      });
    }

    return list;
  }, [
    horizon,
    activeMonth,
    allMonths,
    defaultSalary,
    currentMonth.salary,
    projectFixed,
    referenceFixedExpenses,
    includeVariableEstimate,
    referenceVariableTotal,
  ]);

  const summary = useMemo(() => {
    const withinBudgetCount = projections.filter(
      (p) => p.status === 'ok' || p.status === 'warning'
    ).length;
    const overBudgetCount = projections.filter((p) => p.status === 'over').length;
    const accumulatedBalance = projections.reduce(
      (sum, p) => sum + p.remainingBalance,
      0
    );
    const tightestMonth = projections.reduce((min, p) =>
      p.remainingBalance < min.remainingBalance ? p : min
    );
    const maxScaleValue = projections.reduce(
      (m, p) => Math.max(m, p.totalIncome, p.totalExpenses),
      0
    );

    return {
      withinBudgetCount,
      overBudgetCount,
      accumulatedBalance,
      tightestMonth,
      maxScaleValue,
    };
  }, [projections]);

  const activeDetail =
    hoveredMonth !== null
      ? projections.find((p) => p.monthKey === hoveredMonth) ?? null
      : null;

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-teal-700">
              <CalendarRange className="w-4 h-4" aria-hidden="true" />
              <span>Planejamento e comparativo mensal</span>
            </div>
            <h2 className="mt-1 text-lg sm:text-xl font-bold text-slate-900">
              Comparativo de meses futuros com seu salário
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Veja se o seu salário mensal comporta os gastos já lançados, parcelas futuras e despesas fixas.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start md:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setHorizon(6)}
              className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                horizon === 6
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              6 meses
            </button>
            <button
              type="button"
              onClick={() => setHorizon(12)}
              className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                horizon === 12
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              12 meses
            </button>
          </div>
        </div>

        {/* Projection toggles */}
        <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700">
            <label className="inline-flex items-center gap-2 cursor-pointer select-none min-h-[36px]">
              <input
                type="checkbox"
                checked={projectFixed}
                onChange={(e) => setProjectFixed(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700"
              />
              <span>
                Projetar despesas fixas de {formatMonthLabel(activeMonth)}
                {referenceFixedExpenses.length > 0 && (
                  <span className="text-slate-500 font-mono tabular-nums">
                    {' '}
                    ({formatBRL(referenceFixedExpenses.reduce((s, e) => s + e.amount, 0))})
                  </span>
                )}
              </span>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer select-none min-h-[36px]">
              <input
                type="checkbox"
                checked={includeVariableEstimate}
                onChange={(e) => setIncludeVariableEstimate(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700"
              />
              <span>
                Simular gastos variáveis ({formatBRL(referenceVariableTotal)}/mês)
              </span>
            </label>
          </div>

          <button
            type="button"
            onClick={onOpenNewExpense}
            className="text-xs font-semibold text-teal-700 hover:text-teal-900 inline-flex items-center gap-1 cursor-pointer self-start sm:self-auto whitespace-nowrap"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Lançar gasto ou parcela futura</span>
          </button>
        </div>

        {/* Summary KPI Strip */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <span className="text-xs font-medium text-slate-500">Saúde do orçamento</span>
            <div className="mt-1 text-lg font-bold text-slate-900">
              {summary.overBudgetCount === 0 ? (
                <span className="text-emerald-700">
                  {summary.withinBudgetCount} de {horizon} dentro
                </span>
              ) : (
                <span className="text-rose-700">
                  {summary.overBudgetCount}{' '}
                  {summary.overBudgetCount === 1 ? 'mês fora' : 'meses fora'}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {summary.overBudgetCount === 0
                ? 'Seu salário suporta todos os meses analisados.'
                : 'Há meses onde os gastos superam o salário.'}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <span className="text-xs font-medium text-slate-500">
              Saldo acumulado ({horizon} meses)
            </span>
            <div
              className={`mt-1 text-lg font-bold font-mono tabular-nums ${
                summary.accumulatedBalance < 0 ? 'text-rose-700' : 'text-slate-900'
              }`}
            >
              {formatBRL(summary.accumulatedBalance)}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Soma das sobras ou déficits no período
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <span className="text-xs font-medium text-slate-500">Mês mais apertado</span>
            <div className="mt-1 text-lg font-bold font-mono tabular-nums text-slate-900">
              {formatBRL(summary.tightestMonth.remainingBalance)}
            </div>
            <p className="mt-1 text-xs text-slate-500 truncate">
              {summary.tightestMonth.fullLabel}
              <span aria-hidden="true"> · </span>
              {summary.tightestMonth.status === 'over'
                ? 'Fora do orçamento'
                : summary.tightestMonth.status === 'warning'
                ? 'No limite'
                : 'Dentro do orçamento'}
            </p>
          </div>
        </div>
      </section>

      {/* Comparative Dual-Bar SVG Chart */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Salário vs. Gastos por mês
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {activeDetail
                ? `${activeDetail.fullLabel}: Renda ${formatBRL(activeDetail.totalIncome)} · Gastos ${formatBRL(activeDetail.totalExpenses)} · Saldo ${formatBRL(activeDetail.remainingBalance)}`
                : 'Compare a barra de renda (cinza) com a de gastos previstos em cada mês'}
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-slate-300 inline-block" />
              Salário
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-teal-700 inline-block" />
              Dentro
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-rose-600 inline-block" />
              Fora
            </span>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <div className="min-w-[460px]">
            <svg
              viewBox={`0 0 ${projections.length * 56} 145`}
              className="w-full h-44 overflow-visible"
              role="img"
              aria-label="Comparativo mensal entre salário e gastos previstos"
            >
              {projections.map((p, idx) => {
                const maxVal = Math.max(summary.maxScaleValue, 1);
                const incomeH = p.totalIncome > 0 ? Math.max(4, (p.totalIncome / maxVal) * 105) : 2;
                const expenseH =
                  p.totalExpenses > 0 ? Math.max(4, (p.totalExpenses / maxVal) * 105) : 2;

                const groupX = idx * 56 + 10;
                const incomeX = groupX;
                const expenseX = groupX + 18;

                const expenseFill =
                  p.status === 'over'
                    ? '#DC2626'
                    : p.status === 'warning'
                    ? '#D97706'
                    : '#0F766E';

                const isHighlighted = hoveredMonth === p.monthKey;

                return (
                  <g
                    key={p.monthKey}
                    onMouseEnter={() => setHoveredMonth(p.monthKey)}
                    onMouseLeave={() => setHoveredMonth(null)}
                    onClick={() =>
                      setHoveredMonth(isHighlighted ? null : p.monthKey)
                    }
                    className="cursor-pointer"
                  >
                    <rect
                      x={idx * 56}
                      y={0}
                      width={56}
                      height={140}
                      fill={isHighlighted ? '#F8FAFC' : 'transparent'}
                      rx={6}
                    />
                    {/* Income bar */}
                    <rect
                      x={incomeX}
                      y={115 - incomeH}
                      width={15}
                      height={incomeH}
                      rx={3}
                      fill="#CBD5E1"
                    />
                    {/* Expense bar */}
                    <rect
                      x={expenseX}
                      y={115 - expenseH}
                      width={15}
                      height={expenseH}
                      rx={3}
                      fill={expenseFill}
                    />
                    <text
                      x={groupX + 16}
                      y={133}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight={p.isCurrent ? '700' : '500'}
                      fill={p.isCurrent ? '#0F766E' : '#475569'}
                      className="font-mono"
                    >
                      {p.shortLabel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </section>

      {/* Month-by-Month Detailed Table / Mobile Cards */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">
            Detalhamento por mês
          </h3>
          <span className="text-xs text-slate-500">
            Toque em um mês para editar salário ou gastos
          </span>
        </div>

        {/* Mobile Cards */}
        <ul className="divide-y divide-slate-100 md:hidden">
          {projections.map((p) => (
            <li key={p.monthKey} className="p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    {p.fullLabel}
                  </div>
                  <div className="text-xs text-slate-500">
                    {p.isCurrent ? 'Mês selecionado' : 'Previsão futura'}
                    {p.registeredCount > 0 && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span>
                          {p.registeredCount}{' '}
                          {p.registeredCount === 1 ? 'lançamento' : 'lançamentos'}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <StatusBadge status={p.status} />
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
                <div>
                  <span className="text-slate-500 block">Salário/Renda</span>
                  <span className="font-mono font-semibold tabular-nums text-slate-900">
                    {formatBRL(p.totalIncome)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Gastos prev.</span>
                  <span className="font-mono font-semibold tabular-nums text-slate-900">
                    {formatBRL(p.totalExpenses)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-slate-500 block">Saldo</span>
                  <span
                    className={`font-mono font-bold tabular-nums ${
                      p.remainingBalance < 0 ? 'text-rose-700' : 'text-teal-800'
                    }`}
                  >
                    {formatBRL(p.remainingBalance)}
                  </span>
                </div>
              </div>

              <div className="pt-1 flex items-center justify-between">
                <span className="text-[11px] text-slate-500 font-mono tabular-nums">
                  {p.consumedPercent.toFixed(0)}% da renda comprometida
                </span>
                <button
                  type="button"
                  onClick={() => onSelectMonth(p.monthKey)}
                  className="min-h-[36px] inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-900 cursor-pointer"
                >
                  <span>Abrir mês</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                <th className="py-3 pl-5 pr-3">Mês</th>
                <th className="py-3 px-3 text-right">Salário + Extras</th>
                <th className="py-3 px-3 text-right">Gastos previstos</th>
                <th className="py-3 px-3 text-right">Saldo restante</th>
                <th className="py-3 px-3">Orçamento</th>
                <th className="py-3 pl-3 pr-5 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {projections.map((p) => (
                <tr key={p.monthKey} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 pl-5 pr-3">
                    <div className="font-semibold text-slate-900">{p.fullLabel}</div>
                    <div className="text-xs text-slate-500">
                      {p.isCurrent ? 'Mês selecionado' : 'Mês futuro'}
                      {p.registeredCount > 0 && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>
                            {p.registeredCount}{' '}
                            {p.registeredCount === 1 ? 'gasto lançado' : 'gastos lançados'}
                          </span>
                        </>
                      )}
                    </div>
                  </td>

                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900 whitespace-nowrap">
                    <div>{formatBRL(p.totalIncome)}</div>
                    {p.extraIncome > 0 && (
                      <div className="text-[11px] text-emerald-700">
                        inclui +{formatBRL(p.extraIncome)} extra
                      </div>
                    )}
                  </td>

                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900 whitespace-nowrap">
                    <div>{formatBRL(p.totalExpenses)}</div>
                    {(p.projectedFixed > 0 || p.projectedVariable > 0) && (
                      <div className="text-[11px] text-slate-500">
                        {p.registeredExpenses > 0
                          ? `${formatBRL(p.registeredExpenses)} lanç. + `
                          : ''}
                        {p.projectedFixed > 0 ? `${formatBRL(p.projectedFixed)} fixos` : ''}
                        {p.projectedFixed > 0 && p.projectedVariable > 0 ? ' + ' : ''}
                        {p.projectedVariable > 0
                          ? `${formatBRL(p.projectedVariable)} var.`
                          : ''}
                      </div>
                    )}
                  </td>

                  <td
                    className={`py-3.5 px-3 text-right font-mono font-bold tabular-nums whitespace-nowrap ${
                      p.remainingBalance < 0 ? 'text-rose-700' : 'text-teal-800'
                    }`}
                  >
                    {formatBRL(p.remainingBalance)}
                  </td>

                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <StatusBadge status={p.status} />
                  </td>

                  <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onSelectMonth(p.monthKey)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <span>Abrir mês</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function StatusBadge({ status }: { status: MonthProjection['status'] }) {
  if (status === 'over') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Fora do orçamento</span>
      </span>
    );
  }
  if (status === 'warning') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>No limite</span>
      </span>
    );
  }
  if (status === 'no-income') {
    return (
      <span className="text-xs font-medium text-slate-500">Sem salário definido</span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Dentro do orçamento</span>
    </span>
  );
}
