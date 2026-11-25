import { router } from 'expo-router';
import { useState } from 'react';

import { Card, Group } from '@/components/group';
import { Divider } from '@/components/divider';
import { DualBars } from '@/components/dual-bars';
import { Hero } from '@/components/hero';
import { ListRow } from '@/components/list-row';
import { MenuRow } from '@/components/menu-row';
import { Page } from '@/components/page';
import { Segmented } from '@/components/segmented';
import { TopBar } from '@/components/top-bar';
import { formatMoney } from '@/domain/money';
import { MONTHS, MONTHS_SHORT, toLocalDate } from '@/domain/period';
import { useRangeTx } from '@/features/reports/queries';
import { useTheme } from '@/theme';
import { useIsPremium } from '@/features/premium/store';
import { categoryIcon } from '@/domain/categories';

type Range = 'month' | '6m' | 'year';
const lira = (k: number) => formatMoney(k, { cents: false });

/** REP-01 — Raporlar. */
export default function Reports() {
  const premium = useIsPremium();
  const { colors } = useTheme();
  const [range, setRange] = useState<Range>('month');
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const from = range === 'month' ? new Date(y, m, 1) : range === '6m' ? new Date(y, m - 5, 1) : new Date(y, 0, 1);
  const to = new Date(y, m + 1, 1);
  // Yıl charts January to this month; the other ranges show the last 6 months.
  const chartMonths = range === 'year' ? m + 1 : 6;
  const chartFrom = new Date(y, m - chartMonths + 1, 1);
  const all = useRangeTx(chartFrom < from ? chartFrom : from, to);
  const inRange = all.filter((t) => t.localDate >= toLocalDate(from));
  const expense = inRange.filter((t) => t.type === 'expense');
  const income = inRange.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const total = expense.reduce((s, t) => s + t.amount, 0);

  const months = Array.from({ length: chartMonths }, (_, i) => new Date(y, m - chartMonths + 1 + i, 1));
  const bars = months.map((d) => {
    const key = toLocalDate(d).slice(0, 7);
    const rows = all.filter((t) => t.localDate.startsWith(key));
    return { label: MONTHS_SHORT[d.getMonth()], income: rows.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0), expense: rows.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0) };
  });

  const byCat = new Map<string, { id: string | null; key: string | null; name: string; n: number; s: number }>();
  for (const t of expense) {
    const k = t.categoryId ?? 'none';
    const e = byCat.get(k) ?? { id: t.categoryId, key: t.categoryKey, name: t.categoryName ?? 'Diğer', n: 0, s: 0 };
    byCat.set(k, { ...e, n: e.n + 1, s: e.s + t.amount });
  }
  const cats = [...byCat.values()].sort((a, b) => b.s - a.s);
  const top = cats.slice(0, 4);
  const rest = cats.slice(4);
  const label = range === 'month' ? `${MONTHS[m]} ${y}` : range === '6m' ? 'Son 6 ay' : `${y}`;

  return (
    <Page>
      <TopBar title="Raporlar" />
      <Segmented<Range>
        options={[
          { value: 'month', label: 'Bu ay' },
          { value: '6m', label: '6 ay' },
          { value: 'year', label: 'Yıl' },
        ]}
        value={range}
        onChange={setRange}
      />
      <Hero
        value={total}
        sign="none"
        label={label}
        strong="Toplam gider"
        sub={`Gelir ${lira(income)} · Net ${income - total >= 0 ? '+' : '−'}${lira(Math.abs(income - total))}`}
        subColor={income - total >= 0 ? colors.income : colors.brandStrong}
      />
      <DualBars data={bars} />
      {cats.length ? (
        <Group title="Kategoriler" count={lira(total)}>
          {[
            ...top.map((c) => (
              <ListRow
                key={c.name}
                icon={categoryIcon(c.key)}
                title={c.name}
                meta={`${c.n} işlem`}
                value={lira(c.s)}
                subValue={`%${Math.round((c.s / total) * 100)}`}
                onPress={c.key ? () => router.push({ pathname: '/reports/category', params: { key: c.key! } }) : undefined}
              />
            )),
            ...(rest.length
              ? [
                  <ListRow
                    key="rest"
                    icon="kategori"
                    title="Diğer"
                    meta={`${rest.reduce((s, c) => s + c.n, 0)} işlem`}
                    value={lira(rest.reduce((s, c) => s + c.s, 0))}
                    subValue={`%${Math.round((rest.reduce((s, c) => s + c.s, 0) / total) * 100)}`}
                  />,
                ]
              : []),
          ]}
        </Group>
      ) : null}
      <Card>
        <MenuRow icon="rapor" title="Dönem karşılaştırma" value={premium ? undefined : 'Premium'} onPress={() => router.push('/reports/compare')} />
        <Divider />
        <MenuRow icon="kart" title="Taksit takvimi" value={premium ? undefined : 'Premium'} onPress={() => router.push('/reports/installments')} />
      </Card>
    </Page>
  );
}
