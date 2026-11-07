import { and, count, eq, isNotNull, isNull, sql } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { useDb } from '@/db/provider';
import { categories, goals, recurringRules, subscriptions, transactions, wallets } from '@/db/schema';

/** Live numbers for the Menü screen (docs/07 §3 computed values). */
export function useMenuStats() {
  const d = useDb();
  const { data: walletRows } = useLiveQuery(
    d
      .select({
        initial: sql<number>`coalesce(sum(${wallets.initialBalanceMinor}), 0)`,
      })
      .from(wallets)
      .where(isNull(wallets.archivedAt)),
  );
  const { data: flow } = useLiveQuery(
    d
      .select({
        income: sql<number>`coalesce(sum(case when ${transactions.type} = 'income' then ${transactions.amountBaseMinor} else 0 end), 0)`,
        expense: sql<number>`coalesce(sum(case when ${transactions.type} = 'expense' then ${transactions.amountBaseMinor} else 0 end), 0)`,
      })
      .from(transactions)
      .where(isNull(transactions.deletedAt)),
  );
  const { data: goalCount } = useLiveQuery(
    d.select({ n: count() }).from(goals).where(and(eq(goals.status, 'active'), isNull(goals.deletedAt))),
  );
  const { data: subs } = useLiveQuery(
    d
      .select({
        monthly: sql<number>`coalesce(sum(case ${subscriptions.cycle} when 'weekly' then ${subscriptions.amountMinor} * 52 / 12 when 'yearly' then ${subscriptions.amountMinor} / 12 else ${subscriptions.amountMinor} end), 0)`,
      })
      .from(subscriptions)
      .where(and(eq(subscriptions.status, 'active'), isNull(subscriptions.deletedAt))),
  );
  const { data: rules } = useLiveQuery(d.select({ n: count() }).from(recurringRules).where(isNull(recurringRules.deletedAt)));
  const { data: cats } = useLiveQuery(
    d.select({ n: count() }).from(categories).where(and(eq(categories.isHidden, false), isNull(categories.deletedAt))),
  );
  const { data: deleted } = useLiveQuery(d.select({ n: count() }).from(transactions).where(isNotNull(transactions.deletedAt)));

  const walletsTotal = (walletRows[0]?.initial ?? 0) + (flow[0]?.income ?? 0) - (flow[0]?.expense ?? 0);
  const assetsTotal = 0;
  const debtsNet = 0;
  return {
    netWorth: walletsTotal + assetsTotal + debtsNet,
    walletsTotal,
    assetsTotal,
    debtsNet,
    activeGoals: goalCount[0]?.n ?? 0,
    subscriptionsMonthly: subs[0]?.monthly ?? 0,
    recurringRules: rules[0]?.n ?? 0,
    categories: cats[0]?.n ?? 0,
    deleted: deleted[0]?.n ?? 0,
  };
}
