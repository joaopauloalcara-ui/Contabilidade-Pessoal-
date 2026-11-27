import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BudgetStore,
  Expense,
  ExtraIncome,
  MonthBudget,
  getCategoryMeta,
  getPaymentLabel,
} from '../types/finance';
import { getCurrentMonthKey, shiftMonthKey } from '../utils/format';

const STORAGE_KEY = 'saldolivre_budget_v1';

function createEmptyMonth(monthKey: string, defaultSalary: number): MonthBudget {
  return {
    monthKey,
    salary: defaultSalary,
    extraIncomes: [],
    expenses: [],
  };
}

function loadInitialStore(): BudgetStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as BudgetStore;
      if (parsed && typeof parsed === 'object' && parsed.months) {
        return {
          defaultSalary: Number(parsed.defaultSalary) || 0,
          months: parsed.months,
        };
      }
    }
  } catch {
    // Fallback to clean store if storage is corrupted
  }
  return {
    defaultSalary: 0,
    months: {},
  };
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function useBudgetStorage() {
  const [store, setStore] = useState<BudgetStore>(loadInitialStore);
  const [activeMonth, setActiveMonth] = useState<string>(getCurrentMonthKey);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [store]);

  const currentMonth: MonthBudget = useMemo(() => {
    return (
      store.months[activeMonth] ?? createEmptyMonth(activeMonth, store.defaultSalary)
    );
  }, [store, activeMonth]);

  const previousMonthKey = useMemo(() => shiftMonthKey(activeMonth, -1), [activeMonth]);
  const previousMonthFixedCount = useMemo(() => {
    const prev = store.months[previousMonthKey];
    if (!prev) return 0;
    return prev.expenses.filter((e) => e.isFixed).length;
  }, [store.months, previousMonthKey]);

  const totals = useMemo(() => {
    const salary = currentMonth.salary;
    const extraTotal = currentMonth.extraIncomes.reduce((acc, item) => acc + item.amount, 0);
    const totalIncome = salary + extraTotal;
    const totalExpenses = currentMonth.expenses.reduce((acc, item) => acc + item.amount, 0);
    const remainingBalance = totalIncome - totalExpenses;
    const consumedPercent = totalIncome > 0 ? (totalExpenses / totalIncome) * 100 : totalExpenses > 0 ? 100 : 0;

    return {
      salary,
      extraTotal,
      totalIncome,
      totalExpenses,
      remainingBalance,
      consumedPercent,
    };
  }, [currentMonth]);

  const setMonthSalary = useCallback(
    (salary: number, applyAsDefault = true) => {
      const safeSalary = Math.max(0, Number.isFinite(salary) ? salary : 0);
      setStore((prev) => {
        const existing =
          prev.months[activeMonth] ?? createEmptyMonth(activeMonth, prev.defaultSalary);
        return {
          defaultSalary: applyAsDefault ? safeSalary : prev.defaultSalary,
          months: {
            ...prev.months,
            [activeMonth]: {
              ...existing,
              salary: safeSalary,
            },
          },
        };
      });
    },
    [activeMonth]
  );

  const addExtraIncome = useCallback(
    (income: Omit<ExtraIncome, 'id'>) => {
      const newItem: ExtraIncome = { ...income, id: generateId() };
      setStore((prev) => {
        const existing =
          prev.months[activeMonth] ?? createEmptyMonth(activeMonth, prev.defaultSalary);
        return {
          ...prev,
          months: {
            ...prev.months,
            [activeMonth]: {
              ...existing,
              extraIncomes: [newItem, ...existing.extraIncomes],
            },
          },
        };
      });
    },
    [activeMonth]
  );

  const removeExtraIncome = useCallback(
    (id: string) => {
      setStore((prev) => {
        const existing = prev.months[activeMonth];
        if (!existing) return prev;
        return {
          ...prev,
          months: {
            ...prev.months,
            [activeMonth]: {
              ...existing,
              extraIncomes: existing.extraIncomes.filter((i) => i.id !== id),
            },
          },
        };
      });
    },
    [activeMonth]
  );

  const addExpense = useCallback(
    (expense: Omit<Expense, 'id' | 'createdAt'>, installments = 1) => {
      const safeCount = Math.max(1, Math.min(24, Math.floor(installments)));
      const baseMonth = expense.date.slice(0, 7) || activeMonth;
      const dayPart = expense.date.slice(8, 10) || '01';

      setStore((prev) => {
        const nextMonths = { ...prev.months };

        for (let i = 0; i < safeCount; i++) {
          const targetMonth = i === 0 ? baseMonth : shiftMonthKey(baseMonth, i);
          const [yStr, mStr] = targetMonth.split('-');
          const maxDay = new Date(Number(yStr), Number(mStr), 0).getDate();
          const clampedDay = String(Math.min(Number(dayPart) || 1, maxDay)).padStart(2, '0');
          const entryDate = `${targetMonth}-${clampedDay}`;

          const existing =
            nextMonths[targetMonth] ?? createEmptyMonth(targetMonth, prev.defaultSalary);

          const desc =
            safeCount > 1
              ? `${expense.description} (${i + 1}/${safeCount})`
              : expense.description;

          const newExpense: Expense = {
            ...expense,
            description: desc,
            date: entryDate,
            id: generateId(),
            createdAt: Date.now() + i,
          };

          nextMonths[targetMonth] = {
            ...existing,
            expenses: [newExpense, ...existing.expenses],
          };
        }

        return {
          ...prev,
          months: nextMonths,
        };
      });

      if (baseMonth !== activeMonth) {
        setActiveMonth(baseMonth);
      }
    },
    [activeMonth]
  );

  const updateExpense = useCallback(
    (id: string, updates: Omit<Expense, 'id' | 'createdAt'>) => {
      setStore((prev) => {
        const existing = prev.months[activeMonth];
        if (!existing) return prev;
        return {
          ...prev,
          months: {
            ...prev.months,
            [activeMonth]: {
              ...existing,
              expenses: existing.expenses.map((exp) =>
                exp.id === id ? { ...exp, ...updates } : exp
              ),
            },
          },
        };
      });
    },
    [activeMonth]
  );

  const deleteExpense = useCallback(
    (id: string) => {
      setStore((prev) => {
        const existing = prev.months[activeMonth];
        if (!existing) return prev;
        return {
          ...prev,
          months: {
            ...prev.months,
            [activeMonth]: {
              ...existing,
              expenses: existing.expenses.filter((exp) => exp.id !== id),
            },
          },
        };
      });
    },
    [activeMonth]
  );

  const importFixedFromPreviousMonth = useCallback(() => {
    setStore((prev) => {
      const prevMonth = prev.months[previousMonthKey];
      if (!prevMonth) return prev;
      const fixedExpenses = prevMonth.expenses.filter((e) => e.isFixed);
      if (fixedExpenses.length === 0) return prev;

      const existing =
        prev.months[activeMonth] ?? createEmptyMonth(activeMonth, prev.defaultSalary);

      const cloned: Expense[] = fixedExpenses.map((e) => {
        const day = e.date.slice(8, 10) || '05';
        return {
          ...e,
          id: generateId(),
          date: `${activeMonth}-${day}`,
          createdAt: Date.now(),
        };
      });

      return {
        ...prev,
        months: {
          ...prev.months,
          [activeMonth]: {
            ...existing,
            expenses: [...cloned, ...existing.expenses],
          },
        },
      };
    });
  }, [activeMonth, previousMonthKey]);

  const loadSampleMonth = useCallback(() => {
    const mk = activeMonth;
    const sampleExpenses: Expense[] = [
      {
        id: generateId(),
        description: 'Aluguel e Condomínio',
        amount: 1650,
        category: 'moradia',
        paymentMethod: 'pix',
        date: `${mk}-05`,
        isFixed: true,
        createdAt: Date.now() - 800000,
      },
      {
        id: generateId(),
        description: 'Supermercado do mês',
        amount: 642.8,
        category: 'alimentacao',
        paymentMethod: 'debito',
        date: `${mk}-08`,
        isFixed: false,
        createdAt: Date.now() - 600000,
      },
      {
        id: generateId(),
        description: 'Energia elétrica e Internet',
        amount: 268.5,
        category: 'contas',
        paymentMethod: 'pix',
        date: `${mk}-10`,
        isFixed: true,
        createdAt: Date.now() - 500000,
      },
      {
        id: generateId(),
        description: 'Combustível e transporte',
        amount: 310,
        category: 'transporte',
        paymentMethod: 'credito',
        date: `${mk}-14`,
        isFixed: false,
        createdAt: Date.now() - 400000,
      },
      {
        id: generateId(),
        description: 'Farmácia',
        amount: 94.9,
        category: 'saude',
        paymentMethod: 'debito',
        date: `${mk}-18`,
        isFixed: false,
        createdAt: Date.now() - 300000,
      },
      {
        id: generateId(),
        description: 'Jantar de fim de semana',
        amount: 148,
        category: 'lazer',
        paymentMethod: 'credito',
        date: `${mk}-22`,
        isFixed: false,
        createdAt: Date.now() - 200000,
      },
    ];

    setStore((prev) => ({
      ...prev,
      defaultSalary: 4800,
      months: {
        ...prev.months,
        [mk]: {
          monthKey: mk,
          salary: 4800,
          extraIncomes: [],
          expenses: sampleExpenses,
        },
      },
    }));
  }, [activeMonth]);

  const clearCurrentMonth = useCallback(() => {
    setStore((prev) => ({
      ...prev,
      months: {
        ...prev.months,
        [activeMonth]: createEmptyMonth(activeMonth, prev.defaultSalary),
      },
    }));
  }, [activeMonth]);

  const exportCSV = useCallback(() => {
    const header = 'Data,Descrição,Categoria,Forma de Pagamento,Despesa Fixa,Valor (R$)';
    const rows = currentMonth.expenses.map((e) => {
      const cat = getCategoryMeta(e.category).label;
      const pay = getPaymentLabel(e.paymentMethod);
      const desc = `"${e.description.replace(/"/g, '""')}"`;
      const val = e.amount.toFixed(2).replace('.', ',');
      return `${e.date},${desc},${cat},${pay},${e.isFixed ? 'Sim' : 'Não'},"${val}"`;
    });
    const csvContent = '\uFEFF' + [header, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `saldolivre-${activeMonth}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }, [currentMonth, activeMonth]);

  const exportBackupJSON = useCallback(() => {
    const json = JSON.stringify(store, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `saldolivre-backup-${getCurrentMonthKey()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }, [store]);

  const importBackupJSON = useCallback((jsonText: string): boolean => {
    try {
      const parsed = JSON.parse(jsonText) as BudgetStore;
      if (!parsed || typeof parsed !== 'object' || !parsed.months) {
        return false;
      }
      setStore({
        defaultSalary: Number(parsed.defaultSalary) || 0,
        months: parsed.months,
      });
      return true;
    } catch {
      return false;
    }
  }, []);

  return {
    activeMonth,
    setActiveMonth,
    currentMonth,
    defaultSalary: store.defaultSalary,
    allMonths: store.months,
    totals,
    previousMonthFixedCount,
    setMonthSalary,
    addExtraIncome,
    removeExtraIncome,
    addExpense,
    updateExpense,
    deleteExpense,
    importFixedFromPreviousMonth,
    loadSampleMonth,
    clearCurrentMonth,
    exportCSV,
    exportBackupJSON,
    importBackupJSON,
  };
}
