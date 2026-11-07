import { Text, View } from 'react-native';

import type { Kurus } from '@/domain/money';
import { fonts, type, useTheme } from '@/theme';
import { HeroAmount } from './amount';

type Props = { value: Kurus; label: string; strong?: string; sub?: string; subColor?: string; sign?: 'expense' | 'income' | 'none'; color?: string };

/** Figma "Hero": amount · "<label> · <strong>" · optional sub line. */
export function Hero({ value, label, strong, sub, subColor, sign, color }: Props) {
  const { colors } = useTheme();
  return (
    <View style={{ alignItems: 'center', gap: 6, paddingBottom: 4 }}>
      <HeroAmount value={value} sign={sign ?? (value < 0 ? 'expense' : 'none')} color={color} />
      <Text style={[type.heroSub, { color: colors.textSecondary }]}>
        {label}
        {strong ? (
          <>
            {' · '}
            <Text style={{ fontFamily: fonts.semibold, color: colors.textPrimary }}>{strong}</Text>
          </>
        ) : null}
      </Text>
      {sub ? <Text style={[type.note, { color: subColor ?? colors.textSecondary }]}>{sub}</Text> : null}
    </View>
  );
}
