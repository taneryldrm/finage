import { useEffect } from 'react';
import { Keyboard, Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { type, useTheme } from '@/theme';
import { DayGrid } from './day-grid';
import { Icon } from './icon';

type Props = {
  /** Open when true. */
  visible: boolean;
  title: string;
  /** One line under the title, e.g. "Her ay bu gün hatırlatırız". */
  hint?: string;
  value: number | null;
  onChange: (day: number) => void;
  onClose: () => void;
  /** Shows "Temizle" to unset an optional day. */
  onClear?: () => void;
};

/**
 * Day-of-month picker in a real bottom sheet (Figma "Alt Sayfa" look). A native Modal sits above the keyboard and any
 * ScrollView, so it can never open off-screen the way the old inline grid did.
 */
export function DayPickerSheet({ visible, title, hint, value, onChange, onClose, onClear }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  useEffect(() => {
    if (visible) Keyboard.dismiss();
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="slide" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <Pressable accessibilityLabel="Kapat" onPress={onClose} style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(17,18,23,0.4)' }} />
      <View style={{ flex: 1, justifyContent: 'flex-end' }} pointerEvents="box-none">
        <View
          style={{
            backgroundColor: colors.surface,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            paddingTop: 10,
            paddingHorizontal: 16,
            paddingBottom: Math.max(insets.bottom, 24) + 8,
            gap: 16,
          }}>
          <View style={{ alignItems: 'center' }}>
            <View style={{ width: 36, height: 5, borderRadius: 3, backgroundColor: colors.track }} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={[type.screenTitle, { color: colors.textPrimary }]}>{title}</Text>
              {hint ? <Text style={[type.note, { color: colors.textSecondary }]}>{hint}</Text> : null}
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Kapat" hitSlop={12} onPress={onClose}>
              <Icon name="kapat" size={20} color={colors.textPrimary} />
            </Pressable>
          </View>
          <View style={{ alignSelf: 'center', width: GRID_WIDTH }}>
            <DayGrid
              value={value}
              onChange={(d) => {
                onChange(d);
                onClose();
              }}
            />
          </View>
          {onClear && value ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                onClear();
                onClose();
              }}
              hitSlop={8}
              style={{ alignSelf: 'center', paddingVertical: 4 }}>
              <Text style={[type.action, { color: colors.textSecondary }]}>Temizle</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

/** 7 cells × 44 + 6 gaps × 6: a full week per row, so the grid reads like a calendar. */
const GRID_WIDTH = 7 * 44 + 6 * 6;
