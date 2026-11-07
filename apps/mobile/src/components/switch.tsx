import { Pressable, Text, View } from 'react-native';

import { type, useTheme } from '@/theme';

/** Figma: Anahtar (31:4905) — 44×26, knob 22; on = text/primary, off = track. */
export function Switch({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      onPress={() => onChange(!value)}
      hitSlop={8}
      style={{ width: 44, height: 26, borderRadius: 13, padding: 2, backgroundColor: value ? colors.textPrimary : colors.track, alignItems: value ? 'flex-end' : 'flex-start' }}>
      <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: colors.surface, boxShadow: '0px 1px 2px rgba(0,0,0,0.12)' }} />
    </Pressable>
  );
}

/** Figma: Anahtar Satırı (31:4906). */
export function SwitchRow({ title, subtitle, value, onChange }: { title: string; subtitle?: string; value: boolean; onChange: (v: boolean) => void }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, backgroundColor: colors.surface, gap: 12 }}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[type.rowTitle, { color: colors.textPrimary }]}>{title}</Text>
        {subtitle ? <Text style={[type.meta, { color: colors.textSecondary }]}>{subtitle}</Text> : null}
      </View>
      <Switch value={value} onChange={onChange} />
    </View>
  );
}
