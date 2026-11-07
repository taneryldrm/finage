import { Pressable, Text, View } from 'react-native';

import { type, useTheme } from '@/theme';
import { Radio } from './radio';

type Props = {
  title: string;
  subtitle?: string;
  value?: string;
  selected: boolean;
  onPress: () => void;
};

/** Figma: Seçenek Satırı (27:4484). */
export function OptionRow({ title, subtitle, value, selected, onPress }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingLeft: selected ? 15.5 : 16,
        paddingRight: selected ? 13.5 : 14,
        paddingVertical: selected ? 13.5 : 14,
        borderRadius: 12,
        borderWidth: selected ? 1.5 : 1,
        borderColor: selected ? colors.textPrimary : colors.borderSubtle,
        backgroundColor: colors.surface,
        alignSelf: 'stretch',
      }}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[selected ? type.rowAmount : type.rowTitle, { color: colors.textPrimary }]}>{title}</Text>
        {subtitle ? <Text style={[type.meta, { color: colors.textSecondary }]}>{subtitle}</Text> : null}
      </View>
      {value ? <Text style={[type.rowAmount, { color: colors.textPrimary }]}>{value}</Text> : null}
      <Radio selected={selected} />
    </Pressable>
  );
}
