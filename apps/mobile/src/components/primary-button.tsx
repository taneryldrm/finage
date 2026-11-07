import { Pressable, Text } from 'react-native';

import { fonts, useTheme } from '@/theme';

type Props = { label: string; onPress?: () => void; disabled?: boolean };

/** Figma: Birincil Buton (9:211). */
export function PrimaryButton({ label, onPress, disabled }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        height: 52,
        borderRadius: 14,
        alignSelf: 'stretch',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.textPrimary,
        opacity: disabled ? 0.4 : pressed ? 0.85 : 1,
      })}>
      <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: colors.textInverse }}>{label}</Text>
    </Pressable>
  );
}
