import type { DB } from '@/db/client';
import type { ParsedReceipt } from '@/domain/receipt';
import { fromLocalDate, toLocalDate } from '@/domain/period';
import { aiCategories, aiConsent, aiTask } from '@/lib/ai';

type AiReceipt = { merchant: string | null; date: string | null; total: number | null; vat: number | null; items: { name: string; qty: number; price: number }[]; category_key: string };

/** T2 — when the on-device parser cannot find the total, let the AI read the (already masked) receipt text. */
export async function improveWithAi(d: DB, text: string, local: ParsedReceipt): Promise<ParsedReceipt & { categoryId?: string | null; ai?: boolean }> {
  if (local.total !== null || !text.trim() || !(await aiConsent(d))) return local;
  const cats = await aiCategories(d, 'expense');
  // Card numbers never leave the phone.
  const masked = text.replace(/\b(?:\d[ -]?){12,19}\b/g, '**** ****').slice(0, 4000);
  const r = await aiTask<AiReceipt>('parse_receipt', { text: masked, today: toLocalDate(new Date()), categories: cats.map(({ key, name }) => ({ key, name })) }, 'receipt');
  if (!r.ok || r.data.total === null) return local;
  return {
    merchant: r.data.merchant ?? local.merchant,
    total: Math.round(r.data.total * 100),
    vat: r.data.vat !== null ? Math.round(r.data.vat * 100) : local.vat,
    date: r.data.date && /^\d{4}-\d{2}-\d{2}$/.test(r.data.date) ? fromLocalDate(r.data.date) : local.date,
    items: r.data.items.length ? r.data.items.slice(0, 80).map((i) => ({ name: i.name.slice(0, 40), price: Math.round(i.price * 100) })) : local.items,
    categoryId: cats.find((c) => c.key === r.data.category_key)?.id ?? null,
    ai: true,
  };
}
