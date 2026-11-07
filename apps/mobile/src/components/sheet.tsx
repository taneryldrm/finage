import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { type, useTheme } from '@/theme';
import { Icon } from './icon';

type Props = {
  title: string;
  children: ReactNode;
  /** Fixed distance from the top of the screen (tall sheets). Omit for content-height sheets. */
  top?: number;
  gap?: number;
  onClose?: () => void;
};

/** Figma "Alt Sayfa": dim (rgba 17,18,23,.4) + surface sheet, radius 20, handle 36×5, header (title + kapat). */
export function Sheet({ title, children, top, gap = 14, onClose }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const close = onClose ?? (() => router.back());
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pressable accessibilityLabel="Kapat" onPress={close} style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(17,18,23,0.4)' }} />
      <View style={{ flex: 1, justifyContent: 'flex-end' }} pointerEvents="box-none">
        <View
          style={{
            marginTop: top !== undefined ? insets.top + top - 40 : undefined,
            flex: top !== undefined ? 1 : undefined,
            backgroundColor: colors.surface,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            paddingTop: 10,
            paddingHorizontal: 16,
            paddingBottom: Math.max(insets.bottom, 34),
            gap,
          }}>
          <View style={{ alignItems: 'center' }}>
            <View style={{ width: 36, height: 5, borderRadius: 3, backgroundColor: colors.track }} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={[type.screenTitle, { color: colors.textPrimary }]}>{title}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Kapat" hitSlop={12} onPress={close}>
              <Icon name="kapat" size={20} color={colors.textPrimary} />
            </Pressable>
          </View>
          {children}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
