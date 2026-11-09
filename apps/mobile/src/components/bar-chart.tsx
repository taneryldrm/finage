import { Text, View } from 'react-native';

import { type, useTheme } from '@/theme';

type Bar = { label: string; value: number; current?: boolean };

/** Figma "Çubuk grafik": value on top, 36 px bar (radius 4), label below; current bar = text/primary. */
export function BarChart({ title, bars, height = 120, format }: { title: string; bars: Bar[]; height?: number; format: (v: number) => string }) {
  const { colors } = useTheme();
  const max = Math.max(1, ...bars.map((b) => b.value));
  return (
    <View style={{ gap: 10, padding: 16, borderRadius: 12, backgroundColor: colors.surface, boxShadow: '0px 1px 2px rgba(0,0,0,0.05)' }}>
      <Text style={[type.meta, { color: colors.textSecondary }]}>{title}</Text>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        {bars.map((b, i) => (
          <View key={i} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
            {/* Flexible column + shrink-to-fit so values like "18.800" are never cut to "18.8...". */}
            <Text style={[type.meta, { color: b.current ? colors.textPrimary : colors.textSecondary }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
              {format(b.value)}
            </Text>
            <View style={{ width: 36, height: Math.max(4, (b.value / max) * height), borderRadius: 4, backgroundColor: b.current ? colors.textPrimary : colors.track }} />
            <Text style={[type.meta, { color: colors.textSecondary }]} numberOfLines={1}>
              {b.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
