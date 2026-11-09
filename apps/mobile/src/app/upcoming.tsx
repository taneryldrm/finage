import { Text } from 'react-native';
import { router, type Href } from 'expo-router';

import { Group } from '@/components/group';
import { type, useTheme } from '@/theme';
import { Hero } from '@/components/hero';
import { Page } from '@/components/page';
import { TopBar } from '@/components/top-bar';
import { TransactionRow } from '@/components/transaction-row';
import { formatMoney } from '@/domain/money';
import { addDaysLocal, daysBetween, fromLocalDate, shortDate, toLocalDate } from '@/domain/period';
import { useUpcoming, type Upcoming } from '@/features/upcoming/use-upcoming';

/** HOME-03 — Yaklaşan ödemeler. */
export default function UpcomingScreen() {
  const items = useUpcoming(30);
  const today = toLocalDate(new Date());
  const day = (new Date().getDay() + 6) % 7;
  const endThisWeek = addDaysLocal(today, 7 - day);
  const endNextWeek = addDaysLocal(endThisWeek, 7);
  const out = items.filter((u) => u.type === 'expense').reduce((s, u) => s + u.amount, 0);
  const incoming = items.filter((u) => u.type === 'income').slice(0, 2);
  const groups: [string, Upcoming[]][] = [
    ['Bu hafta', items.filter((u) => u.date < endThisWeek)],
    ['Gelecek hafta', items.filter((u) => u.date >= endThisWeek && u.date < endNextWeek)],
    ['Sonra', items.filter((u) => u.date >= endNextWeek)],
  ];
  const lira = (k: number) => formatMoney(k, { cents: false });
  const { colors } = useTheme();
  return (
    <Page>
      <TopBar title="Yaklaşanlar" />
      <Hero
        value={out}
        sign="none"
        label="Önümüzdeki 30 gün"
        strong="Çıkacak"
        sub={incoming.length ? `Gelecek: ${incoming.map((u) => `${u.title} ${lira(u.amount)} (${shortDate(u.date)})`).join(' · ')}` : undefined}
        subColor="#059669"
      />
      {groups
        .filter(([, l]) => l.length)
        .map(([title, list]) => (
          <Group key={title} title={title} count={String(list.length)}>
            {list.map((u) => (
              <TransactionRow
                key={u.key}
                title={u.title}
                dateLabel={shortDate(u.date)}
                dateAccent={daysBetween(new Date(), fromLocalDate(u.date)) <= 3}
                category={u.category}
                amount={u.amount}
                kind={u.type}
                statusLabel={u.meta}
                done={false}
                onPress={() => router.push(u.href as Href)}
              />
            ))}
          </Group>
        ))}
      {!items.length ? (
        <Text style={[type.rowTitle, { color: colors.textSecondary }]}>
          Önümüzdeki 30 günde planlı ödeme yok. Abonelik, tekrarlayan kayıt, kart son ödemesi ve borç vadeleri eklendikçe burada görünür.
        </Text>
      ) : null}
    </Page>
  );
}
