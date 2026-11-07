import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { OptionRow } from '@/components/option-row';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { useDb } from '@/db/provider';
import { completeOnboarding } from '@/features/onboarding/complete';
import { legalUrls } from '@/lib/config';
import { fonts, type, useTheme } from '@/theme';

const PERKS = [
  'Sınırsız yazarak ve fişle kayıt',
  'Haftalık özetin tamamı ve tüm öneriler',
  "Sınırsız Alsam mı? ve Finage'a Sor",
  'Finage ile limit ve hedef planı',
  'Gelişmiş raporlar ve enflasyon lensi',
];

/** ONB-10 — Deneme teklifi (PAY-01 onboarding variant, launch offer). Purchases are wired with RevenueCat. */
export default function Trial() {
  const { colors } = useTheme();
  const [plan, setPlan] = useState<'yearly' | 'monthly'>('yearly');
  const database = useDb();
  const finish = async () => {
    await completeOnboarding(database);
    router.replace('/home');
  };

  return (
    <Screen style={{ gap: 14 }}>
      <View style={{ flexDirection: 'row' }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Kapat" hitSlop={12} onPress={finish}>
          <Icon name="kapat" size={24} color={colors.textPrimary} />
        </Pressable>
      </View>
      <View style={{ height: 10 }} />
      <Text style={{ fontFamily: fonts.semibold, fontSize: 28, letterSpacing: -0.68, color: colors.textPrimary }}>
        Finage Premium
      </Text>
      <Text style={[type.rowTitle, { color: colors.textSecondary }]}>Lansmana özel: ilk yıl %50 indirim.</Text>
      <View
        style={{
          backgroundColor: colors.surface,
          borderRadius: 12,
          padding: 16,
          gap: 14,
          boxShadow: '0px 1px 2px rgba(0,0,0,0.05)',
        }}>
        {PERKS.map((p) => (
          <View key={p} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Icon name="tik" size={18} color={colors.income} />
            <Text style={[type.rowTitle, { flex: 1, color: colors.textPrimary }]}>{p}</Text>
          </View>
        ))}
      </View>
      <View style={{ flex: 1 }} />
      <View style={{ gap: 8 }}>
        <OptionRow
          title="Yıllık"
          subtitle="İlk yıl · sonra 799,99 ₺ · 7 gün ücretsiz"
          value="399,99 ₺"
          selected={plan === 'yearly'}
          onPress={() => setPlan('yearly')}
        />
        <OptionRow title="Aylık" value="99,99 ₺" selected={plan === 'monthly'} onPress={() => setPlan('monthly')} />
      </View>
      <PrimaryButton label={plan === 'yearly' ? '7 gün ücretsiz dene' : 'Abone ol'} onPress={finish} />
      <Text style={[type.meta, { color: colors.textSecondary, textAlign: 'center' }]}>
        {plan === 'yearly'
          ? 'Deneme bitince yıllık 399,99 ₺ alınır, sonraki yıl 799,99 ₺ olarak yenilenir. İstediğin zaman iptal edebilirsin.'
          : 'Her ay 99,99 ₺ olarak yenilenir. İstediğin zaman iptal edebilirsin.'}
      </Text>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 16 }}>
        <Pressable hitSlop={8} onPress={() => {}}>
          <Text style={[type.note, { color: colors.textSecondary }]}>Geri yükle</Text>
        </Pressable>
        <Pressable hitSlop={8} onPress={() => WebBrowser.openBrowserAsync(legalUrls.terms)}>
          <Text style={[type.note, { color: colors.textSecondary }]}>Koşullar</Text>
        </Pressable>
        <Pressable hitSlop={8} onPress={() => WebBrowser.openBrowserAsync(legalUrls.privacy)}>
          <Text style={[type.note, { color: colors.textSecondary }]}>Gizlilik</Text>
        </Pressable>
      </View>
    </Screen>
  );
}
