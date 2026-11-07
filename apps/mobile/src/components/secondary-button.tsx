import { Pressable, Text } from 'react-native';

import { fonts, useTheme } from '@/theme';

/** Figma: İkincil Buton (13:1360) — Nötr / Tehlike. */
export function SecondaryButton({ label, tone = 'neutral', onPress }: { label: string; tone?: 'neutral' | 'danger'; onPress?: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        height: 52,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: colors.borderSubtle,
        backgroundColor: pressed ? colors.canvas : colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
      })}>
      <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: tone === 'danger' ? colors.brandStrong : colors.textPrimary }}>
        {label}
      </Text>
    </Pressable>
  );
}
