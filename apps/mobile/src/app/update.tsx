import { Linking, Platform } from 'react-native';

import { PrimaryButton } from '@/components/primary-button';
import { StateScreen } from '@/components/state-screen';

/** SYS-04 — Zorunlu güncelleme (shown when remote config says this version is unsupported). */
export default function ForceUpdate() {
  const ios = Platform.OS === 'ios';
  return (
    <StateScreen icon="tekrar" title="Yeni sürüm hazır" body="Finage'ın bu sürümü artık desteklenmiyor. Devam etmek için güncelle; verilerin olduğu gibi kalır.">
      <PrimaryButton
        label={ios ? "App Store'da güncelle" : "Google Play'de güncelle"}
        onPress={() => Linking.openURL(ios ? 'https://apps.apple.com/app/finage' : 'https://play.google.com/store/apps/details?id=com.finage.app')}
      />
    </StateScreen>
  );
}
