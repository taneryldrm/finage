import { Pressable, Text } from 'react-native';

import { type, useTheme } from '@/theme';

type Props = { label: string; onPress?: () => void; color?: string };

/** Plain text action (Figma text style "Aksiyon", secondary color by default). */
export function TextButton({ label, onPress, color }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} hitSlop={12} style={{ alignSelf: 'stretch' }}>
      {({ pressed }) => (
        <Text
          style={[
            type.action,
            { color: color ?? colors.textSecondary, textAlign: 'center', opacity: pressed ? 0.6 : 1 },
          ]}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}
