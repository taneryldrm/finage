import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { DayGrid } from '@/components/day-grid';

import { OptionRow } from '@/components/option-row';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { StepHeader } from '@/components/step-header';
import { useOnboarding } from '@/features/onboarding/store';
import { fonts, type, useTheme } from '@/theme';

/** 0 = "Düzenli maaşım yok" (month starts on the 1st). */
const NO_PAYDAY = 0;

/** ONB-06 — Maaş günü. */
export default function Payday() {
  const { colors } = useTheme();
  const payday = useOnboarding((s) => s.payday);
  const set = useOnboarding((s) => s.set);
  const next = () => router.push('/onboarding/first-entry');

  return (
    <Screen style={{ gap: 16 }}>
      <StepHeader progress={1} onSkip={next} />
      <View style={{ height: 24 }} />
      <Text style={{ fontFamily: fonts.semibold, fontSize: 20, letterSpacing: -0.2, color: colors.textPrimary }}>
        Maaşın ayın kaçında yatıyor?
      </Text>
      <Text style={[type.rowTitle, { color: colors.textSecondary }]}>Ayını bu günden itibaren takip ederiz.</Text>
      <DayGrid value={payday} onChange={(d) => set({ payday: d })} />
      <OptionRow
        title="Düzenli maaşım yok"
        selected={payday === NO_PAYDAY}
        onPress={() => set({ payday: NO_PAYDAY })}
      />
      <View style={{ flex: 1 }} />
      <PrimaryButton label="Devam" onPress={next} disabled={payday === null} />
    </Screen>
  );
}
