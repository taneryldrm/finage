import { Text } from 'react-native';

import { type, useTheme } from '@/theme';

/** Figma text style "Küçük/Grup": uppercase group header. */
export function SectionLabel({ children }: { children: string }) {
  const { colors } = useTheme();
  return (
    <Text style={[type.group, { color: colors.textSecondary }]}>{children.toLocaleUpperCase('tr-TR')}</Text>
  );
}
