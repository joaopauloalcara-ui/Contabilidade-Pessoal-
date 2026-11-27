const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatBRL(value: number): string {
  return brlFormatter.format(Number.isFinite(value) ? value : 0);
}

/**
 * Parses Brazilian or US numeric input strings such as "1.250,50", "1250,50", "1250.50", or "R$ 300".
 */
export function parseCurrencyInput(raw: string): number {
  if (!raw) return 0;
  const cleaned = raw.replace(/[^\d.,-]/g, '').trim();
  if (!cleaned) return 0;

  // If both dot and comma exist, assume dot is thousands separator and comma is decimal (pt-BR)
  if (cleaned.includes(',') && cleaned.includes('.')) {
    const normalized = cleaned.replace(/\./g, '').replace(',', '.');
    const parsed = Number.parseFloat(normalized);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  // If only comma exists, replace comma with dot
  if (cleaned.includes(',')) {
    const parsed = Number.parseFloat(cleaned.replace(',', '.'));
    return Number.isFinite(parsed) ? parsed : 0;
  }

  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function formatInputDecimal(value: number): string {
  if (!Number.isFinite(value) || value === 0) return '';
  return value.toFixed(2).replace('.', ',');
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentMonthKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function shiftMonthKey(monthKey: string, delta: number): string {
  const [yStr, mStr] = monthKey.split('-');
  const date = new Date(Number(yStr), Number(mStr) - 1 + delta, 1);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const SHORT_MONTHS = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
];

export function formatMonthLabel(monthKey: string): string {
  const [yStr, mStr] = monthKey.split('-');
  const mIdx = Number(mStr) - 1;
  const name = MONTH_NAMES[mIdx] ?? 'Mês';
  return `${name} ${yStr}`;
}

export function formatShortDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const day = Number(parts[2]);
  const mIdx = Number(parts[1]) - 1;
  const month = SHORT_MONTHS[mIdx] ?? parts[1];
  return `${String(day).padStart(2, '0')} ${month}`;
}

export function getDaysInMonth(monthKey: string): number {
  const [yStr, mStr] = monthKey.split('-');
  return new Date(Number(yStr), Number(mStr), 0).getDate();
}

export function getRemainingDaysInMonth(monthKey: string): number {
  const currentKey = getCurrentMonthKey();
  const totalDays = getDaysInMonth(monthKey);
  if (monthKey === currentKey) {
    const today = new Date().getDate();
    return Math.max(1, totalDays - today + 1);
  }
  if (monthKey > currentKey) {
    return totalDays;
  }
  return 0;
}

export function defaultDateForMonth(monthKey: string): string {
  const currentKey = getCurrentMonthKey();
  if (monthKey === currentKey) {
    return getTodayISO();
  }
  return `${monthKey}-01`;
}
