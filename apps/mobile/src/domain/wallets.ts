import { daysBetween, MONTHS_SHORT } from './period';

export type WalletType = 'cash' | 'bank' | 'credit_card' | 'other';
export const WALLET_TYPE_LABEL: Record<WalletType, string> = {
  cash: 'Cüzdan',
  bank: 'Banka hesabı',
  credit_card: 'Kredi kartı',
  other: 'Diğer',
};
export const WALLET_GROUP_LABEL: Record<WalletType, string> = {
  cash: 'Nakit',
  bank: 'Banka',
  credit_card: 'Kredi kartı',
  other: 'Diğer',
};

const clampDay = (y: number, m: number, day: number) => Math.min(day, new Date(y, m + 1, 0).getDate());

/** Next date (today or later) that falls on `day` of a month. */
export function nextDayOfMonth(day: number, now = new Date()): Date {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), clampDay(now.getFullYear(), now.getMonth(), day));
  if (thisMonth >= today) return thisMonth;
  const nm = now.getMonth() + 1;
  return new Date(now.getFullYear(), nm, clampDay(now.getFullYear(), nm, day));
}

export const dayMonth = (d: Date) => `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
export const daysUntil = (d: Date, now = new Date()) => daysBetween(now, d);
