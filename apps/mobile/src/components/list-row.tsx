import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { type, useTheme } from '@/theme';
import { Icon, type IconName } from './icon';

type Props = {
  icon: IconName;
  title: string;
  meta?: string;
  metaColor?: string;
  value?: string;
  valueColor?: string;
  subValue?: string;
  subValueColor?: string;
  leading?: ReactNode;
  /** Extra control after the value (e.g. a delete button). */
  trailing?: ReactNode;
  onPress?: () => void;
};

/** Figma: Liste Satırı (16:2060) — round icon well, title/meta, value/sub-value. */
export function ListRow(p: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={p.onPress}
      disabled={!p.onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: pressed ? colors.canvas : colors.surface,
      })}>
      {p.leading ?? (
        <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.canvas, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={p.icon} size={20} />
        </View>
      )}
      <View style={{ flex: 1, gap: 4 }}>
        <Text numberOfLines={1} style={[type.rowTitle, { color: colors.textPrimary }]}>{p.title}</Text>
        {p.meta ? <Text numberOfLines={1} style={[type.meta, { color: p.metaColor ?? colors.textSecondary }]}>{p.meta}</Text> : null}
      </View>
      {p.value || p.subValue ? (
        <View style={{ gap: 4, alignItems: 'flex-end' }}>
          {p.value ? <Text style={[type.rowAmount, { color: p.valueColor ?? colors.textPrimary }]}>{p.value}</Text> : null}
          {p.subValue ? <Text style={[type.meta, { color: p.subValueColor ?? colors.textSecondary }]}>{p.subValue}</Text> : null}
        </View>
      ) : null}
      {p.trailing}
    </Pressable>
  );
}
