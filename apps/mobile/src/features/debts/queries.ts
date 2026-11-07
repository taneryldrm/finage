import { asc, isNull } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { useDb } from '@/db/provider';
import { debtPayments, debts } from '@/db/schema';
import { QTY } from '@/domain/assets';

export type DebtView = typeof debts.$inferSelect & { remainingMinor: number; paidMinor: number; payments: (typeof debtPayments.$inferSelect)[] };

/** TRY debts: amount_qty is lira × 10^8 → minor = qty / 10^6. */
export const qtyToMinor = (q: number) => Math.round(q / (QTY / 100));
export const minorToQty = (m: number) => Math.round(m * (QTY / 100));

export function useDebts(): DebtView[] {
  const d = useDb();
  const { data: rows } = useLiveQuery(d.select().from(debts).where(isNull(debts.deletedAt)).orderBy(asc(debts.dueDate)));
  const { data: pays } = useLiveQuery(d.select().from(debtPayments).where(isNull(debtPayments.deletedAt)).orderBy(asc(debtPayments.localDate)));
  return rows.map((r) => {
    const payments = pays.filter((p) => p.debtId === r.id);
    const paidMinor = payments.reduce((s, p) => s + qtyToMinor(p.amountQty), 0);
    return { ...r, payments, paidMinor, remainingMinor: qtyToMinor(r.amountQty) - paidMinor };
  });
}
