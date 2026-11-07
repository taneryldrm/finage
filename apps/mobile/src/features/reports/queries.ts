import { and, eq, gte, isNull, lt } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { useDb } from '@/db/provider';
import { categories, installmentPlans, transactions } from '@/db/schema';
import { toLocalDate } from '@/domain/period';

export type RTx = { type: string; amount: number; categoryId: string | null; categoryKey: string | null; categoryName: string | null; merchant: string | null; localDate: string };

/** Income/expense rows between two local dates (inclusive/exclusive). */
export function useRangeTx(from: Date, to: Date): RTx[] {
  const d = useDb();
  const f = toLocalDate(from);
  const t = toLocalDate(to);
  return useLiveQuery(
    d
      .select({
        type: transactions.type,
        amount: transactions.amountBaseMinor,
        categoryId: transactions.categoryId,
        categoryKey: categories.systemKey,
        categoryName: categories.name,
        merchant: transactions.merchantNormalized,
        localDate: transactions.localDate,
      })
      .from(transactions)
      .leftJoin(categories, eq(categories.id, transactions.categoryId))
      .where(and(isNull(transactions.deletedAt), gte(transactions.localDate, f), lt(transactions.localDate, t))),
    [f, t],
  ).data;
}

export function useUpcomingInstallments() {
  const d = useDb();
  const today = toLocalDate(new Date());
  return useLiveQuery(
    d
      .select({ tx: transactions, category: categories.name, count: installmentPlans.count })
      .from(transactions)
      .innerJoin(installmentPlans, eq(installmentPlans.id, transactions.installmentPlanId))
      .leftJoin(categories, eq(categories.id, transactions.categoryId))
      .where(and(isNull(transactions.deletedAt), gte(transactions.localDate, today)))
      .orderBy(transactions.localDate),
  ).data;
}
