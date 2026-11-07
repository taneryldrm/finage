import { useState } from 'react';
import { Platform, Text, View } from 'react-native';

import { Divider } from '@/components/divider';
import { Icon } from '@/components/icon';
import { MenuRow } from '@/components/menu-row';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { TopBar } from '@/components/top-bar';
import { type, useTheme } from '@/theme';

const CLOUD = Platform.OS === 'ios' ? 'iCloud' : 'Google Drive';
const KEYCHAIN = Platform.OS === 'ios' ? 'iCloud Anahtar Zinciri' : 'Google hesabın';

/** Formats input as XXXX-XXXX-XXXX-XXXX-XXXX-XXXX (24 chars, docs/06 §3.1). */
const formatCode = (raw: string) =>
  raw
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 24)
    .replace(/(.{4})(?=.)/g, '$1-');

/** ONB-11 — Yedekten geri yükle. Backup discovery/decryption is implemented in platform/backup. */
export default function Restore() {
  const { colors } = useTheme();
  const [code, setCode] = useState('');

  return (
    <Screen style={{ gap: 18 }}>
      <TopBar title="Geri yükle" />
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          paddingHorizontal: 16,
          paddingVertical: 14,
          borderRadius: 12,
          backgroundColor: colors.surface,
          boxShadow: '0px 1px 2px rgba(0,0,0,0.05)',
        }}>
        <Icon name="tik" size={20} color={colors.income} />
        <Text style={[type.rowAmount, { color: colors.textPrimary }]}>{CLOUD}&apos;da yedek bulundu</Text>
      </View>
      <View style={{ borderRadius: 12, overflow: 'hidden', backgroundColor: colors.surface, boxShadow: '0px 1px 2px rgba(0,0,0,0.05)' }}>
        <MenuRow icon="takvim" title="Tarih" value="6 Kas 2026 · 23:10" />
        <Divider />
        <MenuRow icon="belge" title="İçerik" value="1.248 kayıt · 4 cüzdan" />
        <Divider />
        <MenuRow icon="varliklar" title="Boyut" value="4,2 MB" />
      </View>
      <TextField
        label="Kurtarma kodu"
        value={code}
        onChangeText={(t) => setCode(formatCode(t))}
        placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX"
        placeholderTextColor={colors.track}
        autoCapitalize="characters"
        autoCorrect={false}
      />
      <Text style={[type.meta, { color: colors.textSecondary }]}>Bu cihazda {KEYCHAIN} açıksa kod gerekmez.</Text>
      <View style={{ flex: 1 }} />
      <PrimaryButton label="Geri yükle" onPress={() => {}} />
    </Screen>
  );
}
