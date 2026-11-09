import { useState } from 'react';
import { eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Group } from '@/components/group';
import { Hero } from '@/components/hero';
import { ListRow } from '@/components/list-row';
import { Page } from '@/components/page';
import { PrimaryButton } from '@/components/primary-button';
import { SecondaryButton } from '@/components/secondary-button';
import { SuggestionCard } from '@/components/suggestion-card';
import { useToast } from '@/components/toast';
import { TopBar } from '@/components/top-bar';
import { useDb } from '@/db/provider';
import { buyDecisions, profile, savingsEvents } from '@/db/schema';
import { analyzeBuy, incomeFromRange } from '@/domain/buy';
import { formatMoney, parseAmount } from '@/domain/money';
import { toLocalDate } from '@/domain/period';
import { useBuyDraft } from '@/features/buy/store';
import { useGoals } from '@/features/goals/queries';
import { usePeriodData } from '@/features/home/use-period-data';
import { resolveWallet } from '@/features/transactions/service';
import { useDraft } from '@/features/transactions/draft';
import { uuidv7 } from '@/lib/id';
import { type, useTheme } from '@/theme';

const lira = (k: number) => formatMoney(k, { cents: false });

/** BUY-03 — Alsam mı? sonuç. */
export default function BuyResult() {
  const { colors } = useTheme();
  const d = useDb();
  const b = useBuyDraft();
  const price = parseAmount(b.price) ?? 0;
  const p = usePeriodData();
  const { data: me } = useLiveQuery(d.select().from(profile).where(eq(profile.id, 'me')));
  const goal = useGoals().find((g) => g.status === 'active');
  const a = analyzeBuy({
    price,
    installments: b.installments,
    remaining: p.remaining,
    monthlyIncome: p.income || incomeFromRange(me[0]?.incomeRange),
    goal: goal ? { name: goal.name, monthlyPace: goal.monthlyNeeded ?? goal.monthlyPace } : null,
    daysLeft: p.daysLeft,
  });

  const [hideTip, setHideTip] = useState(false);
  const alternatives = [
    <ListRow key="w" icon="tekrar" title="48 saat bekle" meta="Dürtüsel alımların çoğu 2 günde unutulur" />,
    <ListRow key="s" icon="kart" title="İkinci el" meta="Benzer ürün" value={`~${lira(a.secondHand)}`} />,
    // Already paying in installments: offering "3 taksit" again is noise.
    ...(b.installments && b.installments > 1 ? [] : [<ListRow key="t" icon="kart" title="3 taksit" meta="Gelecek 3 ay" value={`${lira(a.threeInstallments)}/ay`} />]),
  ];

  const decide = async (decision: 'bought' | 'skipped' | 'later') => {
    const id = uuidv7();
    await d.insert(buyDecisions).values({
      id,
      itemName: b.item.trim(),
      priceMinor: price,
      installments: b.installments,
      analysis: a,
      decision,
      decidedAt: new Date().toISOString(),
      remindAt: decision === 'later' ? new Date(Date.now() + 2 * 86400000).toISOString() : null,
    });
    if (decision === 'skipped') {
      await d.insert(savingsEvents).values({ id: uuidv7(), source: 'buy_skipped', refId: id, amountMinor: price, localDate: toLocalDate(new Date()) });
      useToast.getState().show(`Vazgeçtin · ${lira(price)} tasarrufa eklendi`);
    }
    const item = b.item.trim();
    const installments = b.installments;
    b.set({ item: '', price: '', installments: null });
    if (decision === 'bought') {
      // "Aldım" → record the purchase right away, prefilled (amount, store, installments).
      const wallet = await resolveWallet(d, '');
      useDraft.getState().reset({ kind: 'expense', amount: price, merchant: item, installments: installments && installments > 1 ? installments : 1, walletId: wallet?.id ?? null, source: 'manual' });
      router.replace('/add/manual');
      return;
    }
    router.dismissTo('/buy/history');
  };

  return (
    <Page>
      <TopBar title="Alsam mı?" />
      <Hero value={price} label={b.item} strong={b.installments ? `${b.installments} taksit` : 'Peşin'} />
      <Group title="Etkisi">
        {[
          <ListRow
            key="b"
            icon="limit"
            title="Bu ayki bütçen"
            meta={`Kalan ${lira(p.remaining)} → ${lira(a.after)}`}
            value={a.budgetPct !== null ? `−%${a.budgetPct}` : undefined}
            valueColor={colors.warning}
          />,
          ...(goal && a.goalDelayDays !== null ? [<ListRow key="g" icon="hedef" title={goal.name} meta="Hedefin gecikir" value={`${a.goalDelayDays} gün`} />] : []),
          ...(a.laborHours !== null ? [<ListRow key="l" icon="takvim" title="Emeğin" meta="Saatlik net gelirine göre" value={`≈ ${a.laborHours} saat`} />] : []),
        ]}
      </Group>
      {a.turnsNegative && !hideTip ? (
        <SuggestionCard text="Bu alım ay sonu tahminini eksiye çeviriyor. Acil değilse maaştan sonraya bırakmak daha rahat olur." dismiss={{ label: 'Yoksay', onPress: () => setHideTip(true) }} primary={{ label: 'Hatırlat', onPress: () => decide('later') }} />
      ) : null}
      <Group title="Alternatifler" count={String(alternatives.length)}>
        {alternatives}
      </Group>
      <Text style={[type.note, { color: colors.textSecondary }]}>Karar senin.</Text>
      <PrimaryButton label="Vazgeçtim" onPress={() => decide('skipped')} />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <SecondaryButton label="Aldım" onPress={() => decide('bought')} />
        <SecondaryButton label="Sonra hatırlat" onPress={() => decide('later')} />
      </View>
    </Page>
  );
}

