import { router } from 'expo-router';

import { Group } from '@/components/group';
import { Hero } from '@/components/hero';
import { Page } from '@/components/page';
import { ProgressRow } from '@/components/progress-row';
import { TextAction } from '@/components/text-action';
import { TopBar } from '@/components/top-bar';
import { formatMoney } from '@/domain/money';
import { fromLocalDate } from '@/domain/period';
import { monthYear, useGoals, type GoalView } from '@/features/goals/queries';
import { useTheme } from '@/theme';
import { dative, locative } from '@/domain/tr';

const lira = (k: number) => formatMoney(k, { cents: false });
const num = (k: number) => Math.round(k / 100).toLocaleString('tr-TR');

/** GOAL-01 — Hedefler. */
export default function Goals() {
  const { colors } = useTheme();
  const all = useGoals();
  const active = all.filter((g) => g.status === 'active');
  const done = all.filter((g) => g.status === 'completed');
  const monthly = active.reduce((s, g) => s + (g.monthlyNeeded ?? g.monthlyPace), 0);

  const left = (g: GoalView) => {
    if (g.status === 'completed' && g.completedAt) return `${locative(monthYear(new Date(g.completedAt)))} tamamlandı`;
    if (g.walletName) return `${dative(g.walletName)} bağlı${g.targetDate ? ` · ${monthYear(fromLocalDate(g.targetDate))}` : ''}`;
    if (g.targetDate) return `${monthYear(fromLocalDate(g.targetDate))}${g.monthlyNeeded ? ` · ayda ${lira(g.monthlyNeeded)}` : ''}`;
    return g.eta ? `Bu hızla ${monthYear(g.eta)}` : 'Hedef tarih yok';
  };
  const row = (g: GoalView) => (
    <ProgressRow
      key={g.id}
      title={g.name}
      value={`${num(g.saved)} / ${lira(g.targetMinor)}`}
      left={left(g)}
      ratio={g.targetMinor ? Math.min(1, g.saved / g.targetMinor) : 0}
      pctColor={g.status === 'completed' || g.onTrack ? colors.income : colors.textSecondary}
      onPress={() => router.push({ pathname: '/goals/[id]', params: { id: g.id } })}
    />
  );

  return (
    <Page>
      <TopBar title="Hedefler" right={<TextAction label="Ekle" onPress={() => router.push('/goals/new')} />} />
      <Hero
        value={active.reduce((s, g) => s + g.saved, 0)}
        label={`${active.length} hedef`}
        strong="Biriken"
        sub={active.length ? `Hedeflerin için ayda toplam ${lira(monthly)} ayırman gerekiyor` : 'Bir hedef koy, Finage ne kadar ayırman gerektiğini hesaplasın'}
      />
      {active.length ? <Group title="Aktif" count={String(active.length)}>{active.map(row)}</Group> : null}
      {done.length ? <Group title="Tamamlanan" count={String(done.length)}>{done.map(row)}</Group> : null}
    </Page>
  );
}
