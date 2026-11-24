import { Pressable, Text, View } from 'react-native';

import { splitMoney, type Kurus } from '@/domain/money';
import { type, useTheme } from '@/theme';
import { CategoryTag } from './category-tag';
import { StatusCircle } from './status-circle';

export type TransactionRowProps = {
  title: string;
  dateLabel: string;
  /** Highlight date (due soon for expenses / expected income). */
  dateAccent?: boolean;
  category: string;
  amount: Kurus;
  /** Estimate only (variable bills): shown as "~1.250", or "Değişken" when there is no estimate yet. */
  approx?: boolean;
  kind: 'expense' | 'income';
  statusLabel: string;
  done: boolean;
  onPress?: () => void;
};

/** Figma: İşlem Satırı (6:27). */
export function TransactionRow(p: TransactionRowProps) {
  const { colors } = useTheme();
  const { whole, fraction } = splitMoney(p.amount, p.kind === 'income' ? 'income' : 'expense');
  const accent = p.kind === 'income' ? colors.income : colors.brandStrong;
  return (
    <Pressable
      onPress={p.onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: pressed ? colors.canvas : colors.surface,
      })}>
      <View style={{ gap: 4, flexShrink: 1 }}>
        <Text numberOfLines={1} style={[type.rowTitle, { color: colors.textPrimary }]}>
          {p.title}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text style={[type.meta, { color: p.dateAccent ? accent : colors.textSecondary }]}>{p.dateLabel}</Text>
          <Text style={[type.meta, { color: colors.textSecondary }]}>·</Text>
          <CategoryTag name={p.category} />
        </View>
      </View>
      <View style={{ gap: 4, alignItems: 'flex-end' }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
          {p.approx && !p.amount ? (
            <Text style={[type.rowAmount, { color: colors.textSecondary }]}>Değişken</Text>
          ) : (
            <>
              <Text style={[type.rowAmount, { color: p.kind === 'income' ? colors.income : colors.textPrimary }]}>{p.approx ? `~${whole}` : whole}</Text>
              <Text style={[type.rowCents, { color: colors.textSecondary }]}>{fraction}</Text>
            </>
          )}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text style={[type.meta, { color: colors.textSecondary }]}>{p.statusLabel}</Text>
          <StatusCircle state={!p.done ? 'pending' : p.kind === 'income' ? 'received' : 'paid'} />
        </View>
      </View>
    </Pressable>
  );
}
