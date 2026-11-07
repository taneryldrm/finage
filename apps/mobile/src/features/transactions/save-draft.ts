import { router } from 'expo-router';

import { useToast } from '@/components/toast';
import type { DB } from '@/db/client';
import { recurringRules } from '@/db/schema';
import { formatMoney } from '@/domain/money';
import { toLocalDate } from '@/domain/period';
import { advance } from '@/domain/recurring';
import { uuidv7 } from '@/lib/id';
import { useDraft } from './draft';
import { createInstallments, createTransaction, softDeleteTransaction, updateTransaction } from './service';

/** Saves the current draft, closes the add flow and shows the ADD-10 toast with undo. */
export async function saveDraft(d: DB, categoryName: string | undefined) {
  const s = useDraft.getState();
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
    useToast.getState().show('Değişiklikler kaydedildi');
    router.back();
    return;
  }
  if (s.kind === 'expense' && s.installments > 1 && !s.editId) {
    await createInstallments(d, input, s.installments);
    useToast.getState().show(`${s.merchant ?? categoryName ?? 'Gider'} · ${s.installments} taksit kaydedildi`);
    router.dismissTo('/home');
    return;
  }
  const id = await createTransaction(d, input);
  if (s.repeat !== 'none' && s.kind !== 'transfer') {
    const anchor = toLocalDate(s.date);
    await d.insert(recurringRules).values({
      id: uuidv7(),
      template: { type: s.kind, amount: s.amount, walletId: s.walletId, categoryId: s.categoryId, merchant: s.merchant, note: s.note || null },
      frequency: s.repeat,
      anchorDate: anchor,
      nextRunDate: advance(anchor, s.repeat, 1, anchor),
      mode: 'auto',
    });
  }
  const title = s.kind === 'transfer' ? 'Transfer' : (s.merchant ?? categoryName ?? (s.kind === 'income' ? 'Gelir' : 'Gider'));
  useToast.getState().show(`${title} · ${formatMoney(s.amount)} kaydedildi`, {
    label: 'Geri al',
    onPress: () => softDeleteTransaction(d, id),
  });
  router.dismissTo('/home');
}
