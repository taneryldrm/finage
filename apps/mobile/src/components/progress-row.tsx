import { Pressable, Text, View } from 'react-native';

import { type, useTheme } from '@/theme';
import { ProgressBar } from './progress-bar';

type Props = { title: string; value: string; left: string; ratio: number; pctColor?: string; onPress?: () => void };

/** Figma: İlerleme Satırı (21:2914). Percent color: <80 secondary · 80–100 warning · >100 brand/strong. */
export function ProgressRow({ title, value, left, ratio, pctColor: pctOverride, onPress }: Props) {
  const { colors } = useTheme();
  const pct = Math.round(ratio * 100);
  const pctColor = pctOverride ?? (pct > 100 ? colors.brandStrong : pct >= 80 ? colors.warning : colors.textSecondary);
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={({ pressed }) => ({ gap: 8, paddingVertical: 14, paddingHorizontal: 16, backgroundColor: pressed ? colors.canvas : colors.surface })}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={[type.rowTitle, { color: colors.textPrimary }]}>{title}</Text>
        <Text style={[type.rowAmount, { color: colors.textPrimary }]}>{value}</Text>
      </View>
      <View style={{ flexDirection: 'row' }}>
        <ProgressBar value={ratio} />
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={[type.meta, { color: colors.textSecondary }]}>{left}</Text>
        <Text style={[type.meta, { color: pctColor }]}>%{pct}</Text>
      </View>
    </Pressable>
  );
}
