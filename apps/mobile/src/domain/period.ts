/** Local-date helpers. Dates are 'YYYY-MM-DD' strings in the user's local day (docs/06 §8.2). */

export const pad = (n: number) => n.toString().padStart(2, '0');
export const toLocalDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromLocalDate = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const daysInMonth = (y: number, m0: number) => new Date(y, m0 + 1, 0).getDate();

/** Start of the period that contains `date`, given the month start day (1–31, clamped to month length). */
export function periodStart(date: Date, monthStartDay: number): Date {
  const y = date.getFullYear();
  const m = date.getMonth();
  const startThis = Math.min(monthStartDay, daysInMonth(y, m));
  if (date.getDate() >= startThis) return new Date(y, m, startThis);
  const pm = m === 0 ? 11 : m - 1;
  const py = m === 0 ? y - 1 : y;
  return new Date(py, pm, Math.min(monthStartDay, daysInMonth(py, pm)));
}

/** First day of the next period. */
export function periodEnd(date: Date, monthStartDay: number): Date {
  const s = periodStart(date, monthStartDay);
  const nm = s.getMonth() === 11 ? 0 : s.getMonth() + 1;
  const ny = s.getMonth() === 11 ? s.getFullYear() + 1 : s.getFullYear();
  return new Date(ny, nm, Math.min(monthStartDay, daysInMonth(ny, nm)));
}

export const periodKey = (date: Date, monthStartDay: number) => toLocalDate(periodStart(date, monthStartDay));

export const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
export const MONTHS_SHORT = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

/** "6 Kas" */
export const shortDate = (s: string) => {
  const d = fromLocalDate(s);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
};

/**
 * Label of a period. Calendar months read "Kasım 2026"; a payday-based period (start day ≠ 1) shows its real range,
 * "25 Eki – 24 Kas", so it never looks like the previous month.
 */
export const periodLabel = (start: Date, monthStartDay = 1) => {
  if (monthStartDay === 1 || start.getDate() === 1) return `${MONTHS[start.getMonth()]} ${start.getFullYear()}`;
  const end = periodEnd(start, monthStartDay);
  const last = new Date(end.getFullYear(), end.getMonth(), end.getDate() - 1);
  return `${start.getDate()} ${MONTHS_SHORT[start.getMonth()]} – ${last.getDate()} ${MONTHS_SHORT[last.getMonth()]}`;
};

export const daysBetween = (a: Date, b: Date) =>
  Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000);

export const addDaysLocal = (s: string, n: number) => {
  const d = fromLocalDate(s);
  return toLocalDate(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n));
};
