import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';

import { Hero } from '@/components/hero';
import { Chip } from '@/components/chip';
import { Divider } from '@/components/divider';
import { Page } from '@/components/page';
import { Segmented } from '@/components/segmented';
import { TopBar } from '@/components/top-bar';
import { inflationLens } from '@/domain/insights';
import { MONTHS, MONTHS_SHORT, toLocalDate } from '@/domain/period';
import { useRangeTx } from '@/features/reports/queries';
import { type, useTheme } from '@/theme';
import { PremiumGate } from '@/features/premium/premium-gate';

const lira = (k: number) => `${k < 0 ? '−' : ''}${Math.abs(Math.round(k / 100)).toLocaleString('tr-TR')} ₺`;

/** REP-03 — Karşılaştırma (last two full months, price vs. quantity effect). */
function Compare() {
  const { colors } = useTheme();
  const [tab, setTab] = useState<'a' | 'b' | 'diff'>('diff');
  const today = new Date();
  // Month pair: B = chosen month (default last full month), A = the month before it.
  const [back, setBack] = useState(1);
  const now = new Date(today.getFullYear(), today.getMonth() - back + 1, 1);
  const y = now.getFullYear();
  const m = now.getMonth();
  const aFrom = toLocalDate(new Date(y, m - 2, 1));
  const bFrom = toLocalDate(new Date(y, m - 1, 1));
  const bTo = toLocalDate(new Date(y, m, 1));
  const txs = useRangeTx(new Date(y, m - 2, 1), new Date(y, m, 1));
  const a = MONTHS[(m + 10) % 12];
  const b = MONTHS[(m + 11) % 12];
  const lite = txs.map((t) => ({ ...t }));
  const keys = [...new Set(lite.filter((t) => t.type === 'expense' && t.categoryKey).map((t) => t.categoryKey!))];
  const rows = useMemo(
    () =>
      keys
        .map((k) => ({ k, name: lite.find((t) => t.categoryKey === k)?.categoryName ?? k, r: inflationLens(lite, k, aFrom, bFrom, bTo) }))
        .filter((x) => x.r.prevTotal > 0 || x.r.curTotal > 0)
        .sort((x, z) => Math.abs(z.r.diff) - Math.abs(x.r.diff))
        .slice(0, 6),
    [txs.length, aFrom], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const totA = lite.filter((t) => t.type === 'expense' && t.localDate < bFrom).reduce((s, t) => s + t.amount, 0);
  const totB = lite.filter((t) => t.type === 'expense' && t.localDate >= bFrom).reduce((s, t) => s + t.amount, 0);
  const pct = totA ? Math.round(((totB - totA) / totA) * 100) : 0;
  const monthCats = (which: 'a' | 'b') => {
    const rowsM = lite.filter((t) => t.type === 'expense' && (which === 'a' ? t.localDate < bFrom : t.localDate >= bFrom));
    const map = new Map<string, number>();
    for (const t of rowsM) map.set(t.categoryName ?? 'Diğer', (map.get(t.categoryName ?? 'Diğer') ?? 0) + t.amount);
    return [...map.entries()].map(([name, s]) => ({ name, s })).sort((x, z) => z.s - x.s);
  };
  const priceShare = rows.reduce((s, x) => s + x.r.priceEffect, 0);

  return (
    <Page>
      <TopBar title="Karşılaştırma" />
      <Segmented
        options={[
          { value: 'a', label: a },
          { value: 'b', label: b },
          { value: 'diff', label: 'Fark' },
        ]}
        value={tab}
        onChange={setTab}
      />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {[1, 2, 3, 4, 5].map((k) => {
          const d = new Date(today.getFullYear(), today.getMonth() - k, 1);
          return <Chip key={k} label={`${MONTHS_SHORT[(d.getMonth() + 11) % 12]} → ${MONTHS_SHORT[d.getMonth()]}`} selected={back === k} onPress={() => setBack(k)} />;
        })}
      </View>
      {tab === 'diff' ? (
        <View style={{ alignItems: 'center', gap: 6, paddingBottom: 4 }}>
          <Text style={[type.heroAmount, { color: colors.textPrimary }]}>{`${pct >= 0 ? '+' : '−'}%${Math.abs(pct)}`}</Text>
          <Text style={[type.heroSub, { color: colors.textSecondary }]}>
            {a} → {b} · Toplam gider
          </Text>
          <Text style={[type.note, { color: colors.textSecondary }]}>
            {lira(totB - totA)}
            {totB !== totA ? ` · fiyat etkisi ${priceShare >= 0 ? '+' : ''}${lira(priceShare)}, miktar etkisi ${totB - totA - priceShare >= 0 ? '+' : ''}${lira(totB - totA - priceShare)}` : ''}
          </Text>
        </View>
      ) : (
        <Hero value={tab === 'a' ? totA : totB} label={tab === 'a' ? a : b} strong="Toplam gider" />
      )}
      {tab !== 'diff' ? (
        <View style={{ borderRadius: 12, backgroundColor: colors.surface, overflow: 'hidden' }}>
          {monthCats(tab).map((c, i) => (
            <View key={c.name}>
              {i > 0 && <Divider />}
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, paddingHorizontal: 16 }}>
                <Text style={[type.rowTitle, { color: colors.textPrimary }]}>{c.name}</Text>
                <Text style={[type.rowAmount, { color: colors.textPrimary }]}>{lira(c.s)}</Text>
              </View>
            </View>
          ))}
        </View>
      ) : null}
      {tab === 'diff' ? (
        <>
      <View style={{ flexDirection: 'row', gap: 16 }}>
        {[
          { c: colors.warning, l: 'Fiyat artışı' },
          { c: colors.textPrimary, l: 'Daha fazla harcama' },
        ].map((x) => (
          <View key={x.l} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: x.c }} />
            <Text style={[type.meta, { color: colors.textSecondary }]}>{x.l}</Text>
          </View>
        ))}
      </View>
      <View style={{ borderRadius: 12, backgroundColor: colors.surface, overflow: 'hidden', boxShadow: '0px 1px 2px rgba(0,0,0,0.05)' }}>
        {rows.map((x, i) => {
          const sum = Math.max(1, x.r.priceEffect + x.r.qtyEffect);
          const scale = Math.min(1, Math.abs(x.r.diff) / Math.max(1, Math.abs(rows[0].r.diff)));
          return (
            <View key={x.k}>
              {i > 0 && <Divider />}
              <View style={{ gap: 8, paddingVertical: 12, paddingHorizontal: 16 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={[type.rowTitle, { color: colors.textPrimary }]}>{x.name}</Text>
                  <Text style={[type.rowAmount, { color: x.r.diff < 0 ? colors.income : colors.textPrimary }]}>{`${x.r.pct >= 0 ? '+' : '−'}%${Math.abs(Math.round(x.r.pct))}`}</Text>
                </View>
                <View style={{ height: 6, borderRadius: 3, backgroundColor: colors.track, flexDirection: 'row', gap: 2, overflow: 'hidden' }}>
                  {x.r.diff > 0 ? (
                    <>
                      <View style={{ width: `${(x.r.priceEffect / sum) * scale * 100}%`, backgroundColor: colors.warning }} />
                      <View style={{ width: `${(x.r.qtyEffect / sum) * scale * 100}%`, backgroundColor: colors.textPrimary }} />
                    </>
                  ) : null}
                </View>
                <Text style={[type.meta, { color: colors.textSecondary }]}>
                  Fiyat {lira(x.r.priceEffect)} · Miktar {lira(x.r.diff > 0 ? x.r.qtyEffect : x.r.diff)}
                </Text>
              </View>
            </View>
          );
        })}
      </View>
      <Text style={[type.meta, { color: colors.textSecondary }]}>
        Fiyat etkisi: aynı mağaza ve kategorideki ortalama sepet değişimi. Miktar etkisi: ziyaret ve alışveriş sayısındaki değişim.
      </Text>
        </>
      ) : null}
    </Page>
  );
}

/** Premium report (docs/11 §3). */
export default function CompareScreen() {
  return (
    <PremiumGate title="Dönem karşılaştırmasını gör" body="Son iki ayını kategori kategori karşılaştır, farkın nereden geldiğini gör. Premium ile açılır.">
      <Compare />
    </PremiumGate>
  );
}
