import { View } from 'react-native';

import { useTheme } from '@/theme';

/** Figma: İlerleme Çubuğu — 6 px track, radius 3, text/primary fill. */
export function ProgressBar({ value, color }: { value: number; color?: string }) {
  const { colors } = useTheme();
  const pct = Math.max(0, Math.min(1, value));
  return (
    <View style={{ height: 6, borderRadius: 3, backgroundColor: colors.track, overflow: 'hidden', flex: 1 }}>
      <View style={{ width: `${pct * 100}%`, height: '100%', borderRadius: 3, backgroundColor: color ?? colors.textPrimary }} />
    </View>
  );
}
