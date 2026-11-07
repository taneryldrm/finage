import { Text, View } from 'react-native';

import { type, useTheme } from '@/theme';

/** Figma: Sohbet Balonu (24:3991). */
export function ChatBubble({ from, text }: { from: 'user' | 'finage'; text: string }) {
  const { colors } = useTheme();
  const user = from === 'user';
  return (
    <View style={{ flexDirection: 'row', justifyContent: user ? 'flex-end' : 'flex-start' }}>
      <View
        style={{
          maxWidth: user ? 280 : 300,
          paddingVertical: 10,
          paddingHorizontal: 14,
          borderRadius: 16,
          borderBottomRightRadius: user ? 4 : 16,
          borderBottomLeftRadius: user ? 16 : 4,
          backgroundColor: user ? colors.textPrimary : colors.surface,
          borderWidth: user ? 0 : 1,
          borderColor: colors.borderSubtle,
        }}>
        <Text style={[type.rowTitle, { color: user ? colors.textInverse : colors.textPrimary }]}>{text}</Text>
      </View>
    </View>
  );
}
