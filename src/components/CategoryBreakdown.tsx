import { useMemo } from 'react';
import { CATEGORIES, Expense } from '../types/finance';
import { formatBRL } from '../utils/format';
import { CategoryIcon } from './CategoryIcon';

interface CategoryBreakdownProps {
  expenses: Expense[];
  totalIncome: number;
  totalExpenses: number;
}

export function CategoryBreakdown({
  expenses,
  totalIncome,
  totalExpenses,
}: CategoryBreakdownProps) {
  const breakdown = useMemo(() => {
    const map = new Map<string, { amount: number; count: number }>();
    for (const exp of expenses) {
      const prev = map.get(exp.category) ?? { amount: 0, count: 0 };
      map.set(exp.category, {
        amount: prev.amount + exp.amount,
        count: prev.count + 1,
      });
    }

    return CATEGORIES.map((cat) => {
      const entry = map.get(cat.id) ?? { amount: 0, count: 0 };
      const shareOfExpenses = totalExpenses > 0 ? (entry.amount / totalExpenses) * 100 : 0;
      const shareOfIncome = totalIncome > 0 ? (entry.amount / totalIncome) * 100 : 0;
      return {
        ...cat,
        amount: entry.amount,
        count: entry.count,
        shareOfExpenses,
        shareOfIncome,
      };
    })
      .filter((item) => item.amount > 0)
      .sort((a, b) => b.amount - a.amount);
  }, [expenses, totalExpenses, totalIncome]);

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-5">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <h2 className="text-base font-bold text-slate-900">Gastos por categoria</h2>
        <span className="text-xs font-mono tabular-nums text-slate-500">
          {formatBRL(totalExpenses)}
        </span>
      </div>

      {breakdown.length === 0 ? (
        <p className="py-8 text-center text-xs text-slate-500">
          As categorias aparecerão aqui conforme você registrar seus gastos.
        </p>
      ) : (
        <>
          {/* Proportional SVG bar */}
          <div className="mt-4">
            <svg
              viewBox="0 0 100 4"
              preserveAspectRatio="none"
              className="w-full h-3 rounded-full overflow-hidden bg-slate-100"
              role="img"
              aria-label="Distribuição proporcional dos gastos por categoria"
            >
              {breakdown.reduce<{ offset: number; rects: React.ReactNode[] }>(
                (acc, item) => {
                  const width = item.shareOfExpenses;
                  const rect = (
                    <rect
                      key={item.id}
                      x={acc.offset}
                      y={0}
                      width={width}
                      height={4}
                      fill={item.color}
                    />
                  );
                  return {
                    offset: acc.offset + width,
                    rects: [...acc.rects, rect],
                  };
                },
                { offset: 0, rects: [] }
              ).rects}
            </svg>
          </div>

          <ul className="mt-5 space-y-3.5">
            {breakdown.map((item) => (
              <li key={item.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-full ${item.bgTint} ${item.textTint} flex items-center justify-center shrink-0`}
                    >
                      <CategoryIcon category={item.id} className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-sm font-medium text-slate-900 truncate block">
                        {item.label}
                      </span>
                      <span className="text-xs text-slate-500">
                        {item.count} {item.count === 1 ? 'lançamento' : 'lançamentos'}
                        {totalIncome > 0 && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span className="font-mono tabular-nums">
                              {item.shareOfIncome.toFixed(1).replace('.', ',')}% da renda
                            </span>
                          </>
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-sm font-semibold font-mono tabular-nums text-slate-900">
                      {formatBRL(item.amount)}
                    </div>
                    <div className="text-xs font-mono tabular-nums text-slate-500">
                      {item.shareOfExpenses.toFixed(0)}% dos gastos
                    </div>
                  </div>
                </div>

                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, item.shareOfExpenses)}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
