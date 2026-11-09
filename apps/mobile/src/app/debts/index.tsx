import { router } from 'expo-router';
import { useState } from 'react';

import { Group } from '@/components/group';
import { Hero } from '@/components/hero';
import { ListRow } from '@/components/list-row';
import { Page } from '@/components/page';
import { Segmented } from '@/components/segmented';
import { TextAction } from '@/components/text-action';
import { TopBar } from '@/components/top-bar';
import { formatMoney } from '@/domain/money';
import { daysBetween, fromLocalDate } from '@/domain/period';
import { dueLabel } from '@/features/debts/labels';
import { qtyToMinor, useDebts, type DebtView } from '@/features/debts/queries';
import { useTheme } from '@/theme';

type Filter = 'all' | 'lent' | 'borrowed';
const lira = (k: number) => formatMoney(k, { cents: false });

/** DEBT-01 — Borç / Alacak. */
export default function Debts() {
  const { colors } = useTheme();
  const [filter, setFilter] = useState<Filter>('all');
  const all = useDebts();
  const open = all.filter((x) => x.status === 'open' && x.remainingMinor > 0);
  const closed = all.filter((x) => x.status !== 'open' || x.remainingMinor <= 0);
  const lent = open.filter((x) => x.direction === 'lent');
  const borrowed = open.filter((x) => x.direction === 'borrowed');
  const sum = (l: DebtView[]) => l.reduce((s, x) => s + x.remainingMinor, 0);
  const net = sum(lent) - sum(borrowed);
  const now = new Date();

  const row = (x: DebtView) => {
    const soon = x.dueDate ? daysBetween(now, fromLocalDate(x.dueDate)) <= 3 : false;
    return (
      <ListRow
        key={x.id}
        icon="kisi"
        title={x.counterpartyName}
        meta={x.status !== 'open' || x.remainingMinor <= 0 ? 'Kapandı' : dueLabel(x.dueDate)}
        metaColor={soon && x.status === 'open' ? colors.brandStrong : undefined}
        value={lira(x.status !== 'open' || x.remainingMinor <= 0 ? qtyToMinor(x.amountQty) : x.remainingMinor)}
        valueColor={x.direction === 'lent' ? colors.income : undefined}
        subValue={x.direction === 'lent' ? 'Alacak' : 'Borç'}
        onPress={() => router.push({ pathname: '/debts/[id]', params: { id: x.id } })}
      />
    );
  };

  return (
    <Page>
      <TopBar title="Borç / Alacak" right={<TextAction label="Ekle" onPress={() => router.push('/debts/new')} />} />
      <Hero
        value={net}
        sign={net > 0 ? 'income' : net < 0 ? 'expense' : 'none'}
        color={net > 0 ? colors.income : undefined}
        label="Bugün"
        strong={net >= 0 ? 'Net alacak' : 'Net borç'}
        sub={`Alacak ${lira(sum(lent))} · Borç ${lira(sum(borrowed))}`}
      />
      <Segmented<Filter>
        options={[
          { value: 'all', label: 'Hepsi' },
          { value: 'lent', label: 'Alacaklar' },
          { value: 'borrowed', label: 'Borçlar' },
        ]}
        value={filter}
        onChange={setFilter}
      />
      {filter !== 'borrowed' && lent.length ? <Group title="Alacaklarım" count={lira(sum(lent))}>{lent.map(row)}</Group> : null}
      {filter !== 'lent' && borrowed.length ? <Group title="Borçlarım" count={lira(sum(borrowed))}>{borrowed.map(row)}</Group> : null}
      {closed.filter((x) => filter === 'all' || x.direction === filter).length ? (
        <Group title="Kapananlar" count={String(closed.filter((x) => filter === 'all' || x.direction === filter).length)}>
          {closed.filter((x) => filter === 'all' || x.direction === filter).map(row)}
        </Group>
      ) : null}
    </Page>
  );
}
