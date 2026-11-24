import { and, desc, eq, isNull } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { Card, Group } from '@/components/group';
import { Divider } from '@/components/divider';
import { Hero } from '@/components/hero';
import { MenuRow } from '@/components/menu-row';
import { Page } from '@/components/page';
import { SecondaryButton } from '@/components/secondary-button';
import { TopBar } from '@/components/top-bar';
import { TransactionRow } from '@/components/transaction-row';
import { useDb } from '@/db/provider';
import { recurringRules, transactions, wallets } from '@/db/schema';
import { fromLocalDate, shortDate } from '@/domain/period';
import { FREQ_LABEL } from '@/domain/recurring';
import { longLocal } from '@/features/debts/labels';
import { useRules } from '@/features/recurring/queries';
import { useTheme } from '@/theme';
import { possessive } from '@/domain/tr';

/** TRX-06 — Tekrar kuralı. */
export default function RecurringRule() {
  const { colors } = useTheme();
  const d = useDb();
  const { id } = useLocalSearchParams<{ id: string }>();
  const r = useRules().find((x) => x.id === id);
  const { data: wal } = useLiveQuery(d.select().from(wallets).where(eq(wallets.id, r?.t.walletId ?? '')), [r?.t.walletId]);
  const { data: hist } = useLiveQuery(
    d
      .select()
      .from(transactions)
      .where(and(isNull(transactions.deletedAt), eq(transactions.merchantNormalized, r?.t.merchant ?? '\u0000'), r?.t.variable ? undefined : eq(transactions.amountMinor, r?.t.amount ?? -1)))
      .orderBy(desc(transactions.localDate))
      .limit(3),
    [r?.t.merchant, r?.t.amount, r?.t.variable],
  );
  if (!r) return <View style={{ flex: 1, backgroundColor: colors.canvas }} />;
  // Drizzle queries are lazy: they only run when awaited.
  const set = async (p: Partial<typeof recurringRules.$inferInsert>) => {
    await d.update(recurringRules).set({ ...p, updatedAt: new Date().toISOString() }).where(eq(recurringRules.id, r.id));
  };

  return (
    <Page>
      <TopBar title="Tekrar kuralı" />
      <Hero
        value={r.t.amount}
        sign={r.t.type === 'income' ? 'income' : 'expense'}
        label={r.title}
        strong={r.t.variable ? `${FREQ_LABEL[r.frequency]} · tahmini` : FREQ_LABEL[r.frequency]}
        sub={r.t.variable ? 'Tutar her ay değişir. Ödeyince gerçek tutarı girersin.' : undefined}
      />
      <Card>
        <MenuRow
          icon="nakit"
          title="Tutar"
          value={r.t.variable ? 'Her ay değişir' : 'Sabit'}
          // A variable bill can't be written automatically, so switching to it also switches to "Onayla".
          onPress={() => set({ template: { ...r.t, variable: !r.t.variable }, ...(r.t.variable ? {} : { mode: 'confirm' as const }) })}
        />
        <Divider />
        <MenuRow icon="tekrar" title="Sıklık" value={FREQ_LABEL[r.frequency]} onPress={() => set({ frequency: r.frequency === 'monthly' ? 'weekly' : r.frequency === 'weekly' ? 'yearly' : 'monthly' })} />
        <Divider />
        <MenuRow icon="takvim" title="Gün" value={r.frequency === 'monthly' ? `Ayın ${possessive(String(fromLocalDate(r.anchorDate).getDate()))}` : longLocal(r.nextRunDate)} chevron={false} />
        <Divider />
        <MenuRow icon="cuzdan" title="Cüzdan" value={wal[0]?.name ?? '—'} chevron={false} />
        <Divider />
        <MenuRow icon="kategori" title="Kategori" value={r.category} chevron={false} />
        <Divider />
        <MenuRow icon="oneri" title="Oluşturma" value={r.mode === 'auto' ? 'Otomatik' : 'Onayla'} onPress={r.t.variable ? undefined : () => set({ mode: r.mode === 'auto' ? 'confirm' : 'auto' })} />
        <Divider />
        <MenuRow icon="kalem" title="Hatırlatma" value={`${r.remindDaysBefore} gün önce`} onPress={() => set({ remindDaysBefore: r.remindDaysBefore >= 3 ? 0 : r.remindDaysBefore + 1 })} />
        <Divider />
        <MenuRow icon="hedef" title="Bitiş" value={r.endDate ? longLocal(r.endDate) : 'Yok'} chevron={false} />
      </Card>
      {hist.length ? (
        <Group title="Geçmiş" count="Son 3 ay">
          {hist.map((t) => (
            <TransactionRow key={t.id} title={r.title} dateLabel={shortDate(t.localDate)} category={r.category} amount={t.amountMinor} kind={r.t.type} statusLabel={r.t.type === 'income' ? 'Yattı' : 'Ödendi'} done onPress={() => router.push({ pathname: '/transactions/[id]', params: { id: t.id } })} />
          ))}
        </Group>
      ) : null}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <SecondaryButton label={r.pausedAt ? 'Devam ettir' : 'Duraklat'} onPress={() => set({ pausedAt: r.pausedAt ? null : new Date().toISOString() })} />
        <SecondaryButton
          label="Sil"
          tone="danger"
          onPress={async () => {
            await set({ deletedAt: new Date().toISOString() });
            router.back();
          }}
        />
      </View>
    </Page>
  );
}
