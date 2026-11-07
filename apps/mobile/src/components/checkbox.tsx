import { View } from 'react-native';

import { useTheme } from '@/theme';
import { Icon } from './icon';

/** Figma "Onay kutusu": 22 px, radius 6, 1.5 px track border; checked = brand fill + white tick. */
export function Checkbox({ checked }: { checked: boolean }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        width: 22,
        height: 22,
        borderRadius: 6,
        borderWidth: checked ? 0 : 1.5,
        borderColor: colors.track,
        backgroundColor: checked ? colors.brand : 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      {checked && <Icon name="tik" size={14} color="#FFFFFF" />}
    </View>
  );
}
