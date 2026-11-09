import { and, desc, eq, gte, isNull, lte, ne } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { useDb } from '@/db/provider';
import { subscriptionPrices, subscriptions, transactions, wallets } from '@/db/schema';
import { toLocalDate } from '@/domain/period';
import { detectSubscriptions, monthlyEquivalent, nextRenewal } from '@/domain/subscriptions';

export function useSubscriptions() {
  const d = useDb();
  const { data: rows } = useLiveQuery(
    d.select().from(subscriptions).where(and(isNull(subscriptions.deletedAt), ne(subscriptions.status, 'ignored'))).orderBy(desc(subscriptions.amountMinor)),
  );
  const { data: hist } = useLiveQuery(d.select().from(subscriptionPrices).orderBy(desc(subscriptionPrices.effectiveDate)));
  return rows.map((s) => {
    const prices = hist.filter((h) => h.subscriptionId === s.id);
    const prev = prices[1];
    const increasePct = prev && prev.amountMinor < s.amountMinor ? Math.round(((s.amountMinor - prev.amountMinor) / prev.amountMinor) * 100) : 0;
    return { ...s, next: nextRenewal(s.nextRenewalDate, s.cycle), monthly: monthlyEquivalent(s.amountMinor, s.cycle), prices, increasePct };
  });
}

/** Detected recurring merchants from the last 4 months that are not tracked yet (SUB-04). */
export function useDetected() {
  const d = useDb();
  const since = toLocalDate(new Date(new Date().getFullYear(), new Date().getMonth() - 4, 1));
  const today = toLocalDate(new Date());
  const { data: txs } = useLiveQuery(
    d
      .select({ merchant: transactions.merchantNormalized, amount: transactions.amountBaseMinor, localDate: transactions.localDate, walletName: wallets.name })
      .from(transactions)
      .leftJoin(wallets, eq(wallets.id, transactions.walletId))
      .where(
        and(
          eq(transactions.type, 'expense'),
          isNull(transactions.deletedAt),
          gte(transactions.localDate, since),
          // Installments repeat monthly by design and future rows have not been paid: neither is a subscription signal.
          isNull(transactions.installmentPlanId),
          lte(transactions.localDate, today),
        ),
      ),
    [today],
  );
  const { data: subs } = useLiveQuery(d.select({ m: subscriptions.merchantNormalized }).from(subscriptions));
  return detectSubscriptions(txs, new Set(subs.map((s) => s.m.toLocaleLowerCase('tr-TR'))));
}
