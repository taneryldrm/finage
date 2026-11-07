import { and, eq, gte, isNull, sql } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { useDb } from '@/db/provider';
import { categories, limits, profile, transactions } from '@/db/schema';
import { daysBetween, periodEnd, periodKey, periodStart, toLocalDate } from '@/domain/period';

export type LimitView = {
  id: string;
  scope: 'total' | 'category' | 'tag';
  categoryId: string | null;
  name: string;
  amount: number;
  spent: number;
  rollover: boolean;
};

/** Current-period limits with spending (docs/03 M08). */
export function useLimits(now = new Date()) {
  const d = useDb();
  const { data: me } = useLiveQuery(d.select().from(profile).where(eq(profile.id, 'me')));
  const msd = me[0]?.monthStartDay ?? 1;
  const key = periodKey(now, msd);
  const start = periodStart(now, msd);
  const end = periodEnd(now, msd);
  const { data: rows } = useLiveQuery(
    d.select({ l: limits, name: categories.name }).from(limits).leftJoin(categories, eq(categories.id, limits.categoryId)).where(isNull(limits.deletedAt)),
  );
  const { data: spend } = useLiveQuery(
    d
      .select({ categoryId: transactions.categoryId, total: sql<number>`sum(${transactions.amountBaseMinor})` })
      .from(transactions)
      .where(and(eq(transactions.periodKey, key), eq(transactions.type, 'expense'), isNull(transactions.deletedAt)))
      .groupBy(transactions.categoryId),
    [key],
  );
  const totalSpent = spend.reduce((s, r) => s + r.total, 0);
  const list: LimitView[] = rows.map(({ l, name }) => ({
    id: l.id,
    scope: l.scope,
    categoryId: l.categoryId,
    name: l.scope === 'total' ? 'Toplam limit' : (name ?? 'Kategori'),
    amount: l.amountMinor,
    spent: l.scope === 'total' ? totalSpent : (spend.find((s) => s.categoryId === l.categoryId)?.total ?? 0),
    rollover: l.rollover,
  }));
  const periodDays = daysBetween(start, end);
  const elapsed = Math.min(1, (daysBetween(start, now) + 1) / periodDays);
  return { list, start, end, periodDays, elapsed, key, msd };
}

/** Average monthly spend per category over the last 3 full months (for LIM-02/03). */
export function useCategoryAverages(now = new Date()) {
  const d = useDb();
  const from = toLocalDate(new Date(now.getFullYear(), now.getMonth() - 3, 1));
  const to = toLocalDate(new Date(now.getFullYear(), now.getMonth(), 1));
  const { data } = useLiveQuery(
    d
      .select({ categoryId: transactions.categoryId, total: sql<number>`sum(${transactions.amountBaseMinor})` })
      .from(transactions)
      .where(and(eq(transactions.type, 'expense'), isNull(transactions.deletedAt), gte(transactions.localDate, from), sql`${transactions.localDate} < ${to}`))
      .groupBy(transactions.categoryId),
  );
  return new Map(data.map((r) => [r.categoryId, Math.round(r.total / 3)]));
}

export function useExpenseCategories() {
  const d = useDb();
  return useLiveQuery(d.select().from(categories).where(and(eq(categories.kind, 'expense'), eq(categories.isHidden, false))).orderBy(categories.sortOrder)).data;
}

