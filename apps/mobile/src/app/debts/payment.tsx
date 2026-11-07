import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { PrimaryButton } from '@/components/primary-button';
import { Sheet } from '@/components/sheet';
import { TextField } from '@/components/text-field';
import { useDb } from '@/db/provider';
import { debtPayments, debts } from '@/db/schema';
import { formatMoney, parseAmount } from '@/domain/money';
import { toLocalDate } from '@/domain/period';
import { minorToQty, useDebts } from '@/features/debts/queries';
import { uuidv7 } from '@/lib/id';
import { eq } from 'drizzle-orm';

/** Ödeme ekle (DEBT-02 → Ödeme ekle). Closing the full amount settles the debt. */
export default function DebtPayment() {
  const d = useDb();
  const { id } = useLocalSearchParams<{ id: string }>();
  const x = useDebts().find((y) => y.id === id);
  const [amount, setAmount] = useState('');
  const save = async () => {
    const minor = parseAmount(amount);
    if (!minor || !x) return;
    await d.insert(debtPayments).values({ id: uuidv7(), debtId: x.id, amountQty: minorToQty(minor), localDate: toLocalDate(new Date()) });
    if (minor >= x.remainingMinor) await d.update(debts).set({ status: 'settled' }).where(eq(debts.id, x.id));
    router.back();
  };
  return (
    <Sheet title="Ödeme ekle">
      <TextField
        label={x ? `Kalan ${formatMoney(x.remainingMinor, { cents: false })}` : 'Tutar'}
        value={amount}
        onChangeText={setAmount}
        keyboardType="decimal-pad"
        suffix="₺"
        placeholder="0"
        autoFocus
      />
      <PrimaryButton label="Kaydet" onPress={save} disabled={!parseAmount(amount)} />
    </Sheet>
  );
}
