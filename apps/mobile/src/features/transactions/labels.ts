import { daysBetween, toLocalDate } from '@/domain/period';

const hhmm = (d: Date) => `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;

/** "Bugün 20:30" · "Dün 20:30" · "6 Kas 20:30" */
export function dateTimeLabel(d: Date, now = new Date()) {
  const diff = daysBetween(d, now);
  if (diff === 0) return `Bugün ${hhmm(d)}`;
  if (diff === 1) return `Dün ${hhmm(d)}`;
  const months = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
  return `${d.getDate()} ${months[d.getMonth()]} ${hhmm(d)}`;
}

export const sameDay = (a: Date, b: Date) => toLocalDate(a) === toLocalDate(b);
