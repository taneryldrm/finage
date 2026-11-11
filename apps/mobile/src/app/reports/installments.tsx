import { router } from 'expo-router';

import { BarChart } from '@/components/bar-chart';
import { Group } from '@/components/group';
import { Hero } from '@/components/hero';
import { Page } from '@/components/page';
import { TopBar } from '@/components/top-bar';
import { TransactionRow } from '@/components/transaction-row';
import { formatMoney } from '@/domain/money';
import { MONTHS, MONTHS_SHORT, shortDate, toLocalDate } from '@/domain/period';
import { useUpcomingInstallments } from '@/features/reports/queries';
import { PremiumGate } from '@/features/premium/premium-gate';

/** REP-04 — Taksit takvimi. */
function Installments() {
  const rows = useUpcomingInstallments();
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) => new Date(now.getFullYear(), now.getMonth() + i, 1));
  const sumFor = (d: Date) => rows.filter((r) => r.tx.localDate.startsWith(toLocalDate(d).slice(0, 7))).reduce((s, r) => s + r.tx.amountMinor, 0);
  const plans = new Set(rows.map((r) => r.tx.installmentPlanId)).size;
  const groups = months.filter((d) => sumFor(d) > 0);

  return (
    <Page>
      <TopBar title="Taksit takvimi" />
      <Hero value={rows.reduce((s, r) => s + r.tx.amountMinor, 0)} label="Önümüzdeki 12 ay" strong="Taksit yükü" sub={`${plans} aktif taksit planı`} />
      <BarChart title="Aylık taksit" bars={months.map((d, i) => ({ label: MONTHS_SHORT[d.getMonth()], value: sumFor(d), current: i === 0 }))} height={90} format={(v) => (v ? Math.round(v / 100).toLocaleString('tr-TR') : '')} />
      {groups.map((d) => (
        <Group key={d.toISOString()} title={`${MONTHS[d.getMonth()]} ${d.getFullYear()}`} count={formatMoney(sumFor(d), { cents: false })}>
          {rows
            .filter((r) => r.tx.localDate.startsWith(toLocalDate(d).slice(0, 7)))
            .map((r) => (
              <TransactionRow
                key={r.tx.id}
                title={r.tx.merchantNormalized ?? r.category ?? 'Taksit'}
                dateLabel={shortDate(r.tx.localDate)}
                category={r.category ?? 'Diğer'}
                amount={r.tx.amountMinor}
                kind="expense"
                statusLabel={`Taksit ${r.tx.installmentNo}/${r.count}`}
                done={false}
                onPress={() => router.push({ pathname: '/transactions/[id]', params: { id: r.tx.id } })}
              />
            ))}
        </Group>
      ))}
    </Page>
  );
}

/** Premium report (docs/11 §3). */
export default function InstallmentsScreen() {
  return (
    <PremiumGate title="Taksit takvimini gör" body="Önümüzdeki aylarda hangi taksitlerin ne kadar tuttuğunu tek ekranda gör. Premium ile açılır.">
      <Installments />
    </PremiumGate>
  );
}
