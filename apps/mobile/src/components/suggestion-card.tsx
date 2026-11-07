import { Pressable, Text, View } from 'react-native';

import { fonts, type, useTheme } from '@/theme';
import { Icon } from './icon';

type Action = { label: string; onPress: () => void };
type Props = { text: string; primary?: Action; dismiss?: Action; onPress?: () => void };

/** Figma: Öneri Kartı (6:57). */
export function SuggestionCard({ text, primary, dismiss, onPress }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        gap: 10,
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 12,
        backgroundColor: colors.surface,
        boxShadow: '0px 1px 2px rgba(0,0,0,0.05)',
      }}>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
        <Icon name="oneri" size={20} />
        <Text style={[type.rowTitle, { flex: 1, color: colors.textPrimary }]}>{text}</Text>
      </View>
      {primary || dismiss ? (
        <View style={{ flexDirection: 'row', gap: 18, paddingLeft: 30 }}>
          {primary ? (
            <Pressable hitSlop={8} onPress={primary.onPress}>
              <Text style={{ fontFamily: fonts.semibold, fontSize: 13, color: colors.brandStrong }}>{primary.label}</Text>
            </Pressable>
          ) : null}
          {dismiss ? (
            <Pressable hitSlop={8} onPress={dismiss.onPress}>
              <Text style={{ fontFamily: fonts.semibold, fontSize: 13, color: colors.textSecondary }}>{dismiss.label}</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </Pressable>
  );
}
