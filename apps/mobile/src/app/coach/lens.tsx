import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Group } from '@/components/group';
import { Hero } from '@/components/hero';
import { ListRow } from '@/components/list-row';
import { Page } from '@/components/page';
import { PrimaryButton } from '@/components/primary-button';
import { TopBar } from '@/components/top-bar';
import { categoryByKey } from '@/domain/categories';
import { inflationLens } from '@/domain/insights';
import { MONTHS, toLocalDate } from '@/domain/period';
import { useTxLite } from '@/features/coach/use-tx-lite';
import { fonts, type, useTheme } from '@/theme';
import { ablative, dative } from '@/domain/tr';
import { useSetting } from '@/features/settings/use-setting';
import { PremiumGate } from '@/features/premium/premium-gate';

const lira = (k: number) => `${Math.round(k / 100).toLocaleString('tr-TR')} ₺`;

/** COACH-03 — Öneri detayı (enflasyon lensi). Compares the last two full months. */
function Lens() {
  const { colors } = useTheme();
  const { category = 'market' } = useLocalSearchParams<{ category?: string }>();
  const txs = useTxLite();
  const now = new Date();
  const prevFrom = toLocalDate(new Date(now.getFullYear(), now.getMonth() - 2, 1));
  const curFrom = toLocalDate(new Date(now.getFullYear(), now.getMonth() - 1, 1));
  const curTo = toLocalDate(new Date(now.getFullYear(), now.getMonth(), 1));
  const r = useMemo(() => inflationLens(txs, category, prevFrom, curFrom, curTo), [txs, category, prevFrom, curFrom, curTo]);
  const name = categoryByKey(category)?.name ?? category;
  const prevM = MONTHS[(now.getMonth() + 10) % 12];
  const curM = MONTHS[(now.getMonth() + 11) % 12];
  const [voted, setVoted] = useState(false);
  const effects = r.priceEffect + r.qtyEffect || 1;
  const mostlyPrice = r.priceEffect >= r.qtyEffect;

  const [ratings, setRatings] = useSetting('lens_feedback');
  const rateKey = `${category}:${prevFrom}`;
  const vote = async (v: number) => {
    setVoted(true);
    await setRatings({ ...ratings, [rateKey]: v });
  };

  return (
    <Page>
      <TopBar title="Öneri" />
      <Hero
        value={r.diff}
        sign={r.diff > 0 ? 'income' : r.diff < 0 ? 'expense' : 'none'}
        label={`${prevM} → ${curM}`}
        strong={name}
        sub={`${name} harcaman %${Math.abs(Math.round(r.pct))} ${r.diff >= 0 ? 'arttı' : 'azaldı'}`}
      />
      {r.diff > 0 ? (
        <View style={{ gap: 12, padding: 16, borderRadius: 12, backgroundColor: colors.surface, boxShadow: '0px 1px 2px rgba(0,0,0,0.05)' }}>
          <Text style={[type.meta, { color: colors.textSecondary }]}>Artışın kaynağı</Text>
          <View style={{ flexDirection: 'row', gap: 2, height: 10, borderRadius: 4, overflow: 'hidden' }}>
            <View style={{ flex: r.priceEffect / effects || 0.0001, backgroundColor: colors.warning }} />
            <View style={{ flex: r.qtyEffect / effects || 0.0001, backgroundColor: colors.textPrimary }} />
          </View>
          {[
            { c: colors.warning, l: `Fiyat artışı (%${Math.round(r.pricePct)})`, v: r.priceEffect },
            { c: colors.textPrimary, l: `Daha fazla alışveriş (%${Math.max(0, Math.round(r.qtyPct))})`, v: r.qtyEffect },
          ].map((x) => (
            <View key={x.l} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: x.c }} />
                <Text style={[type.note, { color: colors.textPrimary }]}>{x.l}</Text>
              </View>
              <Text style={[type.note, { color: colors.textPrimary }]}>{lira(x.v)}</Text>
            </View>
          ))}
        </View>
      ) : null}
      <Text style={[type.rowTitle, { color: colors.textPrimary }]}>
        {Math.round(r.curBasket / 100) === Math.round(r.prevBasket / 100) ? `Ortalama sepetin aynı kaldı (${lira(r.curBasket)})` : `Ortalama sepetin ${ablative(lira(r.prevBasket))} ${dative(lira(r.curBasket))} ${r.curBasket > r.prevBasket ? 'çıktı' : 'indi'}`}; {r.visitsDiff === 0 ? 'alışveriş sayın aynı kaldı' : `alışveriş sayın ${Math.abs(r.visitsDiff)} ${r.visitsDiff > 0 ? 'arttı' : 'azaldı'}`}. {r.diff > 0 ? (mostlyPrice ? 'Yani artışın çoğu zam kaynaklı.' : 'Yani artışın çoğu daha sık alışverişten.') : ''}
      </Text>
      {r.merchants.length ? (
        <Group title="Mağazalar" count={`${prevM} → ${curM}`}>
          {r.merchants.slice(0, 4).map((m) => {
            const pp = m.prevBasket ? Math.round(((m.curBasket - m.prevBasket) / m.prevBasket) * 100) : 0;
            return (
              <ListRow
                key={m.name}
                icon="kategori"
                title={m.name}
                meta={`Sepet ${lira(m.prevBasket)} → ${lira(m.curBasket)}`}
                value={`${m.visits} ziyaret`}
                subValue={pp > 0 ? `+%${pp} fiyat` : m.visitsDiff ? `${m.visitsDiff > 0 ? '+' : ''}${m.visitsDiff} ziyaret` : undefined}
                subValueColor={pp > 0 ? colors.warning : undefined}
              />
            );
          })}
        </Group>
      ) : null}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={[type.note, { color: colors.textSecondary }]}>{voted || ratings[rateKey] !== undefined ? 'Teşekkürler!' : 'Bu öneri faydalı mıydı?'}</Text>
        {!voted && ratings[rateKey] === undefined ? (
          <View style={{ flexDirection: 'row', gap: 16 }}>
            {(['Evet', 'Hayır', 'Bildir'] as const).map((l, k) => (
              <Pressable
                key={l}
                hitSlop={8}
                onPress={() => (l === 'Bildir' ? router.push({ pathname: '/settings/feedback', params: { kind: 'bug', text: `Öneri hatalı: ${name} (${prevM} → ${curM})` } }) : vote(l === 'Evet' ? 1 : -1))}>
                <Text style={{ fontFamily: fonts.semibold, fontSize: 13, color: k === 0 ? colors.textPrimary : colors.textSecondary }}>{l}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>
      <PrimaryButton label={`${dative(name)} limit koy`} onPress={() => router.push({ pathname: '/limits/new', params: { category } })} />
    </Page>
  );
}

/** Premium report (docs/11 §3). */
export default function LensScreen() {
  return (
    <PremiumGate title="Enflasyon lensini aç" body="Harcamandaki artışın zamdan mı yoksa daha çok almaktan mı geldiğini gör. Premium ile açılır.">
      <Lens />
    </PremiumGate>
  );
}
