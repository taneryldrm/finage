import { count, isNull } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { router, type Href } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HeroAmount } from '@/components/amount';
import { CapsuleBar } from '@/components/capsule-bar';
import { Group } from '@/components/group';
import { ListRow } from '@/components/list-row';
import { OfflineBanner } from '@/components/offline-banner';
import { Segmented } from '@/components/segmented';
import { SuggestionCard } from '@/components/suggestion-card';
import { TransactionRow } from '@/components/transaction-row';
import { useDb } from '@/db/provider';
import { goals, transactions } from '@/db/schema';
import { formatMoney } from '@/domain/money';
import { daysBetween, fromLocalDate, shortDate, toLocalDate } from '@/domain/period';
import { DayView, FUTURE_DAYS } from '@/features/home/day-view';
import { useFilter } from '@/features/home/filter';
import { useHomeTab } from '@/features/home/tab';
import { confirmRecurring } from '@/features/recurring/processor';
import { useRules } from '@/features/recurring/queries';
import { usePeriodData } from '@/features/home/use-period-data';
import { useUpcoming } from '@/features/upcoming/use-upcoming';
import { useSetting } from '@/features/settings/use-setting';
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
  const tab = useHomeTab((s) => s.tab);
  const setTab = useHomeTab((s) => s.set);
  const filter = useFilter();
  const database = useDb();
  // Confirm-mode rules that are due (e.g. Maaş): surface them here instead of only inside Tekrarlayanlar.
  const pending = useRules().filter((r) => r.mode === 'confirm' && r.nextRunDate <= toLocalDate(new Date()) && !r.pausedAt);
  const p = usePeriodData(filter.month ? new Date(filter.month.y, filter.month.m, 15) : undefined);
  const ws = useWalletsWithBalance();
  const upcoming = useUpcoming(FUTURE_DAYS);
  const [view, setView] = useSetting('home_view');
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
  const { data: anyTx } = useLiveQuery(database.select({ n: count() }).from(transactions).where(isNull(transactions.deletedAt)));
  const { data: anyGoal } = useLiveQuery(database.select({ n: count() }).from(goals).where(isNull(goals.deletedAt)));
  // Getting-started checklist: every step is checked off by real data, not just the card one.
  const steps = [
    { key: 'tx', icon: 'kalem' as const, title: 'İlk harcamanı yaz', meta: 'Bir cümle yeter: "dün market 450"', href: '/add', done: (anyTx[0]?.n ?? 0) > 0 },
    { key: 'card', icon: 'kart' as const, title: 'Kartını ekle', meta: 'Son ödeme gününü hatırlatayım', href: '/wallets/new', done: ws.some((w) => w.type === 'credit_card') },
    { key: 'goal', icon: 'hedef' as const, title: 'Bir hedef koy', meta: 'Neye biriktirdiğini bileyim', href: '/goals/new', done: (anyGoal[0]?.n ?? 0) > 0 },
  ];
  // Category / wallet / amount filters narrow the list, so the hero must sum the same rows (month alone keeps the period view).
  const narrowed = filter.categories.length > 0 || filter.wallets.length > 0 || filter.min !== null || filter.max !== null;
  const doneRows = rows.filter((r) => r.kind === 'tx');
  const narrowedSum = doneRows.reduce((s, r) => s + r.amount, 0);
  const heroValue = narrowed ? narrowedSum : tab === 'income' ? p.income : p.income > 0 ? p.remaining : p.expense;
  const heroLabel = narrowed ? (tab === 'income' ? 'Gelir' : 'Harcanan') : tab === 'income' ? 'Toplam Gelir' : p.income > 0 || empty ? 'Kalan' : 'Harcanan';
  const expected = upcoming.filter((u) => u.type === 'income' && u.date > today && u.date < periodEndKey).reduce((s, u) => s + u.amount, 0);
  const subline = narrowed
    ? `${doneRows.length} işlem`
    : tab === 'income'
      ? `${expected ? `Beklenen ${lira(expected)} · ` : ''}Tahsil edilen ${lira(p.income)}`
      : empty
        ? `${p.hasPayday ? 'Maaşa' : 'Ay sonuna'} ${p.daysLeft} gün`
        : p.dailyAllowance !== null && p.remaining < 0
          ? `Bütçeyi ${lira(-p.remaining)} aştın · ${p.hasPayday ? 'Maaşa' : 'Ay sonuna'} ${p.daysLeft} gün`
          : p.dailyAllowance !== null
          ? `Günde ${lira(p.dailyAllowance)} harcayabilirsin · ${p.hasPayday ? 'Maaşa' : 'Ay sonuna'} ${p.daysLeft} gün`
          : `${filter.month ? 'Günlük' : 'Bu ay günlük'} ortalaman ${lira(p.dailyAverage)}`;

  const pendingCard = pending.length ? (
    <SuggestionCard
      text={pending.length === 1 ? `${pending[0].title} (${lira(pending[0].t.amount)}) ${pending[0].t.type === 'income' ? 'yattı mı?' : 'ödendi mi?'}` : `${pending.length} tekrarlayan kayıt onay bekliyor`}
      primary={pending.length === 1 ? { label: 'Onayla', onPress: () => confirmRecurring(database, pending[0].id) } : { label: 'Gör', onPress: () => router.push('/recurring') }}
      onPress={() => router.push('/recurring')}
    />
  ) : null;

  if (view === 'day' && !empty) {
    const names = new Map(ws.map((w) => [w.id, w.name]));
    return (
      <View style={{ flex: 1, backgroundColor: colors.canvas, paddingTop: insets.top + 16 }}>
        <View style={{ paddingHorizontal: 16, gap: 12, paddingBottom: pendingCard ? 16 : 0 }}>
          <OfflineBanner />
          {pendingCard}
        </View>
        <DayView upcoming={upcoming.map((u) => ({ ...u, walletName: u.walletId ? names.get(u.walletId) : undefined }))} onMonthly={() => setView('month')} />
        <CapsuleBar />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 16, paddingHorizontal: 16, paddingBottom: 120, gap: 20 }} showsVerticalScrollIndicator={false}>
        <OfflineBanner />
        {pendingCard}
        <View style={{ alignItems: 'center', gap: 6, paddingBottom: 4 }}>
          {p.ready ? <HeroAmount value={heroValue} sign={heroValue < 0 ? 'expense' : 'none'} /> : <View style={{ height: 52 }} />}
          <Pressable hitSlop={8} onPress={() => router.push('/transactions/filter')}>
            <Text style={[type.heroSub, { color: colors.textSecondary }]}>
              {p.label} · <Text style={{ fontFamily: fonts.semibold, color: colors.textPrimary }}>{heroLabel}</Text>
              {filter.active ? ' · Filtreli' : ''} <Text style={{ color: colors.textSecondary }}>⌄</Text>
            </Text>
          </Pressable>
          {filter.active ? (
            <Pressable hitSlop={8} onPress={() => filter.clear()}>
              <Text style={[type.meta, { color: colors.brandStrong, fontFamily: fonts.semibold }]}>Filtreyi temizle</Text>
            </Pressable>
          ) : null}
          <Pressable hitSlop={8} onPress={() => router.push('/upcoming')}>
            <Text style={[type.note, { color: colors.textSecondary }]}>{subline}</Text>
          </Pressable>
          {empty ? null : (
            <Pressable hitSlop={8} onPress={() => setView('day')}>
              <Text style={[type.meta, { color: colors.brandStrong, fontFamily: fonts.semibold }]}>Günlere göre gör</Text>
            </Pressable>
          )}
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
          <Group title="Hadi başlayalım" count={`${steps.filter((x) => x.done).length}/3`}>
            {steps.map((x) => (
              <ListRow
                key={x.key}
                icon={x.done ? 'tik' : x.icon}
                title={x.title}
                meta={x.meta}
                value={x.done ? 'Tamamlandı' : undefined}
                valueColor={x.done ? colors.income : undefined}
                onPress={() => router.push(x.href as Href)}
              />
            ))}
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
      <CapsuleBar />
    </View>
  );
}
