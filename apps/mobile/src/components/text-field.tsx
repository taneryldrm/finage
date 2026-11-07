import { Pressable, Text, TextInput, View, type TextInputProps } from 'react-native';

import { fonts, type, useTheme } from '@/theme';

type Props = TextInputProps & { label: string; suffix?: string; onSuffixPress?: () => void };

/** Figma: Metin Alanı (16:2073). */
export function TextField({ label, suffix, onSuffixPress, style, ...input }: Props) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: 6, alignSelf: 'stretch' }}>
      <Text style={[type.meta, { color: colors.textSecondary }]}>{label}</Text>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          paddingHorizontal: 14,
          borderRadius: 12,
          backgroundColor: colors.canvas,
          height: 43,
        }}>
        <TextInput
          placeholderTextColor={colors.textSecondary}
          selectionColor={colors.brand}
          style={[{ flex: 1, fontFamily: fonts.regular, fontSize: 14, color: colors.textPrimary, padding: 0 }, style]}
          {...input}
        />
        {suffix ? (
          <Pressable disabled={!onSuffixPress} onPress={onSuffixPress} hitSlop={8}>
            <Text style={[type.note, { color: colors.textSecondary }]}>{suffix}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
