import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

/** Detail-page frame from Figma: pt 8 + safe area, px 16, gap 20, pb 40, scrollable. */
export function Page({ children, footer, gap = 20 }: { children: ReactNode; footer?: ReactNode; gap?: number }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: 40, gap }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        {children}
        {footer}
      </ScrollView>
    </View>
  );
}
