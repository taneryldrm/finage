import { Pressable, Text, View } from 'react-native';

import { type, useTheme } from '@/theme';

/** 1–31 day grid (ONB-06 style): 44 px cells, radius 10, gap 6. */
export function DayGrid({ value, onChange }: { value: number | null; onChange: (d: number) => void }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => {
        const on = value === d;
        return (
          <Pressable
            key={d}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(d)}
            style={{
              width: 44,
              height: 44,
              borderRadius: 10,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: on ? colors.textPrimary : colors.surface,
              borderWidth: on ? 0 : 1,
              borderColor: colors.borderSubtle,
            }}>
            <Text style={[on ? type.rowAmount : type.rowTitle, { color: on ? colors.textInverse : colors.textPrimary }]}>{d}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
