import { router } from 'expo-router';
import { Platform, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { OptionRow } from '@/components/option-row';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { TextButton } from '@/components/text-button';
import { useOnboarding } from '@/features/onboarding/store';
import { fonts, type, useTheme } from '@/theme';

const CLOUD = Platform.OS === 'ios' ? 'iCloud' : 'Google Drive';

/** ONB-09 — Yedekleme. "Yedeklemeyi aç" continues to SET-06 (recovery code) in the backup flow. */
export default function Backup() {
  const { colors } = useTheme();
  const set = useOnboarding((s) => s.set);
  const next = () => router.push('/onboarding/trial');

  return (
    <Screen style={{ gap: 16 }}>
      <View style={{ height: 60 }} />
      <View
        style={{
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: colors.surface,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Icon name="bulut" size={25.76} />
      </View>
      <Text style={{ fontFamily: fonts.semibold, fontSize: 20, letterSpacing: -0.2, color: colors.textPrimary }}>
        Telefonun kaybolursa verin kaybolmasın
      </Text>
      <Text style={[type.rowTitle, { color: colors.textSecondary }]}>
        Finage verini her gün kurtarma kodunla şifreleyip yedekler; telefonunun {CLOUD} yedeği açıksa yedek oraya da taşınır. Finage içeriğini göremez.
      </Text>
      <OptionRow title={CLOUD} subtitle="Önerilen · her gün otomatik" selected onPress={() => {}} />
      <View style={{ flex: 1 }} />
      <PrimaryButton
        label="Yedeklemeyi aç"
        onPress={() => {
          set({ backupEnabled: true });
          next();
        }}
      />
      <TextButton label="Sonra" onPress={next} />
    </Screen>
  );
}
