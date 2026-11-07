import { Pressable, Text, View } from 'react-native';

import { fonts, type, useTheme } from '@/theme';

/** Figma: Silinen Satırı (13:1366). */
export function DeletedRow({ title, meta, onRestore }: { title: string; meta: string; onRestore: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 16, backgroundColor: colors.surface }}>
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={[type.rowTitle, { color: colors.textPrimary }]}>{title}</Text>
        <Text style={[type.meta, { color: colors.textSecondary }]}>{meta}</Text>
      </View>
      <Pressable hitSlop={8} onPress={onRestore}>
        <Text style={{ fontFamily: fonts.semibold, fontSize: 13, color: colors.brandStrong }}>Geri yükle</Text>
      </Pressable>
    </View>
  );
}
