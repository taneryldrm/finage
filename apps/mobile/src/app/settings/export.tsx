import { and, asc, count, eq, gte, isNull } from 'drizzle-orm';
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
import { assets, assetTrades, categories, debts, goals, limits, recurringRules, subscriptions, transactions, wallets } from '@/db/schema';
import { toLocalDate } from '@/domain/period';
import { type, useTheme } from '@/theme';

const csv = (v: unknown) => {
  const s = v === null || v === undefined ? '' : String(v);
  return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const money = (k: number) => (k / 100).toFixed(2).replace('.', ',');
const TYPE_TR: Record<string, string> = { expense: 'gider', income: 'gelir', transfer: 'transfer', adjustment: 'düzeltme' };
const RANGES = [
  { key: 'all', label: 'Tümü' },
  { key: 'year', label: 'Bu yıl' },
  { key: '12m', label: 'Son 12 ay' },
  { key: 'month', label: 'Bu ay' },
] as const;
type RangeKey = (typeof RANGES)[number]['key'];
const rangeFrom = (k: RangeKey) => {
  const n = new Date();
  if (k === 'year') return `${n.getFullYear()}-01-01`;
  if (k === '12m') return toLocalDate(new Date(n.getFullYear() - 1, n.getMonth(), n.getDate() + 1));
  if (k === 'month') return toLocalDate(new Date(n.getFullYear(), n.getMonth(), 1));
  return null;
};

/** SET-08 — Dışa aktar (CSV, docs/07 §6 column order). */
export default function Export() {
  const { colors } = useTheme();
  const d = useDb();
  const [inc, setInc] = useState({ tx: true, assets: true, debts: true, plans: true });
  const [range, setRange] = useState<RangeKey>('all');
  const { data: nTx } = useLiveQuery(d.select({ n: count() }).from(transactions).where(isNull(transactions.deletedAt)));
  const { data: nA } = useLiveQuery(d.select({ n: count() }).from(assets).where(isNull(assets.deletedAt)));
  const { data: nT } = useLiveQuery(d.select({ n: count() }).from(assetTrades).where(isNull(assetTrades.deletedAt)));
  const { data: nD } = useLiveQuery(d.select({ n: count() }).from(debts).where(isNull(debts.deletedAt)));

  const run = async () => {
    const parts: string[] = [];
    const from = rangeFrom(range);
    if (inc.tx) {
      const rows = await d
        .select({ t: transactions, w: wallets.name, c: categories.name })
        .from(transactions)
        .leftJoin(wallets, eq(wallets.id, transactions.walletId))
        .leftJoin(categories, eq(categories.id, transactions.categoryId))
        .where(and(isNull(transactions.deletedAt), from ? gte(transactions.localDate, from) : undefined))
        .orderBy(asc(transactions.localDate));
      const names = new Map((await d.select({ id: wallets.id, name: wallets.name }).from(wallets)).map((x) => [x.id, x.name]));
      parts.push('tarih;tur;tutar;para_birimi;tl_karsiligi;cuzdan;hedef_cuzdan;kategori;alt_kategori;magaza;not;etiketler;taksit;kaynak');
      for (const { t, w, c } of rows)
        parts.push([t.localDate, TYPE_TR[t.type] ?? t.type, money(t.amountMinor), t.currency, money(t.amountBaseMinor), w, t.toWalletId ? names.get(t.toWalletId) : '', c, '', t.merchantNormalized, t.note, '', t.installmentNo ?? '', t.source].map(csv).join(';'));
    }
    if (inc.assets) {
      const rows = await d.select({ a: assets, tr: assetTrades }).from(assetTrades).innerJoin(assets, eq(assets.id, assetTrades.assetId)).where(isNull(assetTrades.deletedAt));
      parts.push('', 'varlik;kod;islem;miktar;birim_fiyat;tarih');
      for (const { a, tr } of rows.filter((x) => !from || x.tr.localDate >= from)) parts.push([a.name, a.code, tr.side === 'buy' ? 'alış' : 'satış', String(tr.qty / 1e8).replace('.', ','), money(tr.unitPriceMinor), tr.localDate].map(csv).join(';'));
    }
    if (inc.debts) {
      const rows = await d.select().from(debts).where(isNull(debts.deletedAt));
      parts.push('', 'kisi;yon;tutar;tarih;vade;durum');
      for (const x of rows) parts.push([x.counterpartyName, x.direction === 'lent' ? 'alacak' : 'borç', String(x.amountQty / 1e8).replace('.', ','), x.localDate, x.dueDate, x.status].map(csv).join(';'));
    }
    if (inc.plans) {
      const gs = await d.select().from(goals).where(isNull(goals.deletedAt));
      parts.push('', 'hedef;hedef_tutar;hedef_tarih;durum');
      for (const g of gs) parts.push([g.name, money(g.targetMinor), g.targetDate, g.status === 'completed' ? 'tamamlandı' : 'aktif'].map(csv).join(';'));
      const ss = await d.select().from(subscriptions).where(isNull(subscriptions.deletedAt));
      parts.push('', 'abonelik;tutar;dongu;sonraki_odeme;durum');
      for (const x of ss) parts.push([x.name, money(x.amountMinor), { weekly: 'haftalık', monthly: 'aylık', yearly: 'yıllık' }[x.cycle] ?? x.cycle, x.nextRenewalDate, x.status === 'active' ? 'aktif' : 'iptal'].map(csv).join(';'));
      const ls = await d.select({ l: limits, c: categories.name }).from(limits).leftJoin(categories, eq(categories.id, limits.categoryId)).where(isNull(limits.deletedAt));
      parts.push('', 'limit_kategori;aylik_limit');
      for (const { l, c } of ls) parts.push([c ?? 'Toplam', money(l.amountMinor)].map(csv).join(';'));
      const rs = await d.select().from(recurringRules).where(isNull(recurringRules.deletedAt));
      parts.push('', 'tekrarlayan;tur;tutar;siklik;sonraki');
      for (const r of rs) {
        const t = r.template as { type: string; amount: number; merchant?: string | null };
        parts.push([t.merchant ?? '', TYPE_TR[t.type] ?? t.type, money(t.amount), { weekly: 'haftalık', monthly: 'aylık', yearly: 'yıllık' }[r.frequency] ?? r.frequency, r.nextRunDate].map(csv).join(';'));
      }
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
          <SwitchRow key="p" title="Planlar" subtitle="Hedefler, abonelikler, limitler, tekrarlayanlar" value={inc.plans} onChange={(v) => setInc({ ...inc, plans: v })} />,
          <SwitchRow key="d" title="Borç / alacak" subtitle={`${nD[0]?.n ?? 0} kişi`} value={inc.debts} onChange={(v) => setInc({ ...inc, debts: v })} />,
        ]}
      </Group>
      <Card>
        <MenuRow
          icon="takvim"
          title="Tarih aralığı"
          value={RANGES.find((r) => r.key === range)!.label}
          onPress={() => setRange(RANGES[(RANGES.findIndex((r) => r.key === range) + 1) % RANGES.length].key)}
        />
        <Divider />
        <MenuRow icon="belge" title="Biçim" value="CSV (Excel uyumlu)" chevron={false} />
      </Card>
      <View style={{ height: 120 }} />
      <PrimaryButton label="Dışa aktar" onPress={run} disabled={!inc.tx && !inc.assets && !inc.debts && !inc.plans} />
      <Text style={[type.meta, { color: colors.textSecondary }]}>Dosya bu telefonda oluşturulur ve paylaşım menüsüyle istediğin yere gönderilir.</Text>
    </Page>
  );
}
