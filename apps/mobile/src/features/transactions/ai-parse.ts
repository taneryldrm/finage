import { isNull } from 'drizzle-orm';

import type { DB } from '@/db/client';
import { merchantRules, wallets } from '@/db/schema';
import { fromLocalDate, toLocalDate } from '@/domain/period';
import { aiCategories, aiTask, type AiFailure } from '@/lib/ai';

type AiTx = {
  type: 'expense' | 'income' | 'transfer';
  amount: number;
  currency: string;
  date: string;
  merchant: string | null;
  category_key: string;
  wallet_name: string | null;
  installments: number;
  note: string | null;
};

export type AiParsed = { kind: 'expense' | 'income' | 'transfer'; amount: number; date: Date; merchant: string | null; categoryId: string | null; walletId: string | null; installments: number; note: string | null };

/** T1 — free-form entry the local parser could not read (docs/05 §4). */
export async function parseWithAi(d: DB, text: string): Promise<{ ok: true; tx: AiParsed } | { ok: false; reason: AiFailure | 'empty'; clarification?: string }> {
  const cats = await aiCategories(d);
  const ws = await d.select({ id: wallets.id, name: wallets.name }).from(wallets).where(isNull(wallets.archivedAt));
  const rules = await d.select({ merchant: merchantRules.merchantNormalized, categoryId: merchantRules.categoryId }).from(merchantRules).limit(50);
  const keyOf = (id: string) => cats.find((c) => c.id === id)?.key;
  const r = await aiTask<{ transactions: AiTx[]; clarification: string | null }>(
    'parse_transaction',
    {
      text: text.slice(0, 500),
      today: toLocalDate(new Date()),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'Europe/Istanbul',
      categories: cats.map(({ key, name }) => ({ key, name })),
      wallets: ws.map((w) => w.name).slice(0, 30),
      rules: rules.flatMap((x) => (keyOf(x.categoryId) ? [{ merchant: x.merchant.slice(0, 60), category_key: keyOf(x.categoryId)! }] : [])),
    },
    'nl',
  );
  if (!r.ok) return r;
  const t = r.data.transactions[0];
  if (!t || !(t.amount > 0)) return { ok: false, reason: 'empty', clarification: r.data.clarification ?? undefined };
  const now = new Date();
  const date = /^\d{4}-\d{2}-\d{2}$/.test(t.date) ? fromLocalDate(t.date) : now;
  date.setHours(now.getHours(), now.getMinutes());
  const wallet = t.wallet_name ? ws.find((w) => w.name.toLocaleLowerCase('tr-TR') === t.wallet_name!.toLocaleLowerCase('tr-TR')) : undefined;
  return {
    ok: true,
    tx: {
      kind: t.type,
      amount: Math.round(t.amount * 100),
      date,
      merchant: t.merchant?.trim() || null,
      categoryId: cats.find((c) => c.key === t.category_key)?.id ?? null,
      walletId: wallet?.id ?? null,
      installments: Math.max(1, Math.min(36, t.installments || 1)),
      note: t.note,
    },
  };
}
