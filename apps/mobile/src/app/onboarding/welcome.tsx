import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { Logo } from '@/components/logo';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { TextButton } from '@/components/text-button';
import { fonts, type, useTheme } from '@/theme';

const VALUES: { icon: IconName; title: string; body: string }[] = [
  { icon: 'kalem', title: 'Saniyede kaydet', body: 'Tek cümle yaz ya da fişi çek.' },
  { icon: 'oneri', title: 'Koçun yanında', body: 'Her hafta ne yapacağını söyler.' },
  { icon: 'kilit', title: 'Verin sende', body: 'Hesap yok, reklam yok. Veri telefonunda kalır.' },
];

/** ONB-02 — Hoş geldin. */
export default function Welcome() {
  const { colors } = useTheme();
  return (
    <Screen style={{ alignItems: 'center', gap: 16 }}>
      <View style={{ height: 90 }} />
      {/* Hidden "Örnek veriyle dene" for App Review (docs/12 §5): long-press the logo. */}
      <Pressable onLongPress={() => router.replace('/demo')} delayLongPress={800}>
        <Logo size={46} />
      </Pressable>
      <Text
        style={{
          fontFamily: fonts.semibold,
          fontSize: 20,
          letterSpacing: -0.2,
          color: colors.textPrimary,
          textAlign: 'center',
          alignSelf: 'stretch',
        }}>
        Harcamalarını yaz, Finage biriktirsin.
      </Text>
      <View style={{ height: 20 }} />
      <View
        style={{
          alignSelf: 'stretch',
          backgroundColor: colors.surface,
          borderRadius: 16,
          paddingHorizontal: 18,
          paddingVertical: 20,
          gap: 18,
          boxShadow: '0px 1px 2px rgba(0,0,0,0.05)',
        }}>
        {VALUES.map((v) => (
          <View key={v.title} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: colors.canvas,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <Icon name={v.icon} size={20} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[type.rowAmount, { color: colors.textPrimary }]}>{v.title}</Text>
              <Text style={[type.note, { color: colors.textSecondary }]}>{v.body}</Text>
            </View>
          </View>
        ))}
      </View>
      <View style={{ flex: 1 }} />
      <PrimaryButton label="Başla" onPress={() => router.push('/onboarding/privacy')} />
      <TextButton label="Yedeğim var, geri yükle" onPress={() => router.push('/onboarding/restore')} />
    </Screen>
  );
}
