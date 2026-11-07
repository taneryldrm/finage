import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { Card, Group } from '@/components/group';
import { Divider } from '@/components/divider';
import { Hero } from '@/components/hero';
import { ListRow } from '@/components/list-row';
import { MenuRow } from '@/components/menu-row';
import { Page } from '@/components/page';
import { PrimaryButton } from '@/components/primary-button';
import { ProgressRow } from '@/components/progress-row';
import { TextAction } from '@/components/text-action';
import { TopBar } from '@/components/top-bar';
import { formatMoney } from '@/domain/money';
import { fromLocalDate } from '@/domain/period';
import { longLocal } from '@/features/debts/labels';
import { monthYear, useGoals } from '@/features/goals/queries';
import { useTheme } from '@/theme';

const lira = (k: number) => formatMoney(k, { cents: false });
const num = (k: number) => Math.round(k / 100).toLocaleString('tr-TR');

/** GOAL-02 — Hedef detayı. */
export default function GoalDetail() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const g = useGoals().find((x) => x.id === id);
  if (!g) return <View style={{ flex: 1, backgroundColor: colors.canvas }} />;
  const ratio = g.targetMinor ? Math.min(1, g.saved / g.targetMinor) : 0;

  return (
    <Page>
      <TopBar title={g.name} right={<TextAction label="Düzenle" onPress={() => router.push({ pathname: '/goals/new', params: { id: g.id } })} />} />
      <Hero value={g.saved} label={`Hedef ${lira(g.targetMinor)}`} strong={`%${Math.round(ratio * 100)}`} sub={`Kalan ${lira(Math.max(0, g.targetMinor - g.saved))}`} />
      <Card>
        <ProgressRow
          title="İlerleme"
          value={`${num(g.saved)} / ${lira(g.targetMinor)}`}
          left={g.eta ? `Tahmini: ${monthYear(g.eta)}` : 'Tahmin için katkı gerekiyor'}
          ratio={ratio}
          pctColor={g.onTrack ? colors.income : colors.textSecondary}
        />
      </Card>
      <Card>
        <MenuRow icon="takvim" title="Hedef tarih" value={g.targetDate ? monthYear(fromLocalDate(g.targetDate)) : 'Yok'} onPress={() => router.push({ pathname: '/goals/new', params: { id: g.id } })} />
        <Divider />
        <MenuRow icon="tekrar" title="Aylık gereken" value={g.monthlyNeeded ? lira(g.monthlyNeeded) : '—'} chevron={false} />
        <Divider />
        <MenuRow icon="cuzdan" title="Bağlı cüzdan" value={g.walletName ?? 'Yok'} onPress={() => router.push({ pathname: '/goals/new', params: { id: g.id } })} />
      </Card>
      {g.contributions.length ? (
        <Group title="Katkılar" count={String(g.contributions.length)}>
          {g.contributions.map((c) => (
            <ListRow key={c.id} icon="hedef" title={c.note ?? 'Katkı'} meta={longLocal(c.localDate)} value={`+${lira(c.amountMinor)}`} valueColor={colors.income} />
          ))}
        </Group>
      ) : null}
      {g.status === 'active' && !g.linkedWalletId ? <PrimaryButton label="Para ekle" onPress={() => router.push({ pathname: '/goals/add', params: { id: g.id } })} /> : null}
    </Page>
  );
}
