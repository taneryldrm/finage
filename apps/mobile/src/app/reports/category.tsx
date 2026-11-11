import { router, useLocalSearchParams } from 'expo-router';

import { BarChart } from '@/components/bar-chart';
import { Group } from '@/components/group';
import { Hero } from '@/components/hero';
import { ListRow } from '@/components/list-row';
import { Page } from '@/components/page';
import { SuggestionCard } from '@/components/suggestion-card';
import { TopBar } from '@/components/top-bar';
import { categoryByKey } from '@/domain/categories';
import { formatMoney } from '@/domain/money';
import { MONTHS, MONTHS_SHORT, toLocalDate } from '@/domain/period';
import { useRangeTx } from '@/features/reports/queries';
import { useTheme } from '@/theme';
import { PremiumGate } from '@/features/premium/premium-gate';

const lira = (k: number) => formatMoney(k, { cents: false });

/** REP-02 — Kategori detayı. */
function CategoryReport() {
  const { colors } = useTheme();
  const { key } = useLocalSearchParams<{ key: string }>();
  const name = categoryByKey(key)?.name ?? key;
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const all = useRangeTx(new Date(y, m - 6, 1), new Date(y, m + 1, 1)).filter((t) => t.type === 'expense' && t.categoryKey === key);
  const months = Array.from({ length: 6 }, (_, i) => new Date(y, m - 5 + i, 1));
  const sums = months.map((d) => all.filter((t) => t.localDate.startsWith(toLocalDate(d).slice(0, 7))).reduce((s, t) => s + t.amount, 0));
  const cur = sums[5];
  const prior = sums.slice(0, 5).filter((v) => v > 0);
  const avg = prior.length ? Math.round(prior.reduce((s, v) => s + v, 0) / prior.length) : 0;
  // A month in progress is compared with the same share of the average ("ayın bu noktasına göre"), not the full month.
  const today = new Date();
  const inProgress = months[5].getFullYear() === today.getFullYear() && months[5].getMonth() === today.getMonth();
  const frac = inProgress ? today.getDate() / new Date(y, m + 1, 0).getDate() : 1;
  const diff = avg ? Math.round(((cur - avg * frac) / (avg * frac)) * 100) : 0;
  const thisMonth = all.filter((t) => t.localDate.startsWith(toLocalDate(months[5]).slice(0, 7)));
  const byMerchant = new Map<string, { n: number; s: number }>();
  for (const t of thisMonth) {
    const k = t.merchant ?? 'Diğer';
    const e = byMerchant.get(k) ?? { n: 0, s: 0 };
    byMerchant.set(k, { n: e.n + 1, s: e.s + t.amount });
  }
  const top = [...byMerchant.entries()].sort((a, b) => b[1].s - a[1].s).slice(0, 3);

  return (
    <Page>
      <TopBar title={name} />
      <Hero
        value={cur}
        label={`${MONTHS[m]} ${y}`}
        strong={name}
        sub={avg ? `Son ${prior.length} ay ort. ${lira(avg)} · ${inProgress ? 'bu noktaya göre ' : ''}${diff >= 0 ? '+' : '−'}%${Math.abs(diff)}` : undefined}
        subColor={diff > 10 ? colors.warning : undefined}
      />
      <BarChart title="Son 6 ay" bars={months.map((d, i) => ({ label: MONTHS_SHORT[d.getMonth()], value: sums[i], current: i === 5 }))} height={100} format={(v) => Math.round(v / 100).toLocaleString('tr-TR')} />
      {diff > 15 && top[0] ? (
        <SuggestionCard
          text={`Artışın çoğu ${top[0][0]} kaynaklı (${top[0][1].n} işlem, ${lira(top[0][1].s)}).`}
          primary={{ label: 'Limit koy', onPress: () => router.push('/limits/new') }}
        />
      ) : null}
      {top.length ? (
        <Group title="En çok" count={`${top.length} yer`}>
          {top.map(([mm, v]) => (
            <ListRow key={mm} icon="kategori" title={mm} meta={`${v.n} işlem`} value={lira(v.s)} />
          ))}
        </Group>
      ) : null}
    </Page>
  );
}

/** Premium report (docs/11 §3). */
export default function CategoryReportScreen() {
  return (
    <PremiumGate title="Kategori detayını gör" body="Bir kategoride son 6 ayını ve en çok harcadığın yerleri gör. Premium ile açılır.">
      <CategoryReport />
    </PremiumGate>
  );
}
