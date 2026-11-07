import type { ReactNode } from 'react';
import { View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

type Props = { children: ReactNode; style?: ViewStyle };

/** Figma "Main" frame: canvas background, 20 px sides, 16 px top, 34 px bottom (home indicator). */
export function Screen({ children, style }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        {
          flex: 1,
          backgroundColor: colors.canvas,
          paddingTop: insets.top + 16,
          paddingBottom: Math.max(insets.bottom, 34),
          paddingHorizontal: 20,
        },
        style,
      ]}>
      {children}
    </View>
  );
}
