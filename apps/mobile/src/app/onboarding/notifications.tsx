import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { TextButton } from '@/components/text-button';
import { ToastHost } from '@/components/toast';
import { useOnboarding } from '@/features/onboarding/store';
import { fonts, type, useTheme } from '@/theme';

const SAMPLES = [
  { time: 'Pzt 09:00', title: 'Haftalık özetin hazır', body: 'Bu hafta yemek siparişine 1.240 ₺ verdin. 3 öneri seni bekliyor.' },
  { time: '11:30', title: 'Netflix 2 gün sonra yenileniyor', body: '279,99 ₺ · Garanti Bonus' },
];

/** ONB-08 — Bildirim izni. */
export default function NotificationsPermission() {
  const { colors } = useTheme();
  const set = useOnboarding((s) => s.set);
  const next = () => router.push('/onboarding/backup');

  const ask = async () => {
    const { granted } = await Notifications.requestPermissionsAsync();
    set({ notificationsGranted: granted });
    next();
  };

  return (
    <View style={{ flex: 1 }}>
      <Screen style={{ gap: 16 }}>
        <View style={{ height: 40 }} />
        <View style={{ gap: 10 }}>
          {SAMPLES.map((n) => (
            <View
              key={n.title}
              style={{
                backgroundColor: colors.surface,
                borderRadius: 16,
                paddingHorizontal: 14,
                paddingVertical: 12,
                gap: 4,
                boxShadow: '0px 4px 16px rgba(0,0,0,0.08)',
              }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={[type.group, { color: colors.textSecondary }]}>FINAGE</Text>
                <Text style={[type.meta, { color: colors.textSecondary }]}>{n.time}</Text>
              </View>
              <Text style={[type.rowAmount, { color: colors.textPrimary }]}>{n.title}</Text>
              <Text style={[type.note, { color: colors.textSecondary }]}>{n.body}</Text>
            </View>
          ))}
        </View>
        <View style={{ height: 20 }} />
        <Text style={{ fontFamily: fonts.semibold, fontSize: 20, letterSpacing: -0.2, color: colors.textPrimary }}>
          Önemli anları kaçırma
        </Text>
        <Text style={[type.rowTitle, { color: colors.textSecondary }]}>
          Haftalık özetin, son ödeme tarihlerin ve abonelik yenilemelerin için hatırlatma gönderelim. Bildirimler
          telefonunda hazırlanır.
        </Text>
        <View style={{ flex: 1 }} />
        <PrimaryButton label="Bildirimlere izin ver" onPress={ask} />
        <TextButton label="Şimdi değil" onPress={next} />
      </Screen>
      <ToastHost bottom={140} />
    </View>
  );
}
