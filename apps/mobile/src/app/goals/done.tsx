import { router, useLocalSearchParams } from 'expo-router';
import { Share, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { HeroAmount } from '@/components/amount';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { SecondaryButton } from '@/components/secondary-button';
import { fromLocalDate } from '@/domain/period';
import { useGoals } from '@/features/goals/queries';
import { fonts, type, useTheme } from '@/theme';

/** GOAL-05 — Hedef tamamlandı. */
export default function GoalDone() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const g = useGoals().find((x) => x.id === id);
  if (!g) return null;
  const first = g.contributions[g.contributions.length - 1];
  const start = first ? fromLocalDate(first.localDate) : new Date(g.createdAt);
  const days = Math.max(1, Math.round((Date.now() - start.getTime()) / 86400000));
  const span = days >= 30 ? `${Math.floor(days / 30)} ay ${days % 30} günde` : `${days} günde`;
  return (
    <Screen style={{ alignItems: 'center', gap: 16 }}>
      <View style={{ height: 164 }} />
      <Svg width={72} height={72} viewBox="0 0 72 72">
        <Circle cx={36} cy={36} r={33} fill="#059669" />
        <Path d="M22 37l10 10 18-21" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </Svg>
      <Text style={{ fontFamily: fonts.semibold, fontSize: 20, letterSpacing: -0.2, color: colors.textPrimary }}>Hedefine ulaştın</Text>
      <HeroAmount value={g.targetMinor} />
      <Text style={[type.heroSub, { color: colors.textSecondary }]}>
        {g.name} · {span}
      </Text>
      <View style={{ flex: 1 }} />
      <View style={{ alignSelf: 'stretch', gap: 10 }}>
        <View style={{ flexDirection: 'row' }}>
          <SecondaryButton label="Paylaş" onPress={() => Share.share({ message: `${g.name} hedefime Finage ile ulaştım! 🎉` })} />
        </View>
        <PrimaryButton label="Tamam" onPress={() => router.dismissTo('/goals')} />
      </View>
    </Screen>
  );
}
