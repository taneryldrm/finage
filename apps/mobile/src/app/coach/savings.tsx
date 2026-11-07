import { desc, gte } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { router } from 'expo-router';
import { Text } from 'react-native';

import { BarChart } from '@/components/bar-chart';
import { Group } from '@/components/group';
import { Hero } from '@/components/hero';
import { ListRow } from '@/components/list-row';
import { Page } from '@/components/page';
import { TextAction } from '@/components/text-action';
import { TopBar } from '@/components/top-bar';
import { useDb } from '@/db/provider';
import { buyDecisions, savingsEvents, subscriptions } from '@/db/schema';
import { formatMoney } from '@/domain/money';
import { MONTHS, MONTHS_SHORT, fromLocalDate, toLocalDate } from '@/domain/period';
import { type, useTheme } from '@/theme';

const lira = (k: number) => formatMoney(k, { cents: false });

/** COACH-04 — Kazanılan tasarruf. */
export default function Savings() {
  const { colors } = useTheme();
  const d = useDb();
  const now = new Date();
  const since = toLocalDate(new Date(now.getFullYear(), now.getMonth() - 3, 1));
  const { data: ev } = useLiveQuery(d.select().from(savingsEvents).where(gte(savingsEvents.localDate, since)).orderBy(desc(savingsEvents.localDate)));
  const { data: subs } = useLiveQuery(d.select().from(subscriptions));
  const { data: buys } = useLiveQuery(d.select().from(buyDecisions));
  const months = [3, 2, 1, 0].map((b) => new Date(now.getFullYear(), now.getMonth() - b, 1));
  const monthKey = (dt: Date) => toLocalDate(dt).slice(0, 7);
  const byMonth = months.map((m) => ev.filter((e) => e.localDate.startsWith(monthKey(m))).reduce((s, e) => s + e.amountMinor, 0));
  const thisMonth = ev.filter((e) => e.localDate.startsWith(monthKey(now)));

  return (
    <Page>
      <TopBar title="Kazanılan tasarruf" right={<TextAction label="Paylaş" onPress={() => router.push('/coach/share')} />} />
      <Hero
        value={byMonth[3]}
        label={`${MONTHS[now.getMonth()]} ${now.getFullYear()}`}
        strong="Bu ay"
        sub={`Toplam ${lira(byMonth.reduce((s, v) => s + v, 0))} · son 4 ay`}
        subColor={colors.income}
      />
      <BarChart title="Aylık" bars={months.map((m, i) => ({ label: MONTHS_SHORT[m.getMonth()], value: byMonth[i], current: i === 3 }))} height={110} format={(v) => Math.round(v / 100).toLocaleString('tr-TR')} />
      {thisMonth.length ? (
        <Group title="Bu ayın kaynakları" count={String(thisMonth.length)}>
          {thisMonth.map((e) => {
            const sub = e.source === 'subscription_cancelled' ? subs.find((s) => s.id === e.refId) : undefined;
            const buy = e.source === 'buy_skipped' ? buys.find((b) => b.id === e.refId) : undefined;
            const dd = fromLocalDate(e.localDate);
            return (
              <ListRow
                key={e.id}
                icon={sub ? 'abonelik' : 'alsammi'}
                title={sub?.name ?? buy?.itemName ?? 'Tasarruf'}
                meta={sub ? 'Abonelik iptali · aylık' : `Alsam mı? · Vazgeçtin · ${dd.getDate()} ${MONTHS_SHORT[dd.getMonth()]}`}
                value={lira(e.amountMinor)}
                valueColor={colors.income}
              />
            );
          })}
        </Group>
      ) : null}
      <Text style={[type.meta, { color: colors.textSecondary }]}>Vazgeçtiğin alımlar ve iptal ettiğin aboneliklerin tutarı burada toplanır.</Text>
    </Page>
  );
}
