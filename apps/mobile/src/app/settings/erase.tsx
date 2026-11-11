import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { useState } from 'react';
import { Platform, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Page } from '@/components/page';
import { SecondaryButton } from '@/components/secondary-button';
import { TextField } from '@/components/text-field';
import { TopBar } from '@/components/top-bar';
import { useDb } from '@/db/provider';
import * as schema from '@/db/schema';
import { seedIfEmpty } from '@/db/seed';
import { fonts, type, useTheme } from '@/theme';
import { api } from '@/lib/api';
import { resetInstallId } from '@/lib/install-id';
import { switchPurchasesUser } from '@/features/premium/purchases';
import { deleteLocalBackups } from '@/platform/backup';
import { ablative, dative } from '@/domain/tr';

const CLOUD = Platform.OS === 'ios' ? 'iCloud' : 'Google Drive';
const POINTS = [
  'Bu telefondaki tüm kayıtlar, cüzdanlar, varlıklar ve hedefler',
  'Bu telefondaki Finage yedek dosyaları',
  'Paylaştığın borç linkleri',
  `${dative(CLOUD)} ayrıca kaydettiğin yedek dosyaları silinmez; onları ${ablative(CLOUD)} silebilirsin`,
  `Premium aboneliğin iptal edilmez; ${Platform.OS === 'ios' ? "App Store'dan" : "Google Play'den"} yönetebilirsin`,
];

/** SET-09 — Tüm verileri sil. */
export default function Erase() {
  const { colors } = useTheme();
  const d = useDb();
  const [confirm, setConfirm] = useState('');
  // Accept "sil" typed on any keyboard: Turkish SİL as well as dotless SIL from an English layout.
  const confirmed = ['SİL', 'SIL'].includes(confirm.trim().toLocaleUpperCase('tr-TR'));
  const erase = async () => {
    // Shared debt links are the only data on the server (docs/10 §5.5) — revoke them first, best effort.
    const shared = await d.select({ id: schema.debts.shareLinkId }).from(schema.debts);
    await Promise.all(shared.filter((x) => x.id).map((x) => api('/debt-links/revoke', { id: x.id }).catch(() => {})));
    const tables = Object.values(schema).filter((t) => typeof t === 'object' && t && 'getSQL' in (t as object));
    await d.transaction(async (tx) => {
      for (const t of tables) await tx.delete(t as typeof schema.transactions);
    });
    await SecureStore.deleteItemAsync('finage.recovery.code');
    deleteLocalBackups();
    await resetInstallId();
    await switchPurchasesUser();
    await seedIfEmpty(d);
    router.dismissAll();
    router.replace('/onboarding/welcome');
  };
  return (
    <Page>
      <TopBar title="Tüm verileri sil" />
      <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="uyari" size={26} />
      </View>
      <Text style={{ fontFamily: fonts.semibold, fontSize: 20, letterSpacing: -0.2, color: colors.textPrimary }}>Bu işlem geri alınamaz</Text>
      <View style={{ gap: 10, paddingVertical: 14, paddingHorizontal: 16, borderRadius: 12, backgroundColor: colors.surface }}>
        {POINTS.map((p) => (
          <View key={p} style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.textPrimary, marginTop: 6 }} />
            <Text style={[type.note, { flex: 1, color: colors.textPrimary }]}>{p}</Text>
          </View>
        ))}
      </View>
      <TextField label="Onaylamak için SİL yaz" value={confirm} onChangeText={setConfirm} autoCapitalize="characters" placeholder="SİL" />
      <View style={{ height: 160 }} />
      <View style={{ flexDirection: 'row', opacity: confirmed ? 1 : 0.4 }}>
        <SecondaryButton label="Kalıcı olarak sil" tone="danger" onPress={confirmed ? erase : undefined} />
      </View>
    </Page>
  );
}
