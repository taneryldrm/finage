import { router } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';

import { OptionRow } from '@/components/option-row';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { StepHeader } from '@/components/step-header';
import { useOnboarding } from '@/features/onboarding/store';
import { fonts, type, useTheme } from '@/theme';

export const INCOME_RANGES = [
  { id: 'lt25', label: "25.000 ₺'den az" },
  { id: '25-45', label: '25.000 – 45.000 ₺' },
  { id: '45-70', label: '45.000 – 70.000 ₺' },
  { id: '70-100', label: '70.000 – 100.000 ₺' },
  { id: '100-150', label: '100.000 – 150.000 ₺' },
  { id: 'gt150', label: '150.000 ₺ üzeri' },
  { id: 'none', label: 'Söylemek istemiyorum' },
] as const;

/** ONB-05 — Aylık gelir. */
export default function Income() {
  const { colors } = useTheme();
  const incomeRange = useOnboarding((s) => s.incomeRange);
  const set = useOnboarding((s) => s.set);
  const next = () => router.push('/onboarding/payday');

  return (
    <Screen style={{ gap: 16 }}>
      <StepHeader progress={0.65} onSkip={next} />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 16 }} showsVerticalScrollIndicator={false}>
        <View style={{ height: 24 }} />
        <Text style={{ fontFamily: fonts.semibold, fontSize: 20, letterSpacing: -0.2, color: colors.textPrimary }}>
          Aylık net gelirin ne kadar?
        </Text>
        <Text style={[type.rowTitle, { color: colors.textSecondary }]}>
          Günlük ne kadar harcayabileceğini hesaplamak için. Sadece telefonunda kalır.
        </Text>
        <View style={{ gap: 8 }}>
          {INCOME_RANGES.map((r) => (
            <OptionRow
              key={r.id}
              title={r.label}
              selected={incomeRange === r.id}
              onPress={() => set({ incomeRange: r.id })}
            />
          ))}
        </View>
      </ScrollView>
      <PrimaryButton label="Devam" onPress={next} disabled={!incomeRange} />
    </Screen>
  );
}
