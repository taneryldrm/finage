import { Pressable, Text } from 'react-native';

import { type, useTheme } from '@/theme';
import { Icon, type IconName } from './icon';
import { FMark } from './logo';

type Props = { icon?: IconName; title: string; value?: string; chevron?: boolean; danger?: boolean; onPress?: () => void };

/** Figma: Menü Satırı (6:49). */
export function MenuRow({ icon, title, value, chevron = true, danger, onPress }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingLeft: 16,
        paddingRight: 12,
        paddingVertical: 15,
        backgroundColor: pressed ? colors.canvas : colors.surface,
      })}>
      {icon === 'isilti' ? <FMark height={18.4} color={colors.textSecondary} /> : icon ? <Icon name={icon} size={20} /> : null}
      <Text style={[type.rowTitle, { flex: 1, color: danger ? colors.brandStrong : colors.textPrimary }]}>{title}</Text>
      {value ? <Text style={[type.note, { color: colors.textSecondary }]}>{value}</Text> : null}
      {chevron ? <Icon name="chevron" size={16} /> : null}
    </Pressable>
  );
}
