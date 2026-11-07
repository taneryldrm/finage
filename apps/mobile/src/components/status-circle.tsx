import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useTheme } from '@/theme';

/** Figma: Durum Dairesi (6:26) — Ödendi (brand/strong) · Yattı (money/income) · Bekliyor (border/subtle). */
export function StatusCircle({ state }: { state: 'paid' | 'received' | 'pending' }) {
  const { colors } = useTheme();
  const bg = state === 'paid' ? colors.brandStrong : state === 'received' ? colors.income : colors.borderSubtle;
  return (
    <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={10} height={10} viewBox="0 0 10 10">
        <Path
          d="M2.08333 5.20833L3.95833 7.08333L7.91667 3.125"
          stroke={state === 'pending' ? '#B4BCCB' : '#FFFFFF'}
          strokeWidth={1.33333}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </Svg>
    </View>
  );
}
