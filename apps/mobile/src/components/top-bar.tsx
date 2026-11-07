import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { type, useTheme } from '@/theme';
import { Icon } from './icon';

type Props = { title?: string; right?: ReactNode; onBack?: () => void; back?: 'geri' | 'kapat' | false };

/** Figma: Üst Bar (13:1349) — 44 px, 72 px side slots, centered "Başlık/Ekran" title. */
export function TopBar({ title, right, onBack, back = 'geri' }: Props) {
  const { colors } = useTheme();
  return (
    <View style={{ height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', alignSelf: 'stretch' }}>
      <View style={{ width: 72, height: 44, justifyContent: 'center' }}>
        {back ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={back === 'kapat' ? 'Kapat' : 'Geri'}
            hitSlop={12}
            onPress={onBack ?? (() => router.back())}>
            <Icon name={back} size={24} color={colors.textPrimary} />
          </Pressable>
        ) : null}
      </View>
      {title ? (
        <Text numberOfLines={1} style={[type.screenTitle, { color: colors.textPrimary, textAlign: 'center', flexShrink: 1 }]}>
          {title}
        </Text>
      ) : null}
      <View style={{ width: 72, height: 44, alignItems: 'flex-end', justifyContent: 'center' }}>{right}</View>
    </View>
  );
}
