import { MONTHS, MONTHS_SHORT, daysBetween, fromLocalDate } from '@/domain/period';

export const dueLabel = (due: string | null, now = new Date()) => {
  if (!due) return 'Vadesiz';
  const d = fromLocalDate(due);
  const n = daysBetween(now, d);
  return `Vade ${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} · ${n >= 0 ? `${n} gün` : `${-n} gün geçti`}`;
};
export const longLocal = (s: string) => {
  const d = fromLocalDate(s);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
};
export const fullLocal = (s: string) => {
  const d = fromLocalDate(s);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};
