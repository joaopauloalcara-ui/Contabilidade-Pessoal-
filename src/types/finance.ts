export type CategoryId =
  | 'moradia'
  | 'alimentacao'
  | 'transporte'
  | 'saude'
  | 'lazer'
  | 'contas'
  | 'educacao'
  | 'outros';

export type PaymentMethod = 'pix' | 'debito' | 'credito' | 'dinheiro';

export type ActiveTab = 'overview' | 'transactions' | 'months' | 'categories';

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: CategoryId;
  paymentMethod: PaymentMethod;
  date: string; // YYYY-MM-DD
  isFixed?: boolean;
  createdAt: number;
}

export interface ExtraIncome {
  id: string;
  description: string;
  amount: number;
  date: string; // YYYY-MM-DD
}

export interface MonthBudget {
  monthKey: string; // YYYY-MM
  salary: number;
  extraIncomes: ExtraIncome[];
  expenses: Expense[];
}

export interface BudgetStore {
  defaultSalary: number;
  months: Record<string, MonthBudget>;
}

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  color: string;
  bgTint: string;
  textTint: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'moradia',
    label: 'Moradia',
    color: '#0F766E',
    bgTint: 'bg-teal-50',
    textTint: 'text-teal-700',
  },
  {
    id: 'alimentacao',
    label: 'Alimentação',
    color: '#D97706',
    bgTint: 'bg-amber-50',
    textTint: 'text-amber-700',
  },
  {
    id: 'transporte',
    label: 'Transporte',
    color: '#0284C7',
    bgTint: 'bg-sky-50',
    textTint: 'text-sky-700',
  },
  {
    id: 'contas',
    label: 'Contas e Serviços',
    color: '#4F46E5',
    bgTint: 'bg-indigo-50',
    textTint: 'text-indigo-700',
  },
  {
    id: 'saude',
    label: 'Saúde',
    color: '#16A34A',
    bgTint: 'bg-emerald-50',
    textTint: 'text-emerald-700',
  },
  {
    id: 'lazer',
    label: 'Lazer',
    color: '#E11D48',
    bgTint: 'bg-rose-50',
    textTint: 'text-rose-700',
  },
  {
    id: 'educacao',
    label: 'Educação',
    color: '#7C3AED',
    bgTint: 'bg-violet-50',
    textTint: 'text-violet-700',
  },
  {
    id: 'outros',
    label: 'Outros',
    color: '#475569',
    bgTint: 'bg-slate-100',
    textTint: 'text-slate-700',
  },
];

export const PAYMENT_METHODS: { id: PaymentMethod; label: string }[] = [
  { id: 'pix', label: 'Pix' },
  { id: 'debito', label: 'Débito' },
  { id: 'credito', label: 'Crédito' },
  { id: 'dinheiro', label: 'Dinheiro' },
];

export function getCategoryMeta(id: CategoryId): CategoryMeta {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];
}

export function getPaymentLabel(id: PaymentMethod): string {
  return PAYMENT_METHODS.find((m) => m.id === id)?.label ?? 'Pix';
}
