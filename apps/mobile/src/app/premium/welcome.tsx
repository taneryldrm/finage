import { router } from 'expo-router';
import { Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { Card } from '@/components/group';
import { Divider } from '@/components/divider';
import { MenuRow } from '@/components/menu-row';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { usePremium } from '@/features/premium/store';
import { MONTHS } from '@/domain/period';
import { fonts, type, useTheme } from '@/theme';
import { dative } from '@/domain/tr';

/** PAY-03 — Hoş geldin Premium. */
export default function PremiumWelcome() {
  const { colors } = useTheme();
  const p = usePremium();
  const trial = p.trialEndsAt ? new Date(p.trialEndsAt) : null;
  return (
    <Screen style={{ gap: 16 }}>
      <View style={{ height: 150 }} />
      <Svg width={72} height={72} viewBox="0 0 72 72">
        <Circle cx={36} cy={36} r={33} fill="#059669" />
        <Path d="M22 37l10 10 18-21" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </Svg>
      <Text style={{ fontFamily: fonts.semibold, fontSize: 20, letterSpacing: -0.2, color: colors.textPrimary }}>Premium&apos;a hoş geldin</Text>
      <Text style={[type.rowTitle, { color: colors.textSecondary }]}>{trial ? `Deneme süren ${dative(`${trial.getDate()} ${MONTHS[trial.getMonth()]}`)} kadar ücretsiz.` : 'Tüm özellikler artık açık.'}</Text>
      <Card>
        <MenuRow icon="kalem" title="Yazarak ve fişle kayıt" value="Sınırsız" chevron={false} />
        <Divider />
        <MenuRow icon="sohbet" title="Finage'a Sor" value="Sınırsız" chevron={false} />
        <Divider />
        <MenuRow icon="alsammi" title="Alsam mı?" value="Sınırsız" chevron={false} />
      </Card>
      <View style={{ flex: 1 }} />
      <PrimaryButton label="Başla" onPress={() => router.dismissTo('/home')} />
    </Screen>
  );
}
