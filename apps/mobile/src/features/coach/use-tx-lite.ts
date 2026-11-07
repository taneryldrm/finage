import { and, eq, gte, isNull } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { useDb } from '@/db/provider';
import { categories, transactions } from '@/db/schema';
import type { TxLite } from '@/domain/insights';
import { toLocalDate } from '@/domain/period';

/** Last ~4 months of expenses/income in the light shape used by on-device insight rules. */
export function useTxLite(): TxLite[] {
  const d = useDb();
  const now = new Date();
  const since = toLocalDate(new Date(now.getFullYear(), now.getMonth() - 4, 1));
  const { data } = useLiveQuery(
    d
      .select({
        type: transactions.type,
        amount: transactions.amountBaseMinor,
        categoryKey: categories.systemKey,
        categoryName: categories.name,
        merchant: transactions.merchantNormalized,
        localDate: transactions.localDate,
      })
      .from(transactions)
      .leftJoin(categories, eq(categories.id, transactions.categoryId))
      .where(and(isNull(transactions.deletedAt), gte(transactions.localDate, since))),
  );
  return data;
}
