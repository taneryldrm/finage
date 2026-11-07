import { Fragment, type ReactNode } from 'react';
import { Text, View } from 'react-native';

import { type, useTheme } from '@/theme';
import { Divider } from './divider';

/** Figma: Grup Başlığı (6:46) + white card with dividers. */
export function Group({ title, count, children }: { title: string; count?: string; children: ReactNode[] }) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: 8, alignSelf: 'stretch' }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 4 }}>
        <Text style={[type.group, { color: colors.textSecondary }]}>{title.toLocaleUpperCase('tr-TR')}</Text>
        {count ? <Text style={[type.meta, { color: colors.textSecondary }]}>{count}</Text> : null}
      </View>
      <Card>
        {children.map((c, i) => (
          <Fragment key={i}>
            {i > 0 && <Divider />}
            {c}
          </Fragment>
        ))}
      </Card>
    </View>
  );
}

/** White rounded card (radius 12, subtle shadow). */
export function Card({ children, radius = 12 }: { children: ReactNode; radius?: number }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        borderRadius: radius,
        backgroundColor: colors.surface,
        boxShadow: '0px 1px 2px rgba(0,0,0,0.05)',
        overflow: 'hidden',
        alignSelf: 'stretch',
      }}>
      {children}
    </View>
  );
}
