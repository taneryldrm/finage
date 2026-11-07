import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Pressable } from 'react-native';

import { Icon } from '@/components/icon';
import { PrimaryButton } from '@/components/primary-button';
import { SecondaryButton } from '@/components/secondary-button';
import { MONTHS } from '@/domain/period';
import { QUOTAS } from '@/features/premium/store';
import { fonts, type, useTheme } from '@/theme';

/** PAY-02 — AI kotası doldu. */
export default function Quota() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const now = new Date();
  const next = MONTHS[(now.getMonth() + 1) % 12];
  return (
    <View style={{ flex: 1, justifyContent: 'flex-end' }}>
      <Pressable style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(17,18,23,0.4)' }} onPress={() => router.back()} />
      <View style={{ backgroundColor: colors.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingTop: 10, paddingHorizontal: 20, paddingBottom: Math.max(insets.bottom, 34), gap: 14 }}>
        <View style={{ alignItems: 'center' }}>
          <View style={{ width: 36, height: 5, borderRadius: 3, backgroundColor: colors.track }} />
        </View>
        <View style={{ height: 4 }} />
        <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: colors.canvas, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="kalem" size={22} />
        </View>
        <Text style={{ fontFamily: fonts.semibold, fontSize: 20, letterSpacing: -0.2, color: colors.textPrimary }}>Bu ayki {QUOTAS.nl} AI kaydını kullandın</Text>
        <Text style={[type.rowTitle, { color: colors.textSecondary }]}>1 {next}&apos;ta yenilenir. Bu sırada manuel ekleyebilir ya da Premium ile sınırsız devam edebilirsin.</Text>
        <View style={{ height: 6 }} />
        <PrimaryButton label="Premium'a geç" onPress={() => router.replace('/premium')} />
        <View style={{ flexDirection: 'row' }}>
          <SecondaryButton label="Manuel gir" onPress={() => router.replace('/add/manual')} />
        </View>
      </View>
    </View>
  );
}
