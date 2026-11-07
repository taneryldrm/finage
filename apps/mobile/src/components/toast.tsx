import { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { create } from 'zustand';

import { fonts, type, useTheme } from '@/theme';

type ToastState = {
  message: string | null;
  action?: { label: string; onPress: () => void };
  show: (message: string, action?: { label: string; onPress: () => void }) => void;
  hide: () => void;
};

export const useToast = create<ToastState>((set) => ({
  message: null,
  show: (message, action) => set({ message, action }),
  hide: () => set({ message: null, action: undefined }),
}));

function OkIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 18 18">
      <Path
        d="M9 16.5C13.1421 16.5 16.5 13.1421 16.5 9C16.5 4.85786 13.1421 1.5 9 1.5C4.85786 1.5 1.5 4.85786 1.5 9C1.5 13.1421 4.85786 16.5 9 16.5Z"
        fill="#059669"
      />
      <Path
        d="M5.625 9.375L7.875 11.625L12.375 6.75"
        stroke="white"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

/**
 * Figma ADD-10 "Toast": text/primary background, radius 14, ok icon, message, optional red action.
 * `bottom` = distance from the screen bottom (default sits above the capsule bar).
 */
export function ToastHost({ bottom = 82 }: { bottom?: number }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { message, action, hide } = useToast();

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(hide, 4000);
    return () => clearTimeout(t);
  }, [message, hide]);

  if (!message) return null;
  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', left: 16, right: 16, bottom: Math.max(insets.bottom, 34) + bottom - 34 }}>
      <View
        accessibilityLiveRegion="polite"
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          paddingLeft: 14,
          paddingRight: 16,
          paddingVertical: 12,
          borderRadius: 14,
          backgroundColor: colors.textPrimary,
        }}>
        <OkIcon />
        <Text style={[type.note, { flex: 1, color: colors.textInverse }]}>{message}</Text>
        {action ? (
          <Pressable
            hitSlop={10}
            onPress={() => {
              action.onPress();
              hide();
            }}>
            <Text style={{ fontFamily: fonts.semibold, fontSize: 13, color: colors.brand }}>{action.label}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
