import { useMemo, useState } from 'react';
import { BackupModal } from './components/BackupModal';
import { BalanceHero } from './components/BalanceHero';
import { CategoryBreakdown } from './components/CategoryBreakdown';
import { DailySpendingChart } from './components/DailySpendingChart';
import { ExpenseFormModal } from './components/ExpenseFormModal';
import { ExpenseList } from './components/ExpenseList';
import { MobileBottomNav } from './components/MobileBottomNav';
import { MonthsComparison } from './components/MonthsComparison';
import { QuickExpensePanel } from './components/QuickExpensePanel';
import { SalaryModal } from './components/SalaryModal';
import { TopNav } from './components/TopNav';
import { useBudgetStorage } from './hooks/useBudgetStorage';
import { ActiveTab, Expense, PAYMENT_METHODS } from './types/finance';
import { formatBRL, shiftMonthKey } from './utils/format';

export default function App() {
  const {
    activeMonth,
    setActiveMonth,
    currentMonth,
    defaultSalary,
    allMonths,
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
  } = useBudgetStorage();

  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [isSalaryModalOpen, setIsSalaryModalOpen] = useState(false);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);

  const handleOpenNewExpense = () => {
    setEditingExpense(null);
    setIsExpenseModalOpen(true);
  };

  const handleOpenEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
    setIsExpenseModalOpen(true);
  };

  const handleSaveExpenseModal = (
    data: Omit<Expense, 'id' | 'createdAt'>,
    existingId?: string,
    installments = 1
  ) => {
    if (existingId) {
      updateExpense(existingId, data);
    } else {
      addExpense(data, installments);
    }
  };

  const paymentSummary = useMemo(() => {
    return PAYMENT_METHODS.map((method) => {
      const items = currentMonth.expenses.filter((e) => e.paymentMethod === method.id);
      const amount = items.reduce((sum, e) => sum + e.amount, 0);
      return {
        ...method,
        count: items.length,
        amount,
      };
    });
  }, [currentMonth.expenses]);

  const fixedTotal = useMemo(() => {
    return currentMonth.expenses
      .filter((e) => e.isFixed)
      .reduce((sum, e) => sum + e.amount, 0);
  }, [currentMonth.expenses]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <TopNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenExpenseModal={handleOpenNewExpense}
        onOpenBackupModal={() => setIsBackupModalOpen(true)}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-6 pb-24 md:pb-10 space-y-6">
        <BalanceHero
          activeMonth={activeMonth}
          onChangeMonth={(delta) => setActiveMonth((prev) => shiftMonthKey(prev, delta))}
          salary={totals.salary}
          extraTotal={totals.extraTotal}
          totalIncome={totals.totalIncome}
          totalExpenses={totals.totalExpenses}
          remainingBalance={totals.remainingBalance}
          consumedPercent={totals.consumedPercent}
          expenseCount={currentMonth.expenses.length}
          onSaveSalary={setMonthSalary}
          onOpenSalaryModal={() => setIsSalaryModalOpen(true)}
          onOpenMonthsComparison={() => setActiveTab('months')}
          onLoadSample={loadSampleMonth}
        />

        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-6">
              <ExpenseList
                expenses={currentMonth.expenses}
                compact
                previousMonthFixedCount={previousMonthFixedCount}
                onImportFixed={importFixedFromPreviousMonth}
                onEdit={handleOpenEditExpense}
                onDelete={deleteExpense}
                onAddNew={handleOpenNewExpense}
                onViewAll={() => setActiveTab('transactions')}
              />

              <DailySpendingChart
                activeMonth={activeMonth}
                expenses={currentMonth.expenses}
              />
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="hidden lg:block">
                <QuickExpensePanel
                  activeMonth={activeMonth}
                  currentBalance={totals.remainingBalance}
                  onAddExpense={addExpense}
                />
              </div>

              <CategoryBreakdown
                expenses={currentMonth.expenses}
                totalIncome={totals.totalIncome}
                totalExpenses={totals.totalExpenses}
              />
            </div>
          </div>
        )}

        {activeTab === 'transactions' && (
          <ExpenseList
            expenses={currentMonth.expenses}
            previousMonthFixedCount={previousMonthFixedCount}
            onImportFixed={importFixedFromPreviousMonth}
            onEdit={handleOpenEditExpense}
            onDelete={deleteExpense}
            onAddNew={handleOpenNewExpense}
          />
        )}

        {activeTab === 'months' && (
          <MonthsComparison
            activeMonth={activeMonth}
            currentMonth={currentMonth}
            defaultSalary={defaultSalary}
            allMonths={allMonths}
            onSelectMonth={(monthKey) => {
              setActiveMonth(monthKey);
              setActiveTab('overview');
            }}
            onOpenNewExpense={handleOpenNewExpense}
          />
        )}

        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-6">
              <CategoryBreakdown
                expenses={currentMonth.expenses}
                totalIncome={totals.totalIncome}
                totalExpenses={totals.totalExpenses}
              />
            </div>

            <div className="lg:col-span-5 space-y-6">
              <section className="bg-white border border-slate-200 rounded-2xl p-5">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <h2 className="text-base font-bold text-slate-900">Formas de pagamento</h2>
                  <span className="text-xs text-slate-500">Resumo mensal</span>
                </div>

                <ul className="mt-4 divide-y divide-slate-100">
                  {paymentSummary.map((item) => (
                    <li
                      key={item.id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="text-sm font-medium text-slate-900">{item.label}</div>
                        <div className="text-xs text-slate-500">
                          {item.count} {item.count === 1 ? 'lançamento' : 'lançamentos'}
                        </div>
                      </div>
                      <span className="text-sm font-semibold font-mono tabular-nums text-slate-900">
                        {formatBRL(item.amount)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-600">Despesas fixas comprometidas</span>
                  <span className="font-mono font-semibold tabular-nums text-teal-800">
                    {formatBRL(fixedTotal)}
                  </span>
                </div>
              </section>

              <DailySpendingChart
                activeMonth={activeMonth}
                expenses={currentMonth.expenses}
              />
            </div>
          </div>
        )}
      </main>

      <MobileBottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenExpenseModal={handleOpenNewExpense}
      />

      <ExpenseFormModal
        isOpen={isExpenseModalOpen}
        onClose={() => {
          setIsExpenseModalOpen(false);
          setEditingExpense(null);
        }}
        activeMonth={activeMonth}
        currentBalance={totals.remainingBalance}
        editingExpense={editingExpense}
        onSave={handleSaveExpenseModal}
      />

      <SalaryModal
        isOpen={isSalaryModalOpen}
        onClose={() => setIsSalaryModalOpen(false)}
        activeMonth={activeMonth}
        salary={currentMonth.salary}
        extraIncomes={currentMonth.extraIncomes}
        onSaveSalary={setMonthSalary}
        onAddExtraIncome={addExtraIncome}
        onRemoveExtraIncome={removeExtraIncome}
      />

      <BackupModal
        isOpen={isBackupModalOpen}
        onClose={() => setIsBackupModalOpen(false)}
        activeMonth={activeMonth}
        onExportCSV={exportCSV}
        onExportJSON={exportBackupJSON}
        onImportJSON={importBackupJSON}
        onClearMonth={clearCurrentMonth}
      />
    </div>
  );
}
