import { eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HeroAmount } from '@/components/amount';
import { Card } from '@/components/group';
import { Divider } from '@/components/divider';
import { MenuRow } from '@/components/menu-row';
import { SecondaryButton } from '@/components/secondary-button';
import { ToastHost, useToast } from '@/components/toast';
import { TopBar } from '@/components/top-bar';
import { useDb } from '@/db/provider';
import { categories, transactions, wallets } from '@/db/schema';
import { MONTHS_SHORT, fromLocalDate } from '@/domain/period';
import { useDraft } from '@/features/transactions/draft';
import { restoreTransaction, softDeleteTransaction } from '@/features/transactions/service';
import { type, useTheme } from '@/theme';

const SOURCE_LABEL = { manual: 'Manuel girildi', nl: 'Yazarak eklendi', receipt: 'Fişten eklendi', recurring: 'Tekrarlayan', import: 'İçe aktarıldı' } as const;

const longDate = (local: string) => {
  const d = fromLocalDate(local);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
};
const time = (iso: string) => {
  const d = new Date(iso);
  return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
};

/** TRX-03 — İşlem detayı. */
export default function TransactionDetail() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const d = useDb();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data } = useLiveQuery(
    d
      .select({ tx: transactions, category: categories.name, wallet: wallets.name })
      .from(transactions)
      .leftJoin(categories, eq(categories.id, transactions.categoryId))
      .leftJoin(wallets, eq(wallets.id, transactions.walletId))
      .where(eq(transactions.id, id)),
    [id],
  );
  const row = data[0];
  if (!row) return <View style={{ flex: 1, backgroundColor: colors.canvas }} />;
  const t = row.tx;
  const kind = t.type === 'income' ? 'income' : t.type === 'expense' ? 'expense' : 'none';
  const title = t.merchantNormalized ?? row.category ?? (t.type === 'income' ? 'Gelir' : 'Gider');

  const toDraft = (asCopy: boolean) => {
    const amountInput = `${Math.floor(t.amountMinor / 100)}${t.amountMinor % 100 ? ',' + (t.amountMinor % 100).toString().padStart(2, '0') : ''}`;
    useDraft.getState().reset({
      kind: t.type === 'income' ? 'income' : t.type === 'transfer' ? 'transfer' : 'expense',
      amount: t.amountMinor,
      amountInput,
      categoryId: t.categoryId,
      walletId: t.walletId,
      toWalletId: t.toWalletId,
      merchant: t.merchantNormalized,
      note: t.note ?? '',
      date: asCopy ? new Date() : new Date(t.occurredAt),
      source: 'manual',
      editId: asCopy ? null : t.id,
    });
    router.push('/add/manual');
  };

  const remove = async () => {
    if (t.installmentPlanId) {
      router.push({ pathname: '/transactions/delete', params: { id: t.id } });
      return;
    }
    await softDeleteTransaction(d, t.id);
    useToast.getState().show(`${title} silindi`, { label: 'Geri al', onPress: () => restoreTransaction(d, t.id) });
    router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: 40, gap: 20 }}>
        <TopBar
          title="İşlem"
          right={
            <Pressable hitSlop={10} onPress={() => toDraft(false)}>
              <Text style={[type.action, { color: colors.textPrimary }]}>Düzenle</Text>
            </Pressable>
          }
        />
        <View style={{ alignItems: 'center', gap: 6, paddingBottom: 4 }}>
          <HeroAmount value={t.amountMinor} sign={kind} color={kind === 'income' ? colors.income : undefined} />
          <Text style={[type.heroSub, { color: colors.textSecondary }]}>
            {title} · {longDate(t.localDate)}
          </Text>
        </View>
        <Card>
          <MenuRow icon="kategori" title="Kategori" value={row.category ?? '—'} onPress={() => toDraft(false)} />
          <Divider />
          <MenuRow icon="kart" title="Cüzdan" value={row.wallet ?? '—'} onPress={() => toDraft(false)} />
          <Divider />
          <MenuRow icon="takvim" title="Tarih" value={`${longDate(t.localDate)} · ${time(t.occurredAt)}`} onPress={() => toDraft(false)} />
          <Divider />
          <MenuRow icon="kalem" title="Not" value={t.note ?? 'Ekle'} onPress={() => toDraft(false)} />
          <Divider />
          <MenuRow icon="sohbet" title="Kaynak" value={SOURCE_LABEL[t.source]} />
        </Card>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <SecondaryButton label="Kopyala" onPress={() => toDraft(true)} />
          <SecondaryButton label="Sil" tone="danger" onPress={remove} />
        </View>
      </ScrollView>
      <ToastHost bottom={24} />
    </View>
  );
}
