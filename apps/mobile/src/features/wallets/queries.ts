import { asc, isNull, sql } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { useDb } from '@/db/provider';
import { transactions, wallets } from '@/db/schema';
import { toLocalDate } from '@/domain/period';

/**
 * `balance` counts only what happened up to today; `pending` is the net effect of future-dated rows
 * (installments, scheduled entries). Credit-card limit usage should look at `balance + pending`.
 */
export type WalletWithBalance = typeof wallets.$inferSelect & { balance: number; pending: number };

/** Balance = initial + income − expense − transfers out + transfers in ± adjustments (docs/07 §3). */
export function useWalletsWithBalance() {
  const d = useDb();
  const { data: ws } = useLiveQuery(d.select().from(wallets).where(isNull(wallets.archivedAt)).orderBy(asc(wallets.sortOrder)));
  const today = toLocalDate(new Date());
  const { data: flows } = useLiveQuery(
    d
      .select({
        future: sql<number>`(${transactions.localDate} > ${today})`,
        walletId: transactions.walletId,
        toWalletId: transactions.toWalletId,
        type: transactions.type,
        amount: sql<number>`sum(${transactions.amountMinor})`,
        toAmount: sql<number>`sum(coalesce(${transactions.toAmountMinor}, ${transactions.amountMinor}))`,
      })
      .from(transactions)
      .where(isNull(transactions.deletedAt))
      .groupBy(transactions.walletId, transactions.toWalletId, transactions.type, sql`(${transactions.localDate} > ${today})`),
    [today],
  );
  const delta = new Map<string, number>();
  const later = new Map<string, number>();
  for (const f of flows) {
    const target = f.future ? later : delta;
    const add = (id: string | null, v: number) => id && target.set(id, (target.get(id) ?? 0) + v);
    if (f.type === 'income' || f.type === 'adjustment') add(f.walletId, f.amount);
    else if (f.type === 'expense') add(f.walletId, -f.amount);
    else if (f.type === 'transfer') {
      add(f.walletId, -f.amount);
      add(f.toWalletId, f.toAmount);
    }
  }
  return ws.map((w) => ({ ...w, balance: w.initialBalanceMinor + (delta.get(w.id) ?? 0), pending: later.get(w.id) ?? 0 })) as WalletWithBalance[];
}

/**
 * Card's available limit right now. The entered value moves with every card entry since (a spend lowers it, a payment
 * raises it), including future installments, which already block the limit. Without an entered value it falls back to
 * limit − debt. null when neither is known. Banks can let the debt exceed the limit, so the three are kept separately.
 */
export function availableLimit(w: Pick<WalletWithBalance, 'type' | 'balance' | 'pending' | 'initialBalanceMinor' | 'creditLimitMinor' | 'availableInitialMinor'>) {
  if (w.type !== 'credit_card') return null;
  const moved = w.balance + w.pending - w.initialBalanceMinor;
  if (w.availableInitialMinor != null) return w.availableInitialMinor + moved;
  if (w.creditLimitMinor) return w.creditLimitMinor + w.balance + w.pending;
  return null;
}
