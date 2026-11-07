import { router, type Href } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HeroAmount } from '@/components/amount';
import { CapsuleBar } from '@/components/capsule-bar';
import { Group } from '@/components/group';
import { MenuRow } from '@/components/menu-row';
import { formatMoney } from '@/domain/money';
import { MONTHS } from '@/domain/period';
import { useMenuStats } from '@/features/menu/use-menu-stats';
import { fonts, type, useTheme } from '@/theme';

const lira = (k: number, sign = false) => (sign && k > 0 ? '+' : '') + formatMoney(k, { cents: false });

/** Finage — Menü (⋯). */
export default function Menu() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const s = useMenuStats();
  const now = new Date();
  const go = (href: string) => () => router.push(href as Href);

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 16, paddingHorizontal: 16, paddingBottom: 120, gap: 20 }}>
        <View style={{ alignItems: 'center', gap: 6, paddingBottom: 4 }}>
          <HeroAmount value={s.netWorth} sign={s.netWorth < 0 ? 'expense' : 'none'} />
          <Text style={[type.heroSub, { color: colors.textSecondary }]}>
            {MONTHS[now.getMonth()]} {now.getFullYear()} ·{' '}
            <Text style={{ fontFamily: fonts.semibold, color: colors.textPrimary }}>Net varlık</Text>
          </Text>
        </View>
        <Group title="Varlık" count="3">
          {[
            <MenuRow key="a" icon="varliklar" title="Varlıklar" value={lira(s.assetsTotal)} onPress={go('/assets')} />,
            <MenuRow key="w" icon="cuzdan" title="Cüzdanlar" value={lira(s.walletsTotal)} onPress={go('/wallets')} />,
            <MenuRow key="d" icon="borc" title="Borç / Alacak" value={lira(s.debtsNet, true)} onPress={go('/debts')} />,
          ]}
        </Group>
        <Group title="Plan" count="3">
          {[
            <MenuRow key="l" icon="limit" title="Limitler" onPress={go('/limits')} />,
            <MenuRow key="g" icon="hedef" title="Hedefler" value={s.activeGoals ? `${s.activeGoals} aktif` : undefined} onPress={go('/goals')} />,
            <MenuRow
              key="s"
              icon="abonelik"
              title="Abonelikler"
              value={s.subscriptionsMonthly ? `${lira(s.subscriptionsMonthly)}/ay` : undefined}
              onPress={go('/subscriptions')}
            />,
          ]}
        </Group>
        <Group title="Diğer" count="4">
          {[
            <MenuRow key="r" icon="rapor" title="Raporlar" onPress={go('/reports')} />,
            <MenuRow key="t" icon="tekrar" title="Tekrarlayanlar" value={s.recurringRules ? `${s.recurringRules} kural` : undefined} onPress={go('/recurring')} />,
            <MenuRow key="c" icon="kategori" title="Kategoriler" value={String(s.categories)} onPress={go('/categories')} />,
            <MenuRow key="x" icon="cop" title="Son silinenler" value={s.deleted ? String(s.deleted) : undefined} onPress={go('/deleted')} />,
          ]}
        </Group>
      </ScrollView>
      <CapsuleBar active="menu" />
    </View>
  );
}
