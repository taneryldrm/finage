import { Text, View } from 'react-native';

import { splitMoney, type Kurus } from '@/domain/money';
import { type, useTheme } from '@/theme';

type Props = { value: Kurus; sign?: 'expense' | 'income' | 'none'; color?: string };

/** Hero amount: "−450" (Hero/Tutar) + ",00 ₺" (Hero/Kuruş, secondary), baseline-aligned, 2 px gap. */
export function HeroAmount({ value, sign = 'none', color }: Props) {
  const { colors } = useTheme();
  const { whole, fraction } = splitMoney(value, sign);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 2 }}>
      <Text style={[type.heroAmount, { color: color ?? colors.textPrimary }]}>{whole}</Text>
      <Text style={[type.heroCents, { color: colors.textSecondary }]}>{fraction}</Text>
    </View>
  );
}
