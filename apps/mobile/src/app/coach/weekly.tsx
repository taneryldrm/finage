import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HeroAmount } from '@/components/amount';
import { BarChart } from '@/components/bar-chart';
import { Icon } from '@/components/icon';
import { PrimaryButton } from '@/components/primary-button';
import { useDb } from '@/db/provider';
import { buildWeeklyDigest, weekStart } from '@/domain/insights';
import { addDaysLocal, fromLocalDate, MONTHS_SHORT } from '@/domain/period';
import { useTxLite } from '@/features/coach/use-tx-lite';
import { useIsPremium } from '@/features/premium/store';
import { maybeRequestReview } from '@/features/review/request-review';
import { fonts, type, useTheme } from '@/theme';

const num = (k: number) => Math.round(k / 100).toLocaleString('tr-TR');

/** COACH-02 — Haftalık özet (story). Free plan sees the first card; Premium sees all (docs/11 §3). */
export default function Weekly() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const d = useDb();
  const txs = useTxLite();
  // The digest (Monday 09:00 notification) summarizes the last completed week, not the one that just started.
  const now = new Date();
  const week = weekStart(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7));
  const cards = useMemo(() => buildWeeklyDigest(txs, week), [txs, week]);
  const [i, setI] = useState(0);
  const premium = useIsPremium();
  const card = cards[Math.min(i, cards.length - 1)];
  // Free plan: the first card, then one locked card that leads to the paywall.
  const locked = !premium && i >= 1;
  const s = fromLocalDate(week);
  const e = fromLocalDate(addDaysLocal(week, 6));
  const range = s.getMonth() === e.getMonth() ? `${s.getDate()}–${e.getDate()} ${MONTHS_SHORT[e.getMonth()]}` : `${s.getDate()} ${MONTHS_SHORT[s.getMonth()]} – ${e.getDate()} ${MONTHS_SHORT[e.getMonth()]}`;

  if (!card) return null;
  // Closing a digest the user has just read is one of the two rating-prompt triggers (features/review).
  const close = () => {
    router.back();
    void maybeRequestReview(d, 'weekly_digest');
  };
  const next = () => (!locked && i < cards.length - 1 ? setI(i + 1) : close());

  return (
    <Pressable onPress={next} style={{ flex: 1, backgroundColor: colors.canvas, paddingTop: insets.top + 14, paddingHorizontal: 16, paddingBottom: Math.max(insets.bottom, 34), gap: 24 }}>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {cards.map((_, k) => (
          <View key={k} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: k <= i ? colors.textPrimary : colors.track }} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={[type.note, { color: colors.textSecondary }]}>
          {range} haftan · {i + 1}/{cards.length}
        </Text>
        <Pressable hitSlop={12} onPress={close}>
          <Icon name="kapat" size={20} color={colors.textPrimary} />
        </Pressable>
      </View>
      <View style={{ height: 16 }} />
      {locked ? (
        <>
          <Icon name="kilit" size={28} color={colors.textPrimary} />
          <Text style={{ fontFamily: fonts.semibold, fontSize: 20, letterSpacing: -0.2, color: colors.textPrimary }}>Haftanın {cards.length - 1} kartı daha var</Text>
          <Text style={[type.rowTitle, { color: colors.textPrimary }]}>Kategorilerin, limitlerin ve sana özel önerilerle haftalık özetinin tamamı Premium&apos;da.</Text>
          <View style={{ flex: 1 }} />
          <PrimaryButton label="Tam haftalık özetini gör" onPress={() => router.replace({ pathname: '/premium', params: { title: 'Tam haftalık özetini gör' } })} />
          <Text style={[type.meta, { color: colors.textSecondary, textAlign: 'center' }]}>Kapatmak için dokun</Text>
        </>
      ) : (
        <>
      <Text style={{ fontFamily: fonts.semibold, fontSize: 20, letterSpacing: -0.2, color: colors.textPrimary }}>{card.title}</Text>
      <HeroAmount value={card.amount} sign={card.sign ?? 'none'} />
      {card.bars ? <BarChart title={card.barsTitle ?? ''} bars={card.bars} format={num} /> : null}
      <Text style={[type.rowTitle, { color: colors.textPrimary }]}>{card.body}</Text>
      <View style={{ flex: 1 }} />
      {card.action ? <PrimaryButton label={card.action.label} onPress={() => router.push(card.action!.href as never)} /> : null}
      <Text style={[type.meta, { color: colors.textSecondary, textAlign: 'center' }]}>{i < cards.length - 1 ? 'Sonraki için dokun' : 'Kapatmak için dokun'}</Text>
        </>
      )}
    </Pressable>
  );
}
