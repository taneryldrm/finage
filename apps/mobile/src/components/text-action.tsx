import { Pressable, Text } from 'react-native';

import { type, useTheme } from '@/theme';

/** Right-slot action in the top bar ("Ekle", "Düzenle"). */
export function TextAction({ label, onPress }: { label: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable hitSlop={10} onPress={onPress}>
      <Text style={[type.action, { color: colors.textPrimary }]}>{label}</Text>
    </Pressable>
  );
}
