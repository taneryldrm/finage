import { router, useLocalSearchParams } from 'expo-router';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useEffect, useState } from 'react';
import { Pressable, Text } from 'react-native';

import { MenuRow } from '@/components/menu-row';
import { PrimaryButton } from '@/components/primary-button';
import { Sheet } from '@/components/sheet';
import { TextField } from '@/components/text-field';
import { useDb } from '@/db/provider';
import { debtPayments, debts, wallets } from '@/db/schema';
import { formatMoney, parseAmount } from '@/domain/money';
import { toLocalDate } from '@/domain/period';
import { minorToQty, useDebts } from '@/features/debts/queries';
import { recordWalletMove } from '@/features/transactions/service';
import { useDraft } from '@/features/transactions/draft';
import { hapticSuccess } from '@/lib/haptics';
import { uuidv7 } from '@/lib/id';
import { eq } from 'drizzle-orm';
import { type, useTheme } from '@/theme';

/** Ödeme ekle (DEBT-02 → Ödeme ekle). Closing the full amount settles the debt. */
export default function DebtPayment() {
  const d = useDb();
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const x = useDebts().find((y) => y.id === id);
  const [amount, setAmount] = useState('');
  const walletId = useDraft((s) => s.walletId);
  const { data: wal } = useLiveQuery(d.select().from(wallets).where(eq(wallets.id, walletId ?? '')), [walletId]);
  useEffect(() => {
    useDraft.getState().reset({ walletId: null });
  }, []);
  const minor = parseAmount(amount);
  const tooMuch = !!x && minor !== null && minor > x.remainingMinor;
  const save = async () => {
    if (!minor || !x || tooMuch) return;
    hapticSuccess();
    await d.insert(debtPayments).values({ id: uuidv7(), debtId: x.id, amountQty: minorToQty(minor), localDate: toLocalDate(new Date()) });
    if (minor >= x.remainingMinor) await d.update(debts).set({ status: 'settled' }).where(eq(debts.id, x.id));
    if (walletId)
      await recordWalletMove(d, x.direction === 'lent'
        ? { walletId, amount: minor, direction: 'in', title: `Tahsilat: ${x.counterpartyName}`, systemKey: 'adjustment' }
        : { walletId, amount: minor, direction: 'out', title: `Borç ödemesi: ${x.counterpartyName}`, systemKey: 'transfer' });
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
      {tooMuch ? <Text style={[type.note, { color: colors.brandStrong }]}>En fazla {formatMoney(x!.remainingMinor)} girebilirsin.</Text> : null}
      {x && x.remainingMinor > 0 ? (
        <Pressable hitSlop={8} onPress={() => setAmount(String(x.remainingMinor / 100).replace('.', ','))}>
          <Text style={[type.action, { color: colors.textSecondary }]}>Tamamını öde</Text>
        </Pressable>
      ) : null}
      <MenuRow
        icon="cuzdan"
        title={x?.direction === 'lent' ? 'Hangi cüzdana geldi' : 'Hangi cüzdandan ödendi'}
        value={wal[0]?.name ?? 'Seçilmedi'}
        onPress={() => router.push('/add/pick-wallet')}
      />
      <PrimaryButton label="Kaydet" onPress={save} disabled={!minor || tooMuch} />
    </Sheet>
  );
}
