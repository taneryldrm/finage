import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { fonts, type, useTheme } from '@/theme';
import { Icon, type IconName } from './icon';
import { Screen } from './screen';

/** SYS-03 / SYS-04 layout: icon well, title, body, actions at the bottom. */
export function StateScreen({ icon, title, body, children }: { icon: IconName; title: string; body: string; children?: ReactNode }) {
  const { colors } = useTheme();
  return (
    <Screen style={{ paddingHorizontal: 24, gap: 16 }}>
      <View style={{ height: 220 }} />
      <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={28} />
      </View>
      <Text style={{ fontFamily: fonts.semibold, fontSize: 20, letterSpacing: -0.2, color: colors.textPrimary }}>{title}</Text>
      <Text style={[type.rowTitle, { color: colors.textSecondary }]}>{body}</Text>
      <View style={{ flex: 1 }} />
      {children}
    </Screen>
  );
}
