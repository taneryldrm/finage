import { and, eq, isNull } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { Divider } from '@/components/divider';
import { MenuRow } from '@/components/menu-row';
import { PrimaryButton } from '@/components/primary-button';
import { Segmented } from '@/components/segmented';
import { Sheet } from '@/components/sheet';
import { TextField } from '@/components/text-field';
import { useDb } from '@/db/provider';
import { assets, assetTrades, prices, wallets } from '@/db/schema';
import { catalogByCode, parseQty, QTY, type AssetType } from '@/domain/assets';
import { parseAmount, splitMoney } from '@/domain/money';
import { MONTHS_SHORT, toLocalDate } from '@/domain/period';
import { useDraft } from '@/features/transactions/draft';
import { dateTimeLabel } from '@/features/transactions/labels';
import { uuidv7 } from '@/lib/id';
import { type, useTheme } from '@/theme';

const priceInput = (minor: number) => (minor / 100).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/\./g, '');

/** AST-04 — Alım / satım formu. */
export default function Trade() {
  const { colors } = useTheme();
  const d = useDb();
  const params = useLocalSearchParams<{ code: string; name: string; type?: string; side?: 'buy' | 'sell' }>();
  const item = catalogByCode(params.code);
  const unitLabel = item?.unitLabel ?? 'adet';
  const [side, setSide] = useState<'buy' | 'sell'>(params.side ?? 'buy');
  const [qty, setQty] = useState('');
  const [price, setPrice] = useState('');
  const { data: lastPrice } = useLiveQuery(d.select().from(prices).where(eq(prices.code, params.code)).orderBy(prices.asOf), [params.code]);
  const latest = lastPrice[lastPrice.length - 1];
  const walletId = useDraft((s) => s.walletId);
  const date = useDraft((s) => s.date);
  const { data: wal } = useLiveQuery(d.select().from(wallets).where(eq(wallets.id, walletId ?? '')), [walletId]);

  useEffect(() => {
    useDraft.getState().reset({ walletId: null, date: new Date() });
  }, []);
  useEffect(() => {
    if (latest && !price) setPrice(priceInput(latest.priceMinor));
  }, [latest]); // eslint-disable-line react-hooks/exhaustive-deps

  const q = parseQty(qty);
  const p = parseAmount(price);
  const total = q && p ? Math.round((q / QTY) * p) : 0;
  const { whole, fraction } = splitMoney(total);

  const save = async () => {
    if (!q || !p) return;
    let [asset] = await d.select().from(assets).where(and(eq(assets.code, params.code), isNull(assets.deletedAt)));
    if (!asset) {
      const type: AssetType = item?.type ?? (params.type as AssetType) ?? 'other';
      const id = uuidv7();
      await d.insert(assets).values({ id, type, code: params.code, name: item?.name ?? params.name, unit: item?.unit ?? 'piece', manualPriceMinor: type === 'other' ? p : null });
      [asset] = await d.select().from(assets).where(eq(assets.id, id));
    } else if (asset.type === 'other') {
      await d.update(assets).set({ manualPriceMinor: p }).where(eq(assets.id, asset.id));
    }
    await d.insert(assetTrades).values({ id: uuidv7(), assetId: asset.id, side, qty: q, unitPriceMinor: p, walletId, localDate: toLocalDate(date) });
    router.dismissTo({ pathname: '/assets/[id]', params: { id: asset.id } });
  };

  return (
    <Sheet title={item?.name ?? params.name} top={150}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 14 }} keyboardShouldPersistTaps="handled">
        <Segmented<'buy' | 'sell'> options={[{ value: 'buy', label: 'Al' }, { value: 'sell', label: 'Sat' }]} value={side} onChange={setSide} />
        <TextField label={unitLabel === 'gr' ? 'Miktar' : 'Adet'} value={qty} onChangeText={setQty} keyboardType="decimal-pad" suffix={unitLabel} placeholder="0" autoFocus />
        <TextField label="Birim fiyat" value={price} onChangeText={setPrice} keyboardType="decimal-pad" suffix="₺" placeholder="0,00" />
        {latest ? (
          <Text style={[type.meta, { color: colors.textSecondary }]}>
            Son fiyat · {new Date(latest.asOf).getDate()} {MONTHS_SHORT[new Date(latest.asOf).getMonth()]} {new Date(latest.asOf).toTimeString().slice(0, 5)}
          </Text>
        ) : null}
        <View style={{ borderRadius: 12, borderWidth: 1, borderColor: colors.borderSubtle, backgroundColor: colors.surface, overflow: 'hidden' }}>
          <MenuRow icon="takvim" title="Tarih" value={dateTimeLabel(date).replace(/ \d\d:\d\d$/, '')} onPress={() => router.push('/add/pick-date')} />
          <Divider />
          <MenuRow icon="cuzdan" title={side === 'buy' ? 'Kaynak cüzdan' : 'Hedef cüzdan'} value={wal[0]?.name ?? 'Seçilmedi'} onPress={() => router.push('/add/pick-wallet')} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, borderRadius: 12, backgroundColor: colors.canvas }}>
          <Text style={[type.rowTitle, { color: colors.textSecondary }]}>Toplam</Text>
          <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
            <Text style={[type.rowAmount, { color: colors.textPrimary }]}>{whole}</Text>
            <Text style={[type.rowCents, { color: colors.textSecondary }]}>{fraction}</Text>
          </View>
        </View>
      </ScrollView>
      <PrimaryButton label="Kaydet" onPress={save} disabled={!q || !p} />
    </Sheet>
  );
}

