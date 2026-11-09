import { and, desc, eq, inArray, isNull } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { useDb } from '@/db/provider';
import { categories, installmentPlans, profile, transactions, wallets } from '@/db/schema';
import { daysBetween, periodEnd, periodKey, periodLabel, periodStart } from '@/domain/period';
import { nextDayOfMonth } from '@/domain/wallets';

export type HomeTx = {
  id: string;
  type: 'expense' | 'income';
  amount: number;
  title: string;
  category: string;
  localDate: string;
  walletId: string;
  walletName: string;
  walletOrder: number;
  installmentNo: number | null;
  installmentCount: number | null;
};

/** Live data for the current period (FR-HOME-01/02). */
export function usePeriodData(now = new Date()) {
  const d = useDb();
  const { data: me } = useLiveQuery(d.select().from(profile).where(eq(profile.id, 'me')));
  const monthStartDay = me[0]?.monthStartDay ?? 1;
  const key = periodKey(now, monthStartDay);

  const { data: rows, updatedAt: rowsAt } = useLiveQuery(
    d
      .select({
        id: transactions.id,
        type: transactions.type,
        amount: transactions.amountBaseMinor,
        merchant: transactions.merchantNormalized,
        note: transactions.note,
        categoryName: categories.name,
        localDate: transactions.localDate,
        walletId: wallets.id,
        walletName: wallets.name,
        walletOrder: wallets.sortOrder,
        installmentNo: transactions.installmentNo,
        installmentCount: installmentPlans.count,
      })
      .from(transactions)
      .leftJoin(categories, eq(categories.id, transactions.categoryId))
      .innerJoin(wallets, eq(wallets.id, transactions.walletId))
      .leftJoin(installmentPlans, eq(installmentPlans.id, transactions.installmentPlanId))
      .where(
        and(
          eq(transactions.periodKey, key),
          isNull(transactions.deletedAt),
          inArray(transactions.type, ['expense', 'income']),
        ),
      )
      .orderBy(desc(transactions.localDate), desc(transactions.createdAt)),
    [key],
  );

  const txs: HomeTx[] = rows.map((r) => ({
    id: r.id,
    type: r.type as 'expense' | 'income',
    amount: r.amount,
    title: r.merchant ?? r.categoryName ?? (r.type === 'income' ? 'Gelir' : 'Gider'),
    category: r.categoryName ?? 'Diğer',
    localDate: r.localDate,
    walletId: r.walletId,
    walletName: r.walletName,
    walletOrder: r.walletOrder,
    installmentNo: r.installmentNo,
    installmentCount: r.installmentCount,
  }));

  const income = txs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expense = txs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const start = periodStart(now, monthStartDay);
  const end = periodEnd(now, monthStartDay);
  const payday = me[0]?.payday ?? null;
  const daysLeft = Math.max(1, payday ? daysBetween(now, nextDayOfMonth(payday, new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1))) + 0 : daysBetween(now, end));
  // A past period (filter) is complete: average over all its days, not up to the 15th used to pick it.
  const isPast = end.getTime() <= Date.now();
  const daysPassed = Math.max(1, isPast ? daysBetween(start, end) : daysBetween(start, now) + 1);
  const remaining = income - expense;

  return {
    // Both the profile and the period rows must have loaded once; before that the screen must not show 0 ₺.
    ready: me.length > 0 && rowsAt !== undefined,
    endDate: end.toISOString(),
    hasPayday: me[0]?.payday != null,
    label: periodLabel(start, monthStartDay),
    txs,
    income,
    expense,
    remaining,
    daysLeft,
    /** FR-HOME-02 (recurring/installment/goal deductions are added with those modules). */
    dailyAllowance: income > 0 ? Math.max(0, Math.floor(remaining / daysLeft)) : null,
    dailyAverage: Math.floor(expense / daysPassed),
  };
}
