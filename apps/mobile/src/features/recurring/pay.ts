import { router } from 'expo-router';

import type { DB } from '@/db/client';
import { fromLocalDate } from '@/domain/period';
import type { RecurringTemplate } from '@/domain/recurring';
import { useDraft } from '@/features/transactions/draft';
import { confirmRecurring } from './processor';

type Rule = { id: string; nextRunDate: string; t: RecurringTemplate };

/**
 * "Onayla" on a pending recurring entry. Fixed amounts are recorded in one tap; variable bills (electricity, water…)
 * open the entry screen prefilled with last month's amount, so the real amount and date can be typed in.
 */
export function payRecurring(d: DB, r: Rule) {
  if (!r.t.variable) return confirmRecurring(d, r.id);
  const due = fromLocalDate(r.nextRunDate);
  const today = new Date();
  useDraft.getState().reset({
    kind: r.t.type,
    amount: r.t.amount,
    categoryId: r.t.categoryId,
    walletId: r.t.walletId,
    merchant: r.t.merchant,
    note: r.t.note ?? '',
    // Paid late or early: default to today unless the bill isn't due yet.
    date: due > today ? due : today,
    fromRuleId: r.id,
  });
  router.push('/add/manual');
}
