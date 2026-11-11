import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Pressable } from 'react-native';

import { Icon } from '@/components/icon';
import { PrimaryButton } from '@/components/primary-button';
import { SecondaryButton } from '@/components/secondary-button';
import { MONTHS } from '@/domain/period';
import { QUOTAS, useIsPremium } from '@/features/premium/store';
import { useAiQuota, type QuotaKind } from '@/lib/ai';
import { fonts, type, useTheme } from '@/theme';

const COPY: Record<QuotaKind, { title: (n: number) => string; icon: 'kalem' | 'kamera' | 'sohbet' | 'alsammi'; manual: boolean }> = {
  nl: { title: (n) => `Bu ayki ${n} AI kaydını kullandın`, icon: 'kalem', manual: true },
  receipt: { title: (n) => `Bu ayki ${n} fiş taramanı kullandın`, icon: 'kamera', manual: true },
  ask: { title: (n) => `Bu ayki ${n} sorunu kullandın`, icon: 'sohbet', manual: false },
  buy: { title: (n) => `Bu ayki ${n} Alsam mı? hakkını kullandın`, icon: 'alsammi', manual: false },
};

/** PAY-02 — AI kotası doldu (`kind`: nl | receipt | ask | buy). */
export default function Quota() {
  const { colors } = useTheme();
  const { kind: raw } = useLocalSearchParams<{ kind?: string }>();
  const kind: QuotaKind = raw && raw in COPY ? (raw as QuotaKind) : 'nl';
  const limit = useAiQuota((s) => s.quotas[kind]?.limit) ?? QUOTAS[kind];
  const copy = COPY[kind];
  // Premium only meets this sheet at the fair-use ceiling (docs/11 §3): no upsell then.
  const premium = useIsPremium();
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
          <Icon name={copy.icon} size={22} />
        </View>
        <Text style={{ fontFamily: fonts.semibold, fontSize: 20, letterSpacing: -0.2, color: colors.textPrimary }}>{copy.title(limit)}</Text>
        <Text style={[type.rowTitle, { color: colors.textSecondary }]}>1 {next}&apos;ta yenilenir. {premium ? 'Adil kullanım sınırına ulaştın.' : copy.manual ? 'Bu sırada manuel ekleyebilir ya da Premium ile sınırsız devam edebilirsin.' : 'Premium ile sınırsız devam edebilirsin.'}</Text>
        <View style={{ height: 6 }} />
        {premium ? null : <PrimaryButton label="Premium'a geç" onPress={() => router.replace('/premium')} />}
        <View style={{ flexDirection: 'row' }}>
          {copy.manual ? <SecondaryButton label="Manuel gir" onPress={() => router.replace('/add/manual')} /> : <SecondaryButton label="Şimdi değil" onPress={() => router.back()} />}
        </View>
      </View>
    </View>
  );
}
