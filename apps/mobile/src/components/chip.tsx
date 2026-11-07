import { Pressable, Text } from 'react-native';

import { fonts, useTheme } from '@/theme';

type Props = { label: string; selected?: boolean; onPress?: () => void };

/** Figma: Çip (13:1365). */
export function Chip({ label, selected = false, onPress }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => ({
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 9999,
        borderWidth: 1,
        borderColor: selected ? colors.textPrimary : colors.borderSubtle,
        backgroundColor: selected ? colors.textPrimary : colors.surface,
        opacity: pressed ? 0.7 : 1,
      })}>
      <Text style={{ fontFamily: fonts.medium, fontSize: 13, color: selected ? colors.textInverse : colors.textPrimary }}>
        {label}
      </Text>
    </Pressable>
  );
}
