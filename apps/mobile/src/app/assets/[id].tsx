import { eq } from 'drizzle-orm';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Text, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Card, Group } from '@/components/group';
import { Divider } from '@/components/divider';
import { Hero } from '@/components/hero';
import { ListRow } from '@/components/list-row';
import { MenuRow } from '@/components/menu-row';
import { Page } from '@/components/page';
import { PrimaryButton } from '@/components/primary-button';
import { SecondaryButton } from '@/components/secondary-button';
import { TextAction } from '@/components/text-action';
import { TopBar } from '@/components/top-bar';
import { useDb } from '@/db/provider';
import { assets } from '@/db/schema';
import { TYPE_ICON, formatQty, pct } from '@/domain/assets';
import { formatMoney } from '@/domain/money';
import { MONTHS_SHORT, fromLocalDate } from '@/domain/period';
import { useAssets, useAssetTrades, usePriceHistory } from '@/features/assets/queries';
import { type, useTheme } from '@/theme';

const lira = (k: number) => formatMoney(k, { cents: false });
const longDate = (s: string) => {
  const d = fromLocalDate(s);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
};

function LineChart({ points }: { points: number[] }) {
  const { colors } = useTheme();
  const [w, setW] = useState(0);
  const h = 120;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const path = points
    .map((p, i) => `${i ? 'L' : 'M'}${((i / (points.length - 1)) * w).toFixed(1)} ${(h - 6 - ((p - min) / (max - min || 1)) * (h - 12)).toFixed(1)}`)
    .join(' ');
  return (
    <View style={{ height: h }} onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}>
      {w ? (
        <Svg width={w} height={h}>
          <Path d={path} stroke={colors.textPrimary} strokeWidth={2} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        </Svg>
      ) : null}
    </View>
  );
}

/** AST-05 — Varlık detayı. */
export default function AssetDetail() {
  const { colors } = useTheme();
  const d = useDb();
  const { id } = useLocalSearchParams<{ id: string }>();
  const a = useAssets().find((x) => x.id === id);
  const trades = useAssetTrades(id);
  const history = usePriceHistory(a?.code ?? '');
  if (!a) return <View style={{ flex: 1, backgroundColor: colors.canvas }} />;

  const unitShort = a.unitLabel === 'gr' ? 'gr' : a.unitLabel;
  const months = history.length > 1 ? [0, 0.25, 0.5, 0.75, 1].map((f) => MONTHS_SHORT[new Date(history[Math.round(f * (history.length - 1))].asOf).getMonth()]) : [];
  const spanDays = history.length > 1 ? (new Date(history[history.length - 1].asOf).getTime() - new Date(history[0].asOf).getTime()) / 86400000 : 0;
  const spanLabel = spanDays >= 330 ? `${Math.round(spanDays / 30.4)} ay`.replace(/^1[0-3] ay$/, '12 ay') : spanDays >= 45 ? `${Math.round(spanDays / 30.4)} ay` : `${Math.round(spanDays)} gün`;
  const trade = (side: 'buy' | 'sell') => router.push({ pathname: '/assets/trade', params: { code: a.code, name: a.name, side } });
  const remove = async () => {
    await d.update(assets).set({ deletedAt: new Date().toISOString() }).where(eq(assets.id, a.id));
    router.back();
  };

  return (
    <Page>
      <TopBar title={a.name} right={<TextAction label="Düzenle" onPress={() => Alert.alert(a.name, undefined, [{ text: 'Varlığı sil', style: 'destructive', onPress: remove }, { text: 'Vazgeç', style: 'cancel' }])} />} />
      <Hero
        value={a.value}
        label={`${formatQty(a.qty)} ${unitShort} · ${pct(a.pnlPct)}`}
        sub={`${a.pnl >= 0 ? '+' : '−'}${lira(Math.abs(a.pnl))} ${a.pnl >= 0 ? 'kâr' : 'zarar'}`}
        subColor={a.pnl >= 0 ? colors.income : colors.brandStrong}
      />
      {history.length > 1 ? (
        <View style={{ gap: 10, padding: 16, borderRadius: 12, backgroundColor: colors.surface, boxShadow: '0px 1px 2px rgba(0,0,0,0.05)' }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={[type.meta, { color: colors.textSecondary }]}>{a.unitLabel === 'gr' ? 'Gram fiyatı' : 'Fiyat'} · {spanLabel}</Text>
            <Text style={[type.meta, { color: colors.textPrimary }]}>{lira(a.price)}</Text>
          </View>
          <LineChart points={history.map((h) => h.priceMinor)} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {months.map((m, i) => (
              <Text key={i} style={[type.meta, { color: colors.textSecondary }]}>{m}</Text>
            ))}
          </View>
        </View>
      ) : null}
      <Card>
        <MenuRow icon={TYPE_ICON[a.type]} title="Ortalama maliyet" value={`${lira(a.avgUnitCost)}/${unitShort}`} chevron={false} />
        <Divider />
        <MenuRow icon="fon" title="Güncel fiyat" value={`${lira(a.price)}/${unitShort}`} chevron={false} />
        <Divider />
        <MenuRow
          icon="takvim"
          title="Son güncelleme"
          value={a.priceAsOf ? `${new Date(a.priceAsOf).getDate()} ${MONTHS_SHORT[new Date(a.priceAsOf).getMonth()]} ${new Date(a.priceAsOf).toTimeString().slice(0, 5)}` : 'Elle girilen fiyat'}
          chevron={false}
        />
      </Card>
      <Group title="İşlemler" count={String(trades.length)}>
        {trades.map((t) => (
          <ListRow
            key={t.id}
            icon={TYPE_ICON[a.type]}
            title={`${t.side === 'buy' ? 'Alım' : 'Satım'} · ${formatQty(t.qty)} ${unitShort}`}
            meta={longDate(t.localDate)}
            value={lira(Math.round((t.qty / 1e8) * t.unitPriceMinor))}
          />
        ))}
      </Group>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <SecondaryButton label="Sat" onPress={() => trade('sell')} />
        <View style={{ flex: 1 }}>
          <PrimaryButton label="Al" onPress={() => trade('buy')} />
        </View>
      </View>
    </Page>
  );
}
