import { asc, isNull, sql } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { useDb } from '@/db/provider';
import { transactions, wallets } from '@/db/schema';

export type WalletWithBalance = typeof wallets.$inferSelect & { balance: number };

/** Balance = initial + income − expense − transfers out + transfers in ± adjustments (docs/07 §3). */
export function useWalletsWithBalance() {
  const d = useDb();
  const { data: ws } = useLiveQuery(d.select().from(wallets).where(isNull(wallets.archivedAt)).orderBy(asc(wallets.sortOrder)));
  const { data: flows } = useLiveQuery(
    d
      .select({
        walletId: transactions.walletId,
        toWalletId: transactions.toWalletId,
        type: transactions.type,
        amount: sql<number>`sum(${transactions.amountMinor})`,
        toAmount: sql<number>`sum(coalesce(${transactions.toAmountMinor}, ${transactions.amountMinor}))`,
      })
      .from(transactions)
      .where(isNull(transactions.deletedAt))
      .groupBy(transactions.walletId, transactions.toWalletId, transactions.type),
  );
  const delta = new Map<string, number>();
  const add = (id: string | null, v: number) => id && delta.set(id, (delta.get(id) ?? 0) + v);
  for (const f of flows) {
    if (f.type === 'income' || f.type === 'adjustment') add(f.walletId, f.amount);
    else if (f.type === 'expense') add(f.walletId, -f.amount);
    else if (f.type === 'transfer') {
      add(f.walletId, -f.amount);
      add(f.toWalletId, f.toAmount);
    }
  }
  return ws.map((w) => ({ ...w, balance: w.initialBalanceMinor + (delta.get(w.id) ?? 0) })) as WalletWithBalance[];
}
