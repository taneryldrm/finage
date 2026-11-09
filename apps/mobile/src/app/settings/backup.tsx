import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, Share, Text, View } from 'react-native';

import { Card } from '@/components/group';
import { Divider } from '@/components/divider';
import { Icon } from '@/components/icon';
import { MenuRow } from '@/components/menu-row';
import { Page } from '@/components/page';
import { PrimaryButton } from '@/components/primary-button';
import { SwitchRow } from '@/components/switch';
import { useToast } from '@/components/toast';
import { TopBar } from '@/components/top-bar';
import { dateTimeLabel } from '@/features/transactions/labels';
import { useSetting } from '@/features/settings/use-setting';
import { createBackupFile, pruneBackups } from '@/platform/backup';
import { type, useTheme } from '@/theme';

const CLOUD = Platform.OS === 'ios' ? 'iCloud' : 'Google Drive';

/** SET-05 — Yedekleme. */
export default function Backup() {
  const { colors } = useTheme();
  const [b, setB] = useSetting('backup');
  const [busy, setBusy] = useState(false);
  const backup = async () => {
    setBusy(true);
    try {
      const file = await createBackupFile();
      pruneBackups(3);
      await setB({ ...b, lastAt: new Date().toISOString(), lastSize: file.size ?? null });
      await Share.share({ url: file.uri });
    } catch {
      useToast.getState().show('Yedek oluşturulamadı');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Page>
      <TopBar title="Yedekleme" />
      <View style={{ gap: 6, paddingTop: 8 }}>
        <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="bulut" size={25.76} />
        </View>
        <Text style={[type.rowAmount, { color: colors.textPrimary }]}>{b.lastAt ? `Son yedek: ${dateTimeLabel(new Date(b.lastAt))}` : 'Henüz yedek yok'}</Text>
        <Text style={[type.note, { color: colors.textSecondary }]}>
          Bu telefonda + {CLOUD} (cihaz yedeği)
          {b.lastSize ? ` · ${(b.lastSize / 1048576).toFixed(1).replace('.', ',')} MB` : ''} · şifreli
        </Text>
      </View>
      <Card>
        <SwitchRow title="Otomatik yedekleme" subtitle="Her gün, uygulamadan çıkarken" value={b.auto} onChange={(auto) => setB({ ...b, auto })} />
      </Card>
      <Card>
        <MenuRow icon="kilit" title="Kurtarma kodu" value={b.recoveryConfirmed ? 'Kaydedildi' : 'Kaydet'} onPress={() => router.push('/settings/recovery')} />
        <Divider />
        <MenuRow icon="bulut" title="Yedekten geri yükle" onPress={() => router.push('/onboarding/restore')} />
      </Card>
      <PrimaryButton label={busy ? 'Yedekleniyor…' : 'Şimdi yedekle'} onPress={backup} disabled={busy} />
      <Text style={[type.meta, { color: colors.textSecondary }]}>
        Yedek, kurtarma kodunla şifrelenip bu telefonda saklanır; telefonun {CLOUD} yedeği açıksa oraya da taşınır. &quot;Şimdi yedekle&quot; ile dosyayı istediğin yere (Drive, Dosyalar) ayrıca kaydedebilirsin. Finage içeriğini göremez.
      </Text>
    </Page>
  );
}
