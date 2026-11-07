import { router } from 'expo-router';

import { Card, Group } from '@/components/group';
import { Hero } from '@/components/hero';
import { Page } from '@/components/page';
import { ProgressRow } from '@/components/progress-row';
import { SecondaryButton } from '@/components/secondary-button';
import { TextAction } from '@/components/text-action';
import { TopBar } from '@/components/top-bar';
import { formatMoney } from '@/domain/money';
import { MONTHS } from '@/domain/period';
import { useLimits, type LimitView } from '@/features/limits/queries';
import { View } from 'react-native';

const lira = (k: number) => formatMoney(k, { cents: false });
const num = (k: number) => Math.round(k / 100).toLocaleString('tr-TR');

/** LIM-01 — Limitler. */
export default function Limits() {
  const { list, start, elapsed } = useLimits();
  const total = list.find((l) => l.scope === 'total');
  const cats = list.filter((l) => l.scope === 'category').sort((a, b) => b.spent / b.amount - a.spent / a.amount);
  const headline = total ?? (cats.length ? { amount: cats.reduce((s, c) => s + c.amount, 0), spent: cats.reduce((s, c) => s + c.spent, 0) } : null);

  const row = (l: LimitView) => (
    <ProgressRow
      key={l.id}
      title={l.name}
      value={`${num(l.spent)} / ${lira(l.amount)}`}
      left={l.spent > l.amount ? `${lira(l.spent - l.amount)} aşıldı` : `Kalan ${lira(l.amount - l.spent)}`}
      ratio={l.amount ? l.spent / l.amount : 0}
      onPress={l.scope === 'category' ? () => router.push({ pathname: '/limits/[id]', params: { id: l.id } }) : () => router.push({ pathname: '/limits/new', params: { id: l.id } })}
    />
  );

  return (
    <Page>
      <TopBar title="Limitler" right={<TextAction label="Ekle" onPress={() => router.push('/limits/new')} />} />
      <Hero
        value={headline ? Math.max(0, headline.amount - headline.spent) : 0}
        label={`${MONTHS[start.getMonth()]} ${start.getFullYear()}`}
        strong="Kalan limit"
        sub={
          headline
            ? `${lira(headline.amount)} limitin %${Math.round((headline.spent / headline.amount) * 100)}'i harcandı · ayın %${Math.round(elapsed * 100)}'si geçti`
            : 'Kategorilere aylık limit koy, Finage takip etsin'
        }
      />
      {total ? <Card>{row(total)}</Card> : null}
      {cats.length ? <Group title="Kategoriler" count={String(cats.length)}>{cats.map(row)}</Group> : null}
      <View>
        <SecondaryButton label="Finage ile limit öner" onPress={() => router.push('/limits/suggest')} />
      </View>
    </Page>
  );
}
