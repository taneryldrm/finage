import { and, desc, eq, isNull } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';

import { Group } from '@/components/group';
import { Hero } from '@/components/hero';
import { Page } from '@/components/page';
import { TextAction } from '@/components/text-action';
import { TopBar } from '@/components/top-bar';
import { TransactionRow } from '@/components/transaction-row';
import { useDb } from '@/db/provider';
import { categories, transactions } from '@/db/schema';
import { formatMoney } from '@/domain/money';
import { addDaysLocal, daysBetween, shortDate, toLocalDate } from '@/domain/period';
import { useLimits } from '@/features/limits/queries';
import { type, useTheme } from '@/theme';

const lira = (k: number) => formatMoney(k, { cents: false });

/** LIM-04 — Limit detayı. */
export default function LimitDetail() {
  const { colors } = useTheme();
  const d = useDb();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { list, key, start, end, periodDays } = useLimits();
  const l = list.find((x) => x.id === id);
  const { data: txs } = useLiveQuery(
    d
      .select({ tx: transactions, category: categories.name })
      .from(transactions)
      .leftJoin(categories, eq(categories.id, transactions.categoryId))
      .where(and(eq(transactions.categoryId, l?.categoryId ?? ''), eq(transactions.periodKey, key), eq(transactions.type, 'expense'), isNull(transactions.deletedAt)))
      .orderBy(desc(transactions.localDate)),
    [l?.categoryId, key],
  );
  if (!l) return <View style={{ flex: 1, backgroundColor: colors.canvas }} />;

  const ratio = l.amount ? l.spent / l.amount : 0;
  const pctColor = ratio > 1 ? colors.brandStrong : ratio >= 0.8 ? colors.warning : colors.textSecondary;
  const ideal = Math.round(l.amount / periodDays);
  // What can still be spent per day for the rest of the period (more useful than the flat ideal).
  const daysLeftInPeriod = Math.max(1, daysBetween(new Date(), end));
  const today = toLocalDate(new Date());
  const days = Array.from({ length: Math.min(periodDays, 24) }, (_, i) => addDaysLocal(toLocalDate(start), i));
  const byDay = new Map<string, number>();
  for (const { tx } of txs) byDay.set(tx.localDate, (byDay.get(tx.localDate) ?? 0) + tx.amountBaseMinor);
  const max = Math.max(ideal * 2, ...byDay.values());

  return (
    <Page>
      <TopBar title={l.name} right={<TextAction label="Düzenle" onPress={() => router.push({ pathname: '/limits/new', params: { id: l.id } })} />} />
      <Hero
        value={Math.max(0, l.amount - l.spent)}
        label={l.name}
        strong={l.spent > l.amount ? 'Aşıldı' : 'Kalan'}
        sub={`${Math.round(l.spent / 100).toLocaleString('tr-TR')} / ${lira(l.amount)} · %${Math.round(ratio * 100)}`}
        subColor={pctColor}
      />
      <View style={{ gap: 10, padding: 16, borderRadius: 12, backgroundColor: colors.surface, boxShadow: '0px 1px 2px rgba(0,0,0,0.05)' }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={[type.meta, { color: colors.textSecondary }]}>Günlük harcama</Text>
          <Text style={[type.meta, { color: colors.textSecondary }]}>
            {l.amount - l.spent > 0 ? `Kalan ${daysLeftInPeriod} günde ${lira((l.amount - l.spent) / daysLeftInPeriod)}/gün` : 'Limit doldu'}
          </Text>
        </View>
        <View style={{ height: 100, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: (ideal / max) * 100, height: 1, backgroundColor: colors.warning }} />
          {days.map((day) => {
            const v = byDay.get(day) ?? 0;
            return (
              <View
                key={day}
                style={{
                  width: 9,
                  height: Math.max(2, (v / max) * 100),
                  borderRadius: 2,
                  backgroundColor: day === today ? colors.textPrimary : v > 0 ? colors.textSecondary : colors.track,
                }}
              />
            );
          })}
        </View>
      </View>
      {txs.length ? (
        <Group title="İşlemler" count={String(txs.length)}>
          {txs.map(({ tx, category }) => (
            <TransactionRow
              key={tx.id}
              title={tx.merchantNormalized ?? category ?? 'İşlem'}
              dateLabel={shortDate(tx.localDate)}
              category={category ?? 'Diğer'}
              amount={tx.amountBaseMinor}
              kind="expense"
              statusLabel="Ödendi"
              done
              onPress={() => router.push({ pathname: '/transactions/[id]', params: { id: tx.id } })}
            />
          ))}
        </Group>
      ) : null}
    </Page>
  );
}
