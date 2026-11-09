import { and, count, eq, isNull, sql } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { Card, Group } from '@/components/group';
import { Divider } from '@/components/divider';
import { Hero } from '@/components/hero';
import { ListRow } from '@/components/list-row';
import { MenuRow } from '@/components/menu-row';
import { Page } from '@/components/page';
import { SecondaryButton } from '@/components/secondary-button';
import { TextAction } from '@/components/text-action';
import { useToast } from '@/components/toast';
import { TopBar } from '@/components/top-bar';
import { useDb } from '@/db/provider';
import { categories, savingsEvents, subscriptions, transactions, wallets } from '@/db/schema';
import { formatMoney } from '@/domain/money';
import { fromLocalDate, toLocalDate } from '@/domain/period';
import { CYCLE_LABEL } from '@/domain/subscriptions';
import { dayMonth } from '@/domain/wallets';
import { longLocal } from '@/features/debts/labels';
import { useSubscriptions } from '@/features/subscriptions/queries';
import { uuidv7 } from '@/lib/id';
import { useTheme } from '@/theme';

const price = (k: number) => formatMoney(k, { cents: k % 100 !== 0 });

/** SUB-02 — Abonelik detayı. */
export default function SubscriptionDetail() {
  const { colors } = useTheme();
  const d = useDb();
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = useSubscriptions().find((x) => x.id === id);
  const { data: wal } = useLiveQuery(d.select().from(wallets).where(eq(wallets.id, s?.walletId ?? '')), [s?.walletId]);
  const { data: cat } = useLiveQuery(d.select().from(categories).where(eq(categories.id, s?.categoryId ?? '')), [s?.categoryId]);
  if (!s) return <View style={{ flex: 1, backgroundColor: colors.canvas }} />;

  const cancel = async () => {
    await d.update(subscriptions).set({ status: 'cancelled', cancelledAt: new Date().toISOString() }).where(eq(subscriptions.id, s.id));
    // Only a subscription that was actually being paid saves money when cancelled.
    const [paid] = await d
      .select({ n: count() })
      .from(transactions)
      .where(and(isNull(transactions.deletedAt), eq(transactions.type, 'expense'), sql`lower(${transactions.merchantNormalized}) = lower(${s.merchantNormalized ?? s.name})`));
    if (paid.n > 0) {
      await d.insert(savingsEvents).values({ id: uuidv7(), source: 'subscription_cancelled', refId: s.id, amountMinor: s.monthly, localDate: toLocalDate(new Date()) });
      useToast.getState().show(`${s.name} iptal edildi · ayda ${price(s.monthly)} tasarruf`);
    } else useToast.getState().show(`${s.name} iptal edildi`);
    router.back();
  };

  return (
    <Page>
      <TopBar title={s.name} right={<TextAction label="Düzenle" onPress={() => router.push({ pathname: '/subscriptions/form', params: { id: s.id } })} />} />
      <Hero value={s.amountMinor} label={CYCLE_LABEL[s.cycle]} strong={`Sonraki: ${dayMonth(fromLocalDate(s.next))}`} sub={`Yılda ${formatMoney(s.monthly * 12)}`} />
      <Card>
        <MenuRow icon="kart" title="Cüzdan" value={wal[0]?.name ?? 'Seçilmedi'} onPress={() => router.push({ pathname: '/subscriptions/form', params: { id: s.id } })} />
        <Divider />
        <MenuRow icon="kategori" title="Kategori" value={cat[0]?.name ?? 'Abonelikler'} chevron={false} />
        <Divider />
        <MenuRow icon="takvim" title="Hatırlatma" value={`${s.remindDaysBefore} gün önce`} onPress={() => router.push({ pathname: '/subscriptions/form', params: { id: s.id } })} />
      </Card>
      {s.prices.length ? (
        <Group title="Fiyat geçmişi" count={`Son ${Math.min(3, s.prices.length)} kayıt`}>
          {s.prices.slice(0, 3).map((p, i) => {
            const prev = s.prices[i + 1];
            const up = prev && prev.amountMinor < p.amountMinor ? Math.round(((p.amountMinor - prev.amountMinor) / prev.amountMinor) * 100) : 0;
            return (
              <ListRow
                key={p.id}
                icon="abonelik"
                title={longLocal(p.effectiveDate)}
                meta={up ? 'Zam' : prev ? 'Fiyat' : 'Başlangıç fiyatı'}
                value={price(p.amountMinor)}
                subValue={up ? `+%${up}` : undefined}
                subValueColor={colors.warning}
              />
            );
          })}
        </Group>
      ) : null}
      {s.status === 'active' ? (
        <View style={{ flexDirection: 'row' }}>
          <SecondaryButton label="İptal ettim" onPress={cancel} />
        </View>
      ) : null}
    </Page>
  );
}
