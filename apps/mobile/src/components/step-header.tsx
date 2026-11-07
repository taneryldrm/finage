import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { type, useTheme } from '@/theme';
import { Icon } from './icon';
import { ProgressBar } from './progress-bar';

type Props = { progress: number; onSkip?: () => void };

/** Onboarding "Adım" row: back · progress · Atla. */
export function StepHeader({ progress, onSkip }: Props) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, alignSelf: 'stretch' }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Geri" hitSlop={12} onPress={() => router.back()}>
        <Icon name="geri" size={24} color={colors.textPrimary} />
      </Pressable>
      <ProgressBar value={progress} />
      {onSkip ? (
        <Pressable accessibilityRole="button" hitSlop={12} onPress={onSkip}>
          <Text style={[type.action, { color: colors.textSecondary }]}>Atla</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
