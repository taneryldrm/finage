import { fromLocalDate, toLocalDate } from './period';

export type Frequency = 'weekly' | 'monthly' | 'yearly';
export const FREQ_LABEL: Record<Frequency, string> = { weekly: 'Her hafta', monthly: 'Her ay', yearly: 'Her yıl' };

export type RecurringTemplate = {
  type: 'expense' | 'income';
  amount: number;
  walletId: string;
  categoryId: string | null;
  merchant: string | null;
  note?: string | null;
  /**
   * Bills like electricity: the amount (and often the exact day) changes every month. `amount` is only an estimate
   * (the last paid amount, 0 when unknown); each occurrence is entered by hand with the real figure.
   */
  variable?: boolean;
};

/** Next occurrence after `date`, keeping the anchor day (clamped to month length). */
export function advance(date: string, freq: Frequency, interval: number, anchor: string): string {
  const d = fromLocalDate(date);
  const a = fromLocalDate(anchor);
  if (freq === 'weekly') return toLocalDate(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7 * interval));
  const y = d.getFullYear() + (freq === 'yearly' ? interval : 0);
  const m = d.getMonth() + (freq === 'monthly' ? interval : 0);
  const dim = new Date(y, m + 1, 0).getDate();
  return toLocalDate(new Date(y, m, Math.min(a.getDate(), dim)));
}
