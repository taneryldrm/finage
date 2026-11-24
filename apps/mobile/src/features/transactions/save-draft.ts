import { eq } from 'drizzle-orm';
import { router } from 'expo-router';

import { useToast } from '@/components/toast';
import type { DB } from '@/db/client';
import { installmentPlans, recurringRules, transactions } from '@/db/schema';
import { formatMoney } from '@/domain/money';
import { toLocalDate } from '@/domain/period';
import { advance, type RecurringTemplate } from '@/domain/recurring';
import { uuidv7 } from '@/lib/id';
import { hapticSuccess } from '@/lib/haptics';
import { useHomeTab } from '@/features/home/tab';
import { useDraft } from './draft';
import { createInstallments, createTransaction, softDeleteTransaction, updateTransaction } from './service';

/** Saves the current draft, closes the add flow and shows the ADD-10 toast with undo. */
export async function saveDraft(d: DB, categoryName: string | undefined) {
  const s = useDraft.getState();
  if (s.kind === 'expense' || s.kind === 'income') useHomeTab.getState().set(s.kind);
  if (!s.walletId || s.amount <= 0) return;
  const input = {
    kind: s.kind,
    amount: s.amount,
    walletId: s.walletId,
    toWalletId: s.toWalletId,
    categoryId: s.categoryId,
    merchant: s.merchant,
    note: s.note,
    date: s.date,
    source: s.source,
  };
  if (s.editId) {
    await updateTransaction(d, s.editId, input);
    hapticSuccess();
    useToast.getState().show('Değişiklikler kaydedildi');
    router.back();
    return;
  }
  if (s.kind === 'expense' && s.installments > 1 && !s.editId) {
    const planId = await createInstallments(d, input, s.installments);
    hapticSuccess();
    useToast.getState().show(`${s.merchant ?? categoryName ?? 'Gider'} · ${s.installments} taksit kaydedildi`, {
      label: 'Geri al',
      onPress: async () => {
        await d.update(transactions).set({ deletedAt: new Date().toISOString() }).where(eq(transactions.installmentPlanId, planId));
        await d.update(installmentPlans).set({ deletedAt: new Date().toISOString() }).where(eq(installmentPlans.id, planId));
      },
    });
    router.dismissTo('/home');
    return;
  }
  const id = await createTransaction(d, input);
  // Paying a variable bill: move its rule to the next occurrence and keep the real amount as next month's estimate.
  let undoRule: (() => Promise<void>) | null = null;
  if (s.fromRuleId) {
    const [rule] = await d.select().from(recurringRules).where(eq(recurringRules.id, s.fromRuleId));
    if (rule) {
      const t = rule.template as RecurringTemplate;
      await d
        .update(recurringRules)
        .set({ nextRunDate: advance(rule.nextRunDate, rule.frequency, rule.interval, rule.anchorDate), template: { ...t, amount: s.amount }, updatedAt: new Date().toISOString() })
        .where(eq(recurringRules.id, rule.id));
      undoRule = async () => {
        await d.update(recurringRules).set({ nextRunDate: rule.nextRunDate, template: t }).where(eq(recurringRules.id, rule.id));
      };
    }
  }
  let ruleId: string | null = null;
  if (s.repeat !== 'none' && s.kind !== 'transfer') {
    const anchor = toLocalDate(s.date);
    ruleId = uuidv7();
    await d.insert(recurringRules).values({
      id: ruleId,
      template: { type: s.kind, amount: s.amount, walletId: s.walletId, categoryId: s.categoryId, merchant: s.merchant, note: s.note || null },
      frequency: s.repeat,
      anchorDate: anchor,
      nextRunDate: advance(anchor, s.repeat, 1, anchor),
      mode: 'auto',
    });
  }
  hapticSuccess();
  const title = s.kind === 'transfer' ? 'Transfer' : (s.merchant ?? categoryName ?? (s.kind === 'income' ? 'Gelir' : 'Gider'));
  useToast.getState().show(`${title} · ${formatMoney(s.amount)} kaydedildi`, {
    label: 'Geri al',
    onPress: async () => {
      await softDeleteTransaction(d, id);
      if (undoRule) await undoRule();
      // Undo must also drop the rule created with "Tekrar", or it keeps generating entries every month.
      if (ruleId) await d.update(recurringRules).set({ deletedAt: new Date().toISOString() }).where(eq(recurringRules.id, ruleId));
    },
  });
  router.dismissTo('/home');
}
