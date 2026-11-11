import type { ReactNode } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { fonts, type, useTheme } from '@/theme';

type Props = {
  icon: IconName;
  name: string;
  /** When set, the name is an inline text input. */
  onNameChange?: (v: string) => void;
  namePlaceholder?: string;
  caption?: string;
  amount: string;
  onAmountChange: (v: string) => void;
  autoFocusAmount?: boolean;
  onRemove?: () => void;
  footer?: ReactNode;
};

/** Onboarding setup row: icon · name · amount ₺ · remove, with an optional footer (day picker etc.). */
export function SetupRow({ icon, name, onNameChange, namePlaceholder, caption, amount, onAmountChange, autoFocusAmount, onRemove, footer }: Props) {
  const { colors } = useTheme();
  return (
    <View style={{ borderRadius: 12, borderWidth: 1, borderColor: colors.borderSubtle, backgroundColor: colors.surface, padding: 12, gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Icon name={icon} size={20} color={colors.textPrimary} />
        <View style={{ flex: 1, gap: 2 }}>
          {onNameChange ? (
            <TextInput
              value={name}
              onChangeText={onNameChange}
              placeholder={namePlaceholder}
              placeholderTextColor={colors.textSecondary}
              selectionColor={colors.brand}
              autoFocus={!name}
              style={{ fontFamily: fonts.medium, fontSize: 14, color: colors.textPrimary, padding: 0 }}
            />
          ) : (
            <Text style={[type.rowTitle, { color: colors.textPrimary }]} numberOfLines={1}>
              {name}
            </Text>
          )}
          {caption ? <Text style={[type.meta, { color: colors.textSecondary }]}>{caption}</Text> : null}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, height: 36, borderRadius: 10, backgroundColor: colors.canvas, minWidth: 110 }}>
          <TextInput
            value={amount}
            onChangeText={onAmountChange}
            placeholder="0"
            placeholderTextColor={colors.textSecondary}
            selectionColor={colors.brand}
            keyboardType="decimal-pad"
            autoFocus={autoFocusAmount}
            style={{ flex: 1, textAlign: 'right', fontFamily: fonts.semibold, fontSize: 14, color: colors.textPrimary, padding: 0 }}
          />
          <Text style={[type.note, { color: colors.textSecondary }]}>₺</Text>
        </View>
        {onRemove ? (
          <Pressable accessibilityRole="button" accessibilityLabel={`${name || 'Satırı'} kaldır`} hitSlop={10} onPress={onRemove}>
            <Icon name="kapat" size={18} color={colors.textSecondary} />
          </Pressable>
        ) : null}
      </View>
      {footer}
    </View>
  );
}

/** Small pill used inside a row footer ("Her ayın 5'i", "Son ödeme: seç"). */
export function FooterPill({ label, active, onPress }: { label: string; active?: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 9999, borderWidth: 1, borderColor: active ? colors.textPrimary : colors.borderSubtle }}>
      <Icon name="takvim" size={14} color={colors.textSecondary} />
      <Text style={[type.meta, { color: colors.textPrimary }]}>{label}</Text>
    </Pressable>
  );
}
