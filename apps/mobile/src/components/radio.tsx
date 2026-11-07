import { View } from 'react-native';

import { useTheme } from '@/theme';

/** Figma "Radyo": 20 px; off = 1.5 px track ring, on = text/primary disc with 8 px surface dot. */
export function Radio({ selected }: { selected: boolean }) {
  const { colors } = useTheme();
  if (!selected)
    return <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: colors.track }} />;
  return (
    <View
      style={{
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: colors.textPrimary,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.surface }} />
    </View>
  );
}
