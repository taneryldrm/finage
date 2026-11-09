import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Group } from '@/components/group';
import { Hero } from '@/components/hero';
import { ListRow } from '@/components/list-row';
import { Page } from '@/components/page';
import { SuggestionCard } from '@/components/suggestion-card';
import { TextAction } from '@/components/text-action';
import { TopBar } from '@/components/top-bar';
import { formatMoney } from '@/domain/money';
import { daysBetween, fromLocalDate } from '@/domain/period';
import { CYCLE_LABEL } from '@/domain/subscriptions';
import { dayMonth } from '@/domain/wallets';
import { useDb } from '@/db/provider';
import { subscriptions } from '@/db/schema';
import { useDetected, useSubscriptions } from '@/features/subscriptions/queries';
import { eq } from 'drizzle-orm';
import { type, useTheme } from '@/theme';

const price = (k: number) => formatMoney(k, { cents: k % 100 !== 0 });

/** SUB-01 — Abonelikler. */
export default function Subscriptions() {
  const { colors } = useTheme();
  const d = useDb();
  const allSubs = useSubscriptions();
  const subs = allSubs.filter((s) => s.status === 'active');
  const cancelled = allSubs.filter((s) => s.status === 'cancelled');
  const detected = useDetected();
  const monthly = subs.reduce((s, x) => s + x.monthly, 0);
  const raisedAll = subs.filter((s) => s.increasePct > 0);
  const raised = raisedAll[0];

  return (
    <Page>
      <TopBar title="Abonelikler" right={<TextAction label="Ekle" onPress={() => router.push('/subscriptions/new')} />} />
      <Hero value={monthly} label="Aylık" strong={`${subs.length} abonelik`} sub={`Yılda ${formatMoney(monthly * 12, { cents: false })}`} />
      {raised ? (
        <SuggestionCard
          text={raisedAll.length > 1 ? `${raisedAll.length} abonelikte zam var: ${raisedAll.map((r) => `${r.name} +%${r.increasePct}`).join(', ')}.` : `${raised.name} ${price(raised.prices[1].amountMinor)} → ${price(raised.amountMinor)} oldu (+%${raised.increasePct}).`}
          primary={{ label: 'Detay', onPress: () => router.push({ pathname: '/subscriptions/[id]', params: { id: raised.id } }) }}
        />
      ) : null}
      {detected.length ? (
        <Group title="Bulduklarım" count={`${detected.length} yeni`}>
          {detected.map((x) => (
            <ListRow
              key={x.merchant}
              icon="abonelik"
              title={x.merchant}
              meta={`Her ay ~${formatMoney(x.avg, { cents: false })} · ${x.count} kez`}
              value="Takip et"
              onPress={() => router.push({ pathname: '/subscriptions/detect', params: { merchant: x.merchant } })}
            />
          ))}
        </Group>
      ) : null}
      {subs.length ? (
        <Group title="Aktif" count={String(subs.length)}>
          {subs.map((s) => {
            const left = daysBetween(new Date(), fromLocalDate(s.next));
            return (
              <ListRow
                key={s.id}
                icon="abonelik"
                title={s.name}
                meta={`${CYCLE_LABEL[s.cycle]} · ${dayMonth(fromLocalDate(s.next))}`}
                value={price(s.amountMinor)}
                subValue={left <= 5 ? `${left} gün` : s.increasePct ? `Zam +%${s.increasePct}` : undefined}
                subValueColor={left <= 5 ? colors.brandStrong : colors.warning}
                onPress={() => router.push({ pathname: '/subscriptions/[id]', params: { id: s.id } })}
              />
            );
          })}
        </Group>
      ) : (
        <View style={{ gap: 6 }}>
          <Text style={[type.rowTitle, { color: colors.textSecondary }]}>Henüz abonelik eklemedin. Finage, düzenli ödemelerini görünce burada önerecek.</Text>
        </View>
      )}
      {cancelled.length ? (
        <Group title="İptal edilenler" count={String(cancelled.length)}>
          {cancelled.map((s) => (
            <ListRow
              key={s.id}
              icon="abonelik"
              title={s.name}
              meta={`${price(s.amountMinor)} · ${CYCLE_LABEL[s.cycle]}`}
              value="Yeniden başlat"
              valueColor={colors.brandStrong}
              onPress={async () => {
                await d.update(subscriptions).set({ status: 'active', cancelledAt: null }).where(eq(subscriptions.id, s.id));
              }}
            />
          ))}
        </Group>
      ) : null}
    </Page>
  );
}
