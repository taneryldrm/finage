import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, Text, View } from 'react-native';

import { Checkbox } from '@/components/checkbox';
import { Icon } from '@/components/icon';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { useOnboarding } from '@/features/onboarding/store';
import { AI_PROVIDER, legalUrls } from '@/lib/config';
import { fonts, type, useTheme } from '@/theme';

const POINTS = [
  `AI özellikleri için yalnızca gereken anonim özet, Finage sunucusu üzerinden ${AI_PROVIDER} yapay zekâsına gönderilir. Adın, kart numaran, kişi adları gönderilmez.`,
  'Gönderilen özet saklanmaz ve yapay zekâ eğitiminde kullanılmaz.',
  "Anonim kullanım verisi uygulamayı geliştirmek için toplanır. Ayarlar'dan kapatabilirsin.",
];

/** ONB-03 — Gizlilik ve AI onayı. */
export default function Privacy() {
  const { colors } = useTheme();
  const aiConsent = useOnboarding((s) => s.aiConsent);
  const set = useOnboarding((s) => s.set);

  return (
    <Screen style={{ gap: 16 }}>
      <View style={{ height: 40 }} />
      <View
        style={{
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: colors.surface,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Icon name="kilit" size={26} />
      </View>
      <Text style={{ fontFamily: fonts.semibold, fontSize: 20, letterSpacing: -0.2, color: colors.textPrimary }}>
        Verin telefonunda kalır
      </Text>
      <Text style={[type.rowTitle, { color: colors.textSecondary }]}>
        Finage hesap istemez. Kayıtların sadece bu telefonda, şifreli olarak saklanır.
      </Text>
      <View
        style={{
          backgroundColor: colors.surface,
          borderRadius: 12,
          padding: 16,
          gap: 14,
          boxShadow: '0px 1px 2px rgba(0,0,0,0.05)',
        }}>
        {POINTS.map((p) => (
          <View key={p} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
            <Icon name="tik" size={18} />
            <Text style={[type.note, { flex: 1, color: colors.textPrimary }]}>{p}</Text>
          </View>
        ))}
      </View>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: aiConsent }}
        onPress={() => set({ aiConsent: !aiConsent })}
        style={{
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: 12,
          padding: 14,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: colors.borderSubtle,
          backgroundColor: colors.surface,
        }}>
        <Checkbox checked={aiConsent} />
        <Text style={[type.note, { flex: 1, color: colors.textPrimary }]}>
          AI özelliklerini kullanmak için anonim özetlerimin {AI_PROVIDER} tarafından işlenmesine onay veriyorum.
        </Text>
      </Pressable>
      <Pressable accessibilityRole="link" hitSlop={8} onPress={() => WebBrowser.openBrowserAsync(legalUrls.kvkk)}>
        <Text style={[type.action, { color: colors.textPrimary }]}>KVKK Aydınlatma Metni</Text>
      </Pressable>
      <View style={{ flex: 1 }} />
      <PrimaryButton label="Devam et" onPress={() => router.push('/onboarding/name')} />
      <Text style={[type.meta, { color: colors.textSecondary, textAlign: 'center' }]}>
        AI onayı vermeden de Finage&apos;ı kullanabilirsin.
      </Text>
    </Screen>
  );
}
