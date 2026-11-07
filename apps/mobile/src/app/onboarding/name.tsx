import { router } from 'expo-router';
import { KeyboardAvoidingView, Platform, Text, View } from 'react-native';

import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { StepHeader } from '@/components/step-header';
import { TextField } from '@/components/text-field';
import { useOnboarding } from '@/features/onboarding/store';
import { fonts, useTheme } from '@/theme';

/** ONB-04 — İsim. */
export default function Name() {
  const { colors } = useTheme();
  const name = useOnboarding((s) => s.name);
  const set = useOnboarding((s) => s.set);
  const next = () => router.push('/onboarding/income');

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen style={{ gap: 16 }}>
        <StepHeader progress={0.35} onSkip={next} />
        <View style={{ height: 24 }} />
        <Text style={{ fontFamily: fonts.semibold, fontSize: 20, letterSpacing: -0.2, color: colors.textPrimary }}>
          Sana nasıl hitap edelim?
        </Text>
        <TextField
          label="Adın"
          value={name}
          onChangeText={(t) => set({ name: t })}
          autoFocus
          autoCapitalize="words"
          autoComplete="given-name"
          textContentType="givenName"
          returnKeyType="next"
          onSubmitEditing={next}
          maxLength={40}
        />
        <View style={{ flex: 1 }} />
        <PrimaryButton label="Devam" onPress={next} />
      </Screen>
    </KeyboardAvoidingView>
  );
}
