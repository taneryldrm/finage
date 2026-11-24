import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Group } from '@/components/group';
import { Hero } from '@/components/hero';
import { ListRow } from '@/components/list-row';
import { Page } from '@/components/page';
import { TextAction } from '@/components/text-action';
import { TopBar } from '@/components/top-bar';
import { ASSET_GROUPS, STOCK_COLOR, TYPE_ICON, formatQty, pct } from '@/domain/assets';
import { formatMoney } from '@/domain/money';
import { MONTHS_SHORT } from '@/domain/period';
import { syncPrices } from '@/features/assets/price-sync';
import { useAssets } from '@/features/assets/queries';
import { useDb } from '@/db/provider';
import { type, useTheme } from '@/theme';

const lira = (k: number) => formatMoney(k, { cents: false });

/** AST-01 — Varlıklar. */
export default function Assets() {
  const { colors } = useTheme();
  const d = useDb();
  const list = useAssets();
  const [syncing, setSyncing] = useState(false);
  const refresh = () => {
    setSyncing(true);
    syncPrices(d, { force: true }).finally(() => setSyncing(false));
  };
  // Opening the screen fetches current prices, so profit/loss reflects today's rates.
  useEffect(refresh, [d]); // eslint-disable-line react-hooks/exhaustive-deps
  const total = list.reduce((s, a) => s + a.value, 0);
  const pnl = list.reduce((s, a) => s + a.pnl, 0);
  const cost = list.reduce((s, a) => s + a.cost, 0);

  // Allocation: stocks get their own color inside "Fon ve hisse" (Figma legend: Altın, Fon, Döviz, Kripto, Hisse).
  const slices = [
    ...ASSET_GROUPS.map((g) => ({
      label: g.legend,
      color: g.color,
      share: list.filter((a) => g.types.includes(a.type) && a.type !== 'stock').reduce((s, a) => s + a.value, 0),
    })),
    { label: 'Hisse', color: STOCK_COLOR, share: list.filter((a) => a.type === 'stock').reduce((s, a) => s + a.value, 0) },
  ]
    // `share`, not `value`: Reanimated's babel plugin flags `.value` in inline styles as a shared value.
    .filter((s) => s.share > 0)
    .sort((a, b) => b.share - a.share);
  const asOf = list.map((a) => a.priceAsOf).filter(Boolean).sort().pop();

  return (
    <Page>
      <TopBar title="Varlıklar" right={<TextAction label="Ekle" onPress={() => router.push('/assets/new')} />} />
      <Hero
        value={total}
        label="Bugün"
        strong="Toplam varlık"
        sub={list.length ? `${pnl >= 0 ? '+' : '−'}${lira(Math.abs(pnl))} ${pnl >= 0 ? 'kâr' : 'zarar'} · ${pct(cost ? (pnl / cost) * 100 : 0)}` : 'Altın, döviz, fon, hisse ve kripto'}
        subColor={list.length ? (pnl >= 0 ? colors.income : colors.brandStrong) : undefined}
      />
      {slices.length ? (
        <View style={{ gap: 14, padding: 16, borderRadius: 12, backgroundColor: colors.surface, boxShadow: '0px 1px 2px rgba(0,0,0,0.05)' }}>
          <View style={{ flexDirection: 'row', gap: 2, height: 10, borderRadius: 6, overflow: 'hidden' }}>
            {slices.map((s) => (
              <View key={s.label} style={{ flex: s.share, backgroundColor: s.color }} />
            ))}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 8 }}>
            {slices.map((s) => (
              <View key={s.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: s.color }} />
                <Text style={[type.note, { color: colors.textSecondary }]}>
                  {s.label} %{Math.round((s.share / total) * 100)}
                </Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}
      {ASSET_GROUPS.map((g) => {
        const items = list.filter((a) => g.types.includes(a.type));
        if (!items.length) return null;
        return (
          <Group key={g.key} title={g.label} count={lira(items.reduce((s, a) => s + a.value, 0))}>
            {items.map((a) => (
              <ListRow
                key={a.id}
                icon={TYPE_ICON[a.type]}
                title={a.name}
                meta={`${formatQty(a.qty)} ${a.unitLabel}`}
                value={lira(a.value)}
                subValue={`${a.pnl >= 0 ? '+' : '−'}${lira(Math.abs(a.pnl))} · ${pct(a.pnlPct)}`}
                subValueColor={a.pnl > 0 ? colors.income : a.pnl < 0 ? colors.brandStrong : undefined}
                onPress={() => router.push({ pathname: '/assets/[id]', params: { id: a.id } })}
              />
            ))}
          </Group>
        );
      })}
      {list.length ? (
        <Pressable accessibilityRole="button" onPress={refresh} disabled={syncing} hitSlop={8} style={{ alignSelf: 'center' }}>
          <Text style={[type.meta, { color: colors.textSecondary, textAlign: 'center' }]}>
            {syncing
              ? 'Fiyatlar güncelleniyor…'
              : `${asOf ? `Son güncelleme: ${new Date(asOf).getDate()} ${MONTHS_SHORT[new Date(asOf).getMonth()]} ${new Date(asOf).toTimeString().slice(0, 5)} · ` : ''}Yenile`}
          </Text>
        </Pressable>
      ) : null}
    </Page>
  );
}
