import { and, desc, eq, inArray, isNull } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { router, type Href } from 'expo-router';
import { memo, useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { FlatList, Pressable, ScrollView, Text, useWindowDimensions, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import { HeroAmount } from '@/components/amount';
import { Group } from '@/components/group';
import { Icon } from '@/components/icon';
import { ListRow } from '@/components/list-row';
import { Segmented } from '@/components/segmented';
import { TransactionRow } from '@/components/transaction-row';
import { useDb } from '@/db/provider';
import { categories, installmentPlans, transactions, wallets } from '@/db/schema';
import { formatMoney } from '@/domain/money';
import { addDaysLocal, fromLocalDate, MONTHS, toLocalDate } from '@/domain/period';
import { useHomeTab, type HomeTab } from '@/features/home/tab';
import type { Upcoming } from '@/features/upcoming/use-upcoming';
import { fonts, type, useTheme } from '@/theme';

export type DayUpcoming = Upcoming & { walletName?: string };

/** Days reachable to the left (past) and right (future) of today. Future matches the upcoming horizon. */
const PAST_DAYS = 730;
export const FUTURE_DAYS = 60;
const WEEKDAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const OFFSETS = Array.from({ length: PAST_DAYS + FUTURE_DAYS + 1 }, (_, i) => i - PAST_DAYS);

const lira = (k: number) => formatMoney(k, { cents: false });

/** "Bugün" / "Dün" / "Yarın" or the weekday, and "9 Kasım 2026". */
export function dayTitle(date: string, today: string) {
  const d = fromLocalDate(date);
  const rel = date === today ? 'Bugün' : date === addDaysLocal(today, -1) ? 'Dün' : date === addDaysLocal(today, 1) ? 'Yarın' : WEEKDAYS[d.getDay()];
  const sameYear = d.getFullYear() === fromLocalDate(today).getFullYear();
  return { rel, full: `${d.getDate()} ${MONTHS[d.getMonth()]}${sameYear ? '' : ` ${d.getFullYear()}`}${rel === WEEKDAYS[d.getDay()] ? '' : ` ${WEEKDAYS[d.getDay()]}`}` };
}

/**
 * HOME-01 — Ana sayfa: ortada bugün, sola kaydır önceki gün, sağa kaydır sonraki gün.
 * Gelir / Gider seçici her günün tutarının altında; seçim tüm günlerde ortaktır.
 * `onboarding`: hiç kaydı olmayan kullanıcıya bugünün sayfasında gösterilen başlangıç listesi.
 */
export function DayView({ upcoming, onboarding }: { upcoming: DayUpcoming[]; onboarding?: ReactNode }) {
  const { colors } = useTheme();
  const tab = useHomeTab((s) => s.tab);
  const setTab = useHomeTab((s) => s.set);
  const { width } = useWindowDimensions();
  const today = useMemo(() => toLocalDate(new Date()), []);
  const [index, setIndex] = useState(PAST_DAYS);
  const list = useRef<FlatList<number>>(null);
  const date = addDaysLocal(today, OFFSETS[index]);
  const title = dayTitle(date, today);

  const go = useCallback((i: number) => {
    const next = Math.max(0, Math.min(OFFSETS.length - 1, i));
    list.current?.scrollToIndex({ index: next, animated: Math.abs(next - index) <= 3 });
    setIndex(next);
  }, [index]);

  const onEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width));

  const arrow = (dir: -1 | 1, disabled: boolean) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={dir < 0 ? 'Önceki gün' : 'Sonraki gün'}
      disabled={disabled}
      hitSlop={10}
      onPress={() => go(index + dir)}
      style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, opacity: disabled ? 0.3 : 1 }}>
      <View style={dir < 0 ? { transform: [{ rotate: '180deg' }] } : undefined}>
        <Icon name="chevron" size={16} color={colors.textPrimary} />
      </View>
    </Pressable>
  );

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 12 }}>
        {arrow(-1, index === 0)}
        <View style={{ flex: 1, alignItems: 'center', gap: 2 }}>
          <Text style={{ fontFamily: fonts.semibold, fontSize: 17, color: colors.textPrimary }}>{title.rel}</Text>
          <Text style={[type.note, { color: colors.textSecondary }]}>{title.full}</Text>
        </View>
        {arrow(1, index === OFFSETS.length - 1)}
      </View>
      {index !== PAST_DAYS ? (
        <View style={{ flexDirection: 'row', justifyContent: 'center', paddingTop: 8 }}>
          <Pressable hitSlop={8} onPress={() => go(PAST_DAYS)}>
            <Text style={[type.meta, { color: colors.brandStrong, fontFamily: fonts.semibold }]}>Bugüne dön</Text>
          </Pressable>
        </View>
      ) : null}
      <FlatList
        ref={list}
        data={OFFSETS}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(o) => String(o)}
        initialScrollIndex={PAST_DAYS}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        initialNumToRender={1}
        maxToRenderPerBatch={3}
        windowSize={3}
        onMomentumScrollEnd={onEnd}
        extraData={tab}
        renderItem={({ item }) => (
          <DayPage width={width} date={addDaysLocal(today, item)} today={today} upcoming={upcoming} tab={tab} onTab={setTab} onboarding={item === 0 ? onboarding : undefined} />
        )}
      />
    </View>
  );
}

type DayRow = { id: string; title: string; category: string; amount: number; type: 'expense' | 'income'; status: string; wallet: string; done: boolean; href: string; approx?: boolean };

type PageProps = { width: number; date: string; today: string; upcoming: DayUpcoming[]; tab: HomeTab; onTab: (t: HomeTab) => void; onboarding?: ReactNode };

const DayPage = memo(function DayPage({ width, date, today, upcoming, tab, onTab, onboarding }: PageProps) {
  const { colors } = useTheme();
  const d = useDb();
  const { data, updatedAt } = useLiveQuery(
    d
      .select({
        id: transactions.id,
        type: transactions.type,
        amount: transactions.amountBaseMinor,
        merchant: transactions.merchantNormalized,
        categoryName: categories.name,
        walletName: wallets.name,
        installmentNo: transactions.installmentNo,
        installmentCount: installmentPlans.count,
      })
      .from(transactions)
      .leftJoin(categories, eq(categories.id, transactions.categoryId))
      .innerJoin(wallets, eq(wallets.id, transactions.walletId))
      .leftJoin(installmentPlans, eq(installmentPlans.id, transactions.installmentPlanId))
      .where(and(eq(transactions.localDate, date), isNull(transactions.deletedAt), inArray(transactions.type, ['expense', 'income'])))
      .orderBy(desc(transactions.createdAt)),
    [date],
  );

  const future = date > today;
  const txs: DayRow[] = data.map((r) => ({
    id: r.id,
    title: r.merchant ?? r.categoryName ?? (r.type === 'income' ? 'Gelir' : 'Gider'),
    category: r.categoryName ?? 'Diğer',
    amount: r.amount,
    type: r.type as 'expense' | 'income',
    status: r.installmentNo ? `Taksit ${r.installmentNo}/${r.installmentCount ?? '?'}` : future ? 'Bekliyor' : r.type === 'income' ? 'Yattı' : 'Ödendi',
    wallet: r.walletName,
    done: !future,
    href: `/transactions/${r.id}`,
  }));
  // Installments are already real (future-dated) rows above; the rest of "upcoming" is planned, not yet recorded.
  const planned: DayRow[] =
    date < today
      ? []
      : upcoming
          .filter((u) => u.date === date && u.kind !== 'installment')
          .map((u) => ({ id: u.key, title: u.title, category: u.category, amount: u.amount, type: u.type, status: u.meta, wallet: u.walletName ?? 'Planlı', done: false, href: u.href, approx: u.approx }));

  const sum = (rs: DayRow[]) => rs.reduce((s, r) => s + r.amount, 0);
  const tabTxs = txs.filter((r) => r.type === tab);
  const tabPlanned = planned.filter((r) => r.type === tab);
  // Today/past: the hero is what actually happened; planned items are listed but not counted.
  const hero = sum(tabTxs) + (future ? sum(tabPlanned) : 0);
  const heroLabel = tab === 'income' ? (future ? 'Beklenen gelir' : 'Gelir') : future ? 'Planlanan gider' : 'Harcanan';
  const other = sum(txs.filter((r) => r.type !== tab));
  const parts = [
    tabTxs.length ? `${tabTxs.length} işlem` : null,
    tabPlanned.length ? (future ? `${tabPlanned.length} planlanan` : `Bekleyen ${lira(sum(tabPlanned))}`) : null,
    other ? `${tab === 'income' ? 'Gider' : 'Gelir'} ${lira(other)}` : null,
  ].filter(Boolean);

  const row = (r: DayRow) => (
    <TransactionRow
      key={r.id}
      title={r.title}
      dateLabel={r.wallet}
      category={r.category}
      amount={r.amount}
      approx={r.approx}
      kind={r.type}
      statusLabel={r.status}
      done={r.done}
      onPress={() => router.push(r.href as Href)}
    />
  );

  return (
    <ScrollView style={{ width }} nestedScrollEnabled contentContainerStyle={{ paddingTop: 20, paddingHorizontal: 16, paddingBottom: 120, gap: 20 }} showsVerticalScrollIndicator={false}>
      <View style={{ alignItems: 'center', gap: 6, paddingBottom: 4 }}>
        {updatedAt !== undefined ? <HeroAmount value={hero} /> : <View style={{ height: 52 }} />}
        <Text style={[type.heroSub, { color: colors.textSecondary }]}>
          <Text style={{ fontFamily: fonts.semibold, color: colors.textPrimary }}>{heroLabel}</Text>
          {parts.length ? ` · ${parts.join(' · ')}` : ''}
        </Text>
      </View>
      <Segmented<HomeTab>
        options={[
          { value: 'income', label: 'Gelir' },
          { value: 'expense', label: 'Gider' },
        ]}
        value={tab}
        onChange={onTab}
      />
      {onboarding}
      {tabTxs.length ? <Group title={future ? 'Kayıtlı' : 'İşlemler'} count={`${tabTxs.length} İşlem`}>{tabTxs.map(row)}</Group> : null}
      {tabPlanned.length ? <Group title="Planlanan" count={`${tabPlanned.length} Kayıt`}>{tabPlanned.map(row)}</Group> : null}
      {updatedAt !== undefined && !onboarding && !tabTxs.length && !tabPlanned.length ? (
        <Group title={future ? 'Plan yok' : tab === 'income' ? 'Gelir yok' : 'Gider yok'}>
          {[
            <ListRow
              key="add"
              icon="kalem"
              title={future ? 'Bu gün için bir şey planlanmamış' : tab === 'income' ? 'Bu gün gelir kaydı yok' : 'Bu gün gider kaydı yok'}
              meta={future ? 'Tekrarlayan ödeme ve abonelikler burada görünür' : 'Eklemek için dokun'}
              onPress={future ? undefined : () => router.push('/add')}
            />,
          ]}
        </Group>
      ) : null}
    </ScrollView>
  );
});
