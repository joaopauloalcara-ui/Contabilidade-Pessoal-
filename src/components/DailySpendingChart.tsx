import { useMemo, useState } from 'react';
import { Expense } from '../types/finance';
import { formatBRL, getDaysInMonth } from '../utils/format';

interface DailySpendingChartProps {
  activeMonth: string;
  expenses: Expense[];
}

export function DailySpendingChart({ activeMonth, expenses }: DailySpendingChartProps) {
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const { dailyTotals, maxDaily, activeDaysAvg } = useMemo(() => {
    const days = getDaysInMonth(activeMonth);
    const totals = Array.from({ length: days }, (_, idx) => ({
      day: idx + 1,
      amount: 0,
    }));

    for (const exp of expenses) {
      if (!exp.date.startsWith(activeMonth)) continue;
      const dayNum = Number(exp.date.slice(8, 10));
      if (dayNum >= 1 && dayNum <= days) {
        totals[dayNum - 1].amount += exp.amount;
      }
    }

    const max = totals.reduce((m, d) => Math.max(m, d.amount), 0);
    const nonZero = totals.filter((d) => d.amount > 0);
    const avg =
      nonZero.length > 0
        ? nonZero.reduce((sum, d) => sum + d.amount, 0) / nonZero.length
        : 0;

    return {
      dailyTotals: totals,
      maxDaily: max,
      activeDaysAvg: avg,
    };
  }, [activeMonth, expenses]);

  const activeEntry =
    selectedDay !== null
      ? dailyTotals.find((d) => d.day === selectedDay) ?? null
      : null;

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-base font-bold text-slate-900">Ritmo diário de gastos</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {activeEntry
              ? `Dia ${String(activeEntry.day).padStart(2, '0')}: ${formatBRL(activeEntry.amount)}`
              : activeDaysAvg > 0
              ? `Média nos dias com gasto: ${formatBRL(activeDaysAvg)}`
              : 'Toque ou passe o cursor nas barras para ver cada dia'}
          </p>
        </div>
      </div>

      {maxDaily === 0 ? (
        <div className="py-10 text-center text-xs text-slate-500">
          Nenhum gasto lançado neste mês para exibir no gráfico diário.
        </div>
      ) : (
        <div className="mt-4">
          <svg
            viewBox={`0 0 ${dailyTotals.length * 14} 110`}
            className="w-full h-36 overflow-visible"
            role="img"
            aria-label="Gráfico de gastos por dia do mês"
          >
            {/* Average line */}
            {activeDaysAvg > 0 && (
              <line
                x1={0}
                x2={dailyTotals.length * 14}
                y1={92 - (activeDaysAvg / maxDaily) * 80}
                y2={92 - (activeDaysAvg / maxDaily) * 80}
                stroke="#CBD5E1"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
            )}

            {dailyTotals.map((d, idx) => {
              const barHeight = d.amount > 0 ? Math.max(4, (d.amount / maxDaily) * 80) : 2;
              const x = idx * 14 + 2;
              const y = 92 - barHeight;
              const isSelected = selectedDay === d.day;

              return (
                <g
                  key={d.day}
                  onMouseEnter={() => setSelectedDay(d.day)}
                  onMouseLeave={() => setSelectedDay(null)}
                  onClick={() => setSelectedDay(isSelected ? null : d.day)}
                  className="cursor-pointer"
                >
                  <rect
                    x={idx * 14}
                    y={0}
                    width={14}
                    height={108}
                    fill="transparent"
                  />
                  <rect
                    x={x}
                    y={y}
                    width={10}
                    height={barHeight}
                    rx={2.5}
                    fill={
                      d.amount === 0
                        ? '#E2E8F0'
                        : isSelected
                        ? '#0F766E'
                        : '#14B8A6'
                    }
                  />
                  {(d.day === 1 || d.day % 5 === 0 || d.day === dailyTotals.length) && (
                    <text
                      x={x + 5}
                      y={106}
                      textAnchor="middle"
                      fontSize="8"
                      fill="#64748B"
                      className="font-mono"
                    >
                      {d.day}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </section>
  );
}
