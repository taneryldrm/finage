import { and, asc, count, eq, isNull } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { File, Paths } from 'expo-file-system';
import { useState } from 'react';
import { Share, Text, View } from 'react-native';

import { Card, Group } from '@/components/group';
import { Divider } from '@/components/divider';
import { MenuRow } from '@/components/menu-row';
import { Page } from '@/components/page';
import { PrimaryButton } from '@/components/primary-button';
import { SwitchRow } from '@/components/switch';
import { TopBar } from '@/components/top-bar';
import { useDb } from '@/db/provider';
import { assets, assetTrades, categories, debts, transactions, wallets } from '@/db/schema';
import { type, useTheme } from '@/theme';

const csv = (v: unknown) => {
  const s = v === null || v === undefined ? '' : String(v);
  return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const money = (k: number) => (k / 100).toFixed(2).replace('.', ',');

/** SET-08 — Dışa aktar (CSV, docs/07 §6 column order). */
export default function Export() {
  const { colors } = useTheme();
  const d = useDb();
  const [inc, setInc] = useState({ tx: true, assets: true, debts: false });
  const { data: nTx } = useLiveQuery(d.select({ n: count() }).from(transactions).where(isNull(transactions.deletedAt)));
  const { data: nA } = useLiveQuery(d.select({ n: count() }).from(assets).where(isNull(assets.deletedAt)));
  const { data: nT } = useLiveQuery(d.select({ n: count() }).from(assetTrades).where(isNull(assetTrades.deletedAt)));
  const { data: nD } = useLiveQuery(d.select({ n: count() }).from(debts).where(isNull(debts.deletedAt)));

  const run = async () => {
    const parts: string[] = [];
    if (inc.tx) {
      const rows = await d
        .select({ t: transactions, w: wallets.name, c: categories.name })
        .from(transactions)
        .leftJoin(wallets, eq(wallets.id, transactions.walletId))
        .leftJoin(categories, eq(categories.id, transactions.categoryId))
        .where(and(isNull(transactions.deletedAt)))
        .orderBy(asc(transactions.localDate));
      parts.push('tarih;tur;tutar;para_birimi;tl_karsiligi;cuzdan;kategori;alt_kategori;magaza;not;etiketler;taksit;kaynak');
      for (const { t, w, c } of rows)
        parts.push([t.localDate, t.type, money(t.amountMinor), t.currency, money(t.amountBaseMinor), w, c, '', t.merchantNormalized, t.note, '', t.installmentNo ?? '', t.source].map(csv).join(';'));
    }
    if (inc.assets) {
      const rows = await d.select({ a: assets, tr: assetTrades }).from(assetTrades).innerJoin(assets, eq(assets.id, assetTrades.assetId)).where(isNull(assetTrades.deletedAt));
      parts.push('', 'varlik;kod;islem;miktar;birim_fiyat;tarih');
      for (const { a, tr } of rows) parts.push([a.name, a.code, tr.side, String(tr.qty / 1e8).replace('.', ','), money(tr.unitPriceMinor), tr.localDate].map(csv).join(';'));
    }
    if (inc.debts) {
      const rows = await d.select().from(debts).where(isNull(debts.deletedAt));
      parts.push('', 'kisi;yon;tutar;tarih;vade;durum');
      for (const x of rows) parts.push([x.counterpartyName, x.direction === 'lent' ? 'alacak' : 'borç', String(x.amountQty / 1e8).replace('.', ','), x.localDate, x.dueDate, x.status].map(csv).join(';'));
    }
    const f = new File(Paths.cache, `finage-${new Date().toISOString().slice(0, 10)}.csv`);
    if (f.exists) f.delete();
    f.write('﻿' + parts.join('\n'));
    await Share.share({ url: f.uri });
  };

  return (
    <Page>
      <TopBar title="Dışa aktar" />
      <Group title="Neler aktarılsın?">
        {[
          <SwitchRow key="t" title="İşlemler" subtitle={`${(nTx[0]?.n ?? 0).toLocaleString('tr-TR')} kayıt`} value={inc.tx} onChange={(v) => setInc({ ...inc, tx: v })} />,
          <SwitchRow key="a" title="Varlıklar" subtitle={`${nA[0]?.n ?? 0} varlık, ${nT[0]?.n ?? 0} işlem`} value={inc.assets} onChange={(v) => setInc({ ...inc, assets: v })} />,
          <SwitchRow key="d" title="Borç / alacak" subtitle={`${nD[0]?.n ?? 0} kişi`} value={inc.debts} onChange={(v) => setInc({ ...inc, debts: v })} />,
        ]}
      </Group>
      <Card>
        <MenuRow icon="takvim" title="Tarih aralığı" value="Tümü" chevron={false} />
        <Divider />
        <MenuRow icon="belge" title="Biçim" value="CSV (Excel uyumlu)" chevron={false} />
      </Card>
      <View style={{ height: 120 }} />
      <PrimaryButton label="Dışa aktar" onPress={run} disabled={!inc.tx && !inc.assets && !inc.debts} />
      <Text style={[type.meta, { color: colors.textSecondary }]}>Dosya bu telefonda oluşturulur ve paylaşım menüsüyle istediğin yere gönderilir.</Text>
    </Page>
  );
}
