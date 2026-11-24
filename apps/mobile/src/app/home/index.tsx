import { count, isNull } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { router, type Href } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CapsuleBar } from '@/components/capsule-bar';
import { Group } from '@/components/group';
import { ListRow } from '@/components/list-row';
import { OfflineBanner } from '@/components/offline-banner';
import { SuggestionCard } from '@/components/suggestion-card';
import { useDb } from '@/db/provider';
import { goals, transactions } from '@/db/schema';
import { formatMoney } from '@/domain/money';
import { toLocalDate } from '@/domain/period';
import { DayView, FUTURE_DAYS } from '@/features/home/day-view';
import { payRecurring } from '@/features/recurring/pay';
import { useRules } from '@/features/recurring/queries';
import { useUpcoming } from '@/features/upcoming/use-upcoming';
import { useWalletsWithBalance } from '@/features/wallets/queries';
import { useTheme } from '@/theme';

/** HOME-01 — Ana sayfa: günlere göre görünüm + Gelir / Gider seçici · HOME-02 boş durum (başlangıç listesi). */
export default function Home() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const database = useDb();
  // Confirm-mode rules that are due (e.g. Maaş): surface them here instead of only inside Tekrarlayanlar.
  const pending = useRules().filter((r) => r.mode === 'confirm' && r.nextRunDate <= toLocalDate(new Date()) && !r.pausedAt);
  const ws = useWalletsWithBalance();
  const upcoming = useUpcoming(FUTURE_DAYS);
  const lira = (k: number) => formatMoney(k, { cents: false });

  const { data: anyTx, updatedAt: txReady } = useLiveQuery(database.select({ n: count() }).from(transactions).where(isNull(transactions.deletedAt)));
  const { data: anyGoal } = useLiveQuery(database.select({ n: count() }).from(goals).where(isNull(goals.deletedAt)));
  const empty = txReady !== undefined && (anyTx[0]?.n ?? 0) === 0;
  // Getting-started checklist: every step is checked off by real data, not just the card one.
  const steps = [
    { key: 'tx', icon: 'kalem' as const, title: 'İlk harcamanı yaz', meta: 'Bir cümle yeter: "dün market 450"', href: '/add', done: (anyTx[0]?.n ?? 0) > 0 },
    { key: 'card', icon: 'kart' as const, title: 'Kartını ekle', meta: 'Son ödeme gününü hatırlatayım', href: '/wallets/new', done: ws.some((w) => w.type === 'credit_card') },
    { key: 'goal', icon: 'hedef' as const, title: 'Bir hedef koy', meta: 'Neye biriktirdiğini bileyim', href: '/goals/new', done: (anyGoal[0]?.n ?? 0) > 0 },
  ];
  const onboarding = empty ? (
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
  ) : undefined;

  const pendingCard = pending.length ? (
    <SuggestionCard
      text={pending.length === 1 ? (pending[0].t.variable ? `${pending[0].title} ödendi mi? Gelen tutarı gir.` : `${pending[0].title} (${lira(pending[0].t.amount)}) ${pending[0].t.type === 'income' ? 'yattı mı?' : 'ödendi mi?'}`) : `${pending.length} tekrarlayan kayıt onay bekliyor`}
      primary={pending.length === 1 ? { label: pending[0].t.variable ? 'Tutarı gir' : 'Onayla', onPress: () => payRecurring(database, pending[0]) } : { label: 'Gör', onPress: () => router.push('/recurring') }}
      onPress={() => router.push('/recurring')}
    />
  ) : null;

  const names = new Map(ws.map((w) => [w.id, w.name]));
  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas, paddingTop: insets.top + 16 }}>
      <View style={{ paddingHorizontal: 16, gap: 12, paddingBottom: pendingCard ? 16 : 0 }}>
        <OfflineBanner />
        {pendingCard}
      </View>
      <DayView upcoming={upcoming.map((u) => ({ ...u, walletName: u.walletId ? names.get(u.walletId) : undefined }))} onboarding={onboarding} />
      <CapsuleBar active="home" />
    </View>
  );
}
