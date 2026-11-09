import { and, count, eq, isNotNull, isNull, sql } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { useDb } from '@/db/provider';
import { categories, goals, recurringRules, subscriptions, transactions } from '@/db/schema';
import { useAssets } from '@/features/assets/queries';
import { useDebts } from '@/features/debts/queries';
import { useWalletsWithBalance } from '@/features/wallets/queries';

/** Live numbers for the Menü screen (docs/07 §3 computed values). */
export function useMenuStats() {
  const d = useDb();
  // Same sources as the Cüzdanlar / Varlıklar / Borç ekranları so the numbers always match (docs/07 §3).
  const walletsTotal = useWalletsWithBalance().reduce((sum, w) => sum + w.balance, 0);
  const assetsTotal = useAssets().reduce((sum, a) => sum + a.value, 0);
  const debtsNet = useDebts()
    .filter((x) => x.status === 'open' && x.remainingMinor > 0)
    .reduce((sum, x) => sum + (x.direction === 'lent' ? x.remainingMinor : -x.remainingMinor), 0);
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
