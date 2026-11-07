import * as Clipboard from 'expo-clipboard';
import { File, Paths } from 'expo-file-system';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Share, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Page } from '@/components/page';
import { PrimaryButton } from '@/components/primary-button';
import { SecondaryButton } from '@/components/secondary-button';
import { useToast } from '@/components/toast';
import { TopBar } from '@/components/top-bar';
import { useSetting } from '@/features/settings/use-setting';
import { formatCode, getOrCreateRecoveryCode } from '@/platform/backup';
import { fonts, type, useTheme } from '@/theme';

/** SET-06 — Kurtarma kodu. */
export default function Recovery() {
  const { colors } = useTheme();
  const [code, setCode] = useState('');
  const [b, setB] = useSetting('backup');
  useEffect(() => {
    getOrCreateRecoveryCode().then(setCode);
  }, []);
  const pretty = formatCode(code);
  const lines = [pretty.slice(0, 14), pretty.slice(15)];
  const save = async () => {
    const f = new File(Paths.cache, 'finage-kurtarma-kodu.txt');
    f.write(`Finage kurtarma kodu\n${pretty}\n\nBu kodu kimseyle paylaşma.`);
    await Share.share({ url: f.uri });
  };
  return (
    <Page>
      <TopBar title="Kurtarma kodu" />
      <Text style={{ fontFamily: fonts.semibold, fontSize: 20, letterSpacing: -0.2, color: colors.textPrimary }}>Bu kodu güvenli bir yere kaydet</Text>
      <Text style={[type.rowTitle, { color: colors.textSecondary }]}>Yeni bir telefona geçtiğinde ve anahtar zincirin yoksa yedeğini bu kodla açarsın.</Text>
      <View style={{ gap: 10, paddingVertical: 20, borderRadius: 12, borderWidth: 1, borderColor: colors.borderSubtle, backgroundColor: colors.surface, alignItems: 'center' }}>
        {lines.map((l, i) => (
          <Text key={i} selectable style={{ fontFamily: fonts.regular, fontSize: 22, letterSpacing: 1, color: colors.textPrimary }}>
            {l}
          </Text>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <SecondaryButton
          label="Kopyala"
          onPress={async () => {
            await Clipboard.setStringAsync(pretty);
            useToast.getState().show('Kod kopyalandı');
          }}
        />
        <SecondaryButton label="Dosyaya kaydet" onPress={save} />
      </View>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', paddingVertical: 12, paddingHorizontal: 14, borderRadius: 12, backgroundColor: colors.surface }}>
        <Icon name="uyari" size={20} />
        <Text style={[type.note, { flex: 1, color: colors.textPrimary }]}>Bu kodu kimseyle paylaşma. Kod da anahtar zincirin de yoksa yedeğin açılamaz; Finage da açamaz.</Text>
      </View>
      <View style={{ height: 60 }} />
      <PrimaryButton
        label="Kodu kaydettim"
        onPress={async () => {
          await setB({ ...b, recoveryConfirmed: true });
          router.back();
        }}
      />
    </Page>
  );
}
