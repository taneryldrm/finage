import { Text, View } from 'react-native';

import { fonts, type, useTheme } from '@/theme';

/** Figma: Kategori Etiketi (6:13) — "#" box (14 px, radius 4) + name. */
export function CategoryTag({ name }: { name: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
      <View style={{ height: 14, borderRadius: 4, backgroundColor: colors.borderSubtle, justifyContent: 'center' }}>
        <Text style={{ fontFamily: fonts.bold, fontSize: 9, color: colors.textSecondary }}>#</Text>
      </View>
      <Text style={[type.meta, { color: colors.textSecondary }]}>{name}</Text>
    </View>
  );
}
