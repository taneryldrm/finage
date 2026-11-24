import { and, isNull, lte } from 'drizzle-orm';
import { eq } from 'drizzle-orm';

import type { DB } from '@/db/client';
import { recurringRules } from '@/db/schema';
import { fromLocalDate, toLocalDate } from '@/domain/period';
import { advance, type RecurringTemplate } from '@/domain/recurring';
import { createTransaction } from '@/features/transactions/service';

/** Creates due transactions for `auto` rules (runs at app start). `confirm` rules wait for the user (TRX-05). */
export async function runRecurring(d: DB, today = toLocalDate(new Date())) {
  const due = await d
    .select()
    .from(recurringRules)
    .where(and(isNull(recurringRules.deletedAt), isNull(recurringRules.pausedAt), lte(recurringRules.nextRunDate, today)));
  for (const r of due) {
    const t = r.template as RecurringTemplate;
    // Variable bills are never written automatically: the real amount is only known once paid.
    if (r.mode !== 'auto' || t.variable) continue;
    let next = r.nextRunDate;
    for (let i = 0; next <= today && (!r.endDate || next <= r.endDate) && i < 24; i++) {
      const date = fromLocalDate(next);
      date.setHours(9, 0);
      await createTransaction(d, { kind: t.type, amount: t.amount, walletId: t.walletId, categoryId: t.categoryId, merchant: t.merchant, note: t.note, date, source: 'recurring' });
      next = advance(next, r.frequency, r.interval, r.anchorDate);
    }
    await d.update(recurringRules).set({ nextRunDate: next, updatedAt: new Date().toISOString() }).where(eq(recurringRules.id, r.id));
  }
}

/** Confirms one pending occurrence of a `confirm` rule. */
export async function confirmRecurring(d: DB, ruleId: string) {
  const [r] = await d.select().from(recurringRules).where(eq(recurringRules.id, ruleId));
  if (!r) return;
  const t = r.template as RecurringTemplate;
  const date = fromLocalDate(r.nextRunDate);
  date.setHours(9, 0);
  await createTransaction(d, { kind: t.type, amount: t.amount, walletId: t.walletId, categoryId: t.categoryId, merchant: t.merchant, note: t.note, date, source: 'recurring' });
  await d.update(recurringRules).set({ nextRunDate: advance(r.nextRunDate, r.frequency, r.interval, r.anchorDate) }).where(eq(recurringRules.id, r.id));
}
