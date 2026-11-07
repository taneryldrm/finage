import { addDaysLocal, fromLocalDate, toLocalDate } from './period';

export type Cycle = 'weekly' | 'monthly' | 'yearly';
export const CYCLE_LABEL: Record<Cycle, string> = { weekly: 'Her hafta', monthly: 'Her ay', yearly: 'Her yıl' };

export const SERVICES: { key: string; name: string; desc: string; keywords: string[] }[] = [
  { key: 'netflix', name: 'Netflix', desc: 'Dizi ve film', keywords: ['netflix'] },
  { key: 'disney', name: 'Disney+', desc: 'Dizi ve film', keywords: ['disney'] },
  { key: 'prime', name: 'Amazon Prime', desc: 'Alışveriş, video', keywords: ['amazon prime', 'prime video'] },
  { key: 'max', name: 'Max', desc: 'Dizi ve film', keywords: ['max', 'hbo'] },
  { key: 'exxen', name: 'Exxen', desc: 'Dizi, spor', keywords: ['exxen'] },
  { key: 'google_one', name: 'Google One', desc: 'Depolama', keywords: ['google one', 'google storage'] },
  { key: 'spotify', name: 'Spotify', desc: 'Müzik', keywords: ['spotify'] },
  { key: 'youtube', name: 'YouTube Premium', desc: 'Video, müzik', keywords: ['youtube'] },
  { key: 'icloud', name: 'iCloud', desc: 'Depolama', keywords: ['icloud', 'apple.com/bill'] },
  { key: 'apple_music', name: 'Apple Music', desc: 'Müzik', keywords: ['apple music'] },
  { key: 'blutv', name: 'BluTV', desc: 'Dizi ve film', keywords: ['blutv', 'blu tv'] },
  { key: 'chatgpt', name: 'ChatGPT Plus', desc: 'Yapay zekâ', keywords: ['chatgpt', 'openai'] },
  { key: 'gym', name: 'Spor salonu', desc: 'Spor', keywords: ['spor salonu', 'gym', 'macfit'] },
];

/** Advance a renewal date until it is today or later. */
export function nextRenewal(anchor: string, cycle: Cycle, today = toLocalDate(new Date())): string {
  let d = anchor;
  for (let i = 0; d < today && i < 1000; i++) {
    const x = fromLocalDate(d);
    d = cycle === 'weekly' ? addDaysLocal(d, 7) : cycle === 'yearly' ? toLocalDate(new Date(x.getFullYear() + 1, x.getMonth(), x.getDate())) : toLocalDate(new Date(x.getFullYear(), x.getMonth() + 1, x.getDate()));
  }
  return d;
}

export const monthlyEquivalent = (amount: number, cycle: Cycle) => (cycle === 'weekly' ? Math.round((amount * 52) / 12) : cycle === 'yearly' ? Math.round(amount / 12) : amount);

type Tx = { merchant: string | null; amount: number; localDate: string; walletName?: string | null };

/**
 * Recurring-charge detection (docs/03 M14): same merchant in ≥3 different months over the last 4,
 * amounts within ±25 % of the median. Returns merchants not already tracked.
 */
export function detectSubscriptions(txs: Tx[], tracked: Set<string>) {
  const byMerchant = new Map<string, Tx[]>();
  for (const t of txs) {
    if (!t.merchant) continue;
    const k = t.merchant.toLocaleLowerCase('tr-TR');
    if (tracked.has(k)) continue;
    byMerchant.set(k, [...(byMerchant.get(k) ?? []), t]);
  }
  const out: { merchant: string; avg: number; count: number; txs: Tx[] }[] = [];
  for (const [, list] of byMerchant) {
    const months = new Set(list.map((t) => t.localDate.slice(0, 7)));
    if (months.size < 3) continue;
    const amounts = list.map((t) => t.amount).sort((a, b) => a - b);
    const median = amounts[Math.floor(amounts.length / 2)];
    if (!amounts.every((a) => Math.abs(a - median) <= median * 0.25)) continue;
    const sorted = [...list].sort((a, b) => b.localDate.localeCompare(a.localDate));
    out.push({ merchant: sorted[0].merchant!, avg: Math.round(amounts.reduce((s, a) => s + a, 0) / amounts.length), count: months.size, txs: sorted.slice(0, 3) });
  }
  return out;
}
