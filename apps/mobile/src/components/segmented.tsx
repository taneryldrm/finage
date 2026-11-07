import { Pressable, Text, View } from 'react-native';

import { fonts, useTheme } from '@/theme';

type Props<T extends string> = { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void };

/** Figma: Seçici (9:188) / Seçici 3 (9:210). */
export function Segmented<T extends string>({ options, value, onChange }: Props<T>) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', padding: 4, borderRadius: 12, backgroundColor: colors.track, alignSelf: 'stretch' }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.value)}
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 6,
              borderRadius: 8,
              backgroundColor: on ? colors.surface : 'transparent',
              boxShadow: on ? '0px 1px 2px rgba(0,0,0,0.06)' : undefined,
            }}>
            <Text
              style={{
                fontFamily: on ? fonts.semibold : fonts.medium,
                fontSize: 12,
                letterSpacing: 0.12,
                color: on ? colors.textPrimary : colors.textSecondary,
              }}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
