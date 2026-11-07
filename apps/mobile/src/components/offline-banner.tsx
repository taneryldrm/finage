import { useNetworkState } from 'expo-network';
import { Text, View } from 'react-native';

import { type, useTheme } from '@/theme';
import { Icon } from './icon';

/** SYS-01 — Çevrimdışı bandı. */
export function OfflineBanner() {
  const { colors } = useTheme();
  const net = useNetworkState();
  if (net.isConnected !== false) return null;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12, backgroundColor: colors.textPrimary }}>
      <Icon name="cevrimdisi" size={20} color={colors.textInverse} />
      <Text style={[type.note, { flex: 1, color: colors.textInverse }]}>Çevrimdışısın. AI ve fiyatlar bağlantı gelince güncellenir.</Text>
    </View>
  );
}
