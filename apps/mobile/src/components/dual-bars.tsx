import { Text, View } from 'react-native';

import { type, useTheme } from '@/theme';

/** REP-01 income/expense pairs per month (14 px bars, gap 3). */
export function DualBars({ data }: { data: { label: string; income: number; expense: number }[] }) {
  const { colors } = useTheme();
  const max = Math.max(1, ...data.flatMap((x) => [x.income, x.expense]));
  return (
    <View style={{ gap: 12, padding: 16, borderRadius: 12, backgroundColor: colors.surface, boxShadow: '0px 1px 2px rgba(0,0,0,0.05)' }}>
      <View style={{ flexDirection: 'row', gap: 16 }}>
        {[
          { c: colors.income, l: 'Gelir' },
          { c: colors.textPrimary, l: 'Gider' },
        ].map((x) => (
          <View key={x.l} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: x.c }} />
            <Text style={[type.meta, { color: colors.textSecondary }]}>{x.l}</Text>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 123 }}>
        {data.map((x) => (
          <View key={x.label} style={{ alignItems: 'center', gap: 6 }}>
            <View style={{ flexDirection: 'row', gap: 3, alignItems: 'flex-end', height: 104 }}>
              <View style={{ width: 14, height: Math.max(2, (x.income / max) * 104), borderRadius: 3, backgroundColor: colors.income }} />
              <View style={{ width: 14, height: Math.max(2, (x.expense / max) * 104), borderRadius: 3, backgroundColor: colors.textPrimary }} />
            </View>
            <Text style={[type.meta, { color: colors.textSecondary }]}>{x.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
