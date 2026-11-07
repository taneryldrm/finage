import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HeroAmount } from '@/components/amount';
import { CapsuleBar } from '@/components/capsule-bar';
import { Group } from '@/components/group';
import { ListRow } from '@/components/list-row';
import { OfflineBanner } from '@/components/offline-banner';
import { Segmented } from '@/components/segmented';
import { ToastHost } from '@/components/toast';
import { TransactionRow } from '@/components/transaction-row';
import { formatMoney } from '@/domain/money';
import { daysBetween, fromLocalDate, shortDate, toLocalDate } from '@/domain/period';
import { useFilter } from '@/features/home/filter';
import { usePeriodData } from '@/features/home/use-period-data';
import { useUpcoming } from '@/features/upcoming/use-upcoming';
import { useWalletsWithBalance } from '@/features/wallets/queries';
import { fonts, type, useTheme } from '@/theme';

type Tab = 'income' | 'expense';
type Row =
  | { kind: 'tx'; id: string; title: string; date: string; category: string; amount: number; type: Tab; status: string; walletId: string; href: string }
  | { kind: 'up'; id: string; title: string; date: string; category: string; amount: number; type: Tab; status: string; walletId: string; href: string };

/** HOME-01 — Ana sayfa (Gider / Gelir) · HOME-02 boş durum. */
export default function Home() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>('expense');
  const filter = useFilter();
  const p = usePeriodData(filter.month ? new Date(filter.month.y, filter.month.m, 15) : undefined);
  const ws = useWalletsWithBalance();
  const upcoming = useUpcoming(40);
  const today = toLocalDate(new Date());
  const lira = (k: number) => formatMoney(k, { cents: false });
  const periodEndKey = toLocalDate(new Date(p.endDate));

  const matches = (r: Row) =>
    (!filter.categories.length || filter.categories.includes(r.category)) &&
    (!filter.wallets.length || filter.wallets.includes(r.walletId)) &&
    (filter.min === null || r.amount >= filter.min) &&
    (filter.max === null || r.amount <= filter.max);

  const rows: Row[] = [
    ...p.txs.map(
      (t): Row => ({
        kind: 'tx',
        id: t.id,
        title: t.title,
        date: t.localDate,
        category: t.category,
        amount: t.amount,
        type: t.type,
        status: t.type === 'income' ? 'Yattı' : t.installmentNo ? `Taksit ${t.installmentNo}/${t.installmentCount ?? '?'}` : 'Ödendi',
        walletId: t.walletId,
        href: `/transactions/${t.id}`,
      }),
    ),
    ...(filter.month
      ? []
      : upcoming
          .filter((u) => u.date > today && u.date < periodEndKey && u.kind !== 'installment')
          .map((u): Row => ({ kind: 'up', id: u.key, title: u.title, date: u.date, category: u.category, amount: u.amount, type: u.type, status: u.meta === 'Bekliyor' ? 'Bekliyor' : u.meta, walletId: u.walletId ?? 'other', href: u.href }))),
  ].filter((r) => r.type === tab && matches(r));

  const groups = new Map<string, Row[]>();
  for (const r of rows) groups.set(r.walletId, [...(groups.get(r.walletId) ?? []), r]);
  const ordered = [...groups.entries()].sort((a, b) => (ws.find((w) => w.id === a[0])?.sortOrder ?? 99) - (ws.find((w) => w.id === b[0])?.sortOrder ?? 99));

  const empty = p.ready && p.txs.length === 0 && !filter.active;
  const heroValue = tab === 'income' ? p.income : p.income > 0 ? p.remaining : p.expense;
  const heroLabel = tab === 'income' ? 'Toplam Gelir' : p.income > 0 || empty ? 'Kalan' : 'Harcanan';
  const expected = upcoming.filter((u) => u.type === 'income' && u.date > today && u.date < periodEndKey).reduce((s, u) => s + u.amount, 0);
  const subline =
    tab === 'income'
      ? `${expected ? `Beklenen ${lira(expected)} · ` : ''}Tahsil edilen ${lira(p.income)}`
      : empty
        ? `${p.hasPayday ? 'Maaşa' : 'Ay sonuna'} ${p.daysLeft} gün`
        : p.dailyAllowance !== null
          ? `Günde ${lira(p.dailyAllowance)} harcayabilirsin · ${p.hasPayday ? 'Maaşa' : 'Ay sonuna'} ${p.daysLeft} gün`
          : `Bu ay günlük ortalaman ${lira(p.dailyAverage)}`;

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 16, paddingHorizontal: 16, paddingBottom: 120, gap: 20 }} showsVerticalScrollIndicator={false}>
        <OfflineBanner />
        <View style={{ alignItems: 'center', gap: 6, paddingBottom: 4 }}>
          <HeroAmount value={heroValue} sign={heroValue < 0 ? 'expense' : 'none'} />
          <Pressable hitSlop={8} onPress={() => router.push('/transactions/filter')}>
            <Text style={[type.heroSub, { color: colors.textSecondary }]}>
              {p.label} · <Text style={{ fontFamily: fonts.semibold, color: colors.textPrimary }}>{heroLabel}</Text>
              {filter.active ? ' · Filtreli' : ''}
            </Text>
          </Pressable>
          <Pressable hitSlop={8} onPress={() => router.push('/upcoming')}>
            <Text style={[type.note, { color: colors.textSecondary }]}>{subline}</Text>
          </Pressable>
        </View>
        <Segmented<Tab>
          options={[
            { value: 'income', label: 'Gelir' },
            { value: 'expense', label: 'Gider' },
          ]}
          value={tab}
          onChange={setTab}
        />
        {empty ? (
          <Group title="Hadi başlayalım" count={`${ws.some((w) => w.type === 'credit_card') ? 1 : 0}/3`}>
            {[
              <ListRow key="1" icon="kalem" title="İlk harcamanı yaz" meta='Bir cümle yeter: "dün market 450"' onPress={() => router.push('/add')} />,
              <ListRow key="2" icon="kart" title="Kartını ekle" meta="Son ödeme gününü hatırlatayım" onPress={() => router.push('/wallets/new')} />,
              <ListRow key="3" icon="hedef" title="Bir hedef koy" meta="Neye biriktirdiğini bileyim" onPress={() => router.push('/goals/new')} />,
            ]}
          </Group>
        ) : (
          ordered.map(([walletId, items]) => (
            <Group key={walletId} title={ws.find((w) => w.id === walletId)?.name ?? 'Diğer'} count={`${items.length} İşlem`}>
              {items
                .sort((a, b) => (a.kind === b.kind ? b.date.localeCompare(a.date) : a.kind === 'tx' ? -1 : 1))
                .map((r) => (
                  <TransactionRow
                    key={r.id}
                    title={r.title}
                    dateLabel={shortDate(r.date)}
                    dateAccent={r.kind === 'up' && daysBetween(new Date(), fromLocalDate(r.date)) <= 5}
                    category={r.category}
                    amount={r.amount}
                    kind={r.type}
                    statusLabel={r.status}
                    done={r.kind === 'tx'}
                    onPress={() => router.push(r.href as Href)}
                  />
                ))}
            </Group>
          ))
        )}
      </ScrollView>
      <ToastHost />
      <CapsuleBar />
    </View>
  );
}
