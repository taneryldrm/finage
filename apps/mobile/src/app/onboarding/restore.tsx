import { File } from 'expo-file-system';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Text, View } from 'react-native';

import { Divider } from '@/components/divider';
import type { IconName } from '@/components/icon';
import { MenuRow } from '@/components/menu-row';
import { PrimaryButton } from '@/components/primary-button';
import { SecondaryButton } from '@/components/secondary-button';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { TopBar } from '@/components/top-bar';
import { longLocal } from '@/features/debts/labels';
import { listLocalBackups, openBackup, restoreBackup, stageBackup, type BackupInfo } from '@/platform/backup';
import { type, useTheme } from '@/theme';

const CLOUD = Platform.OS === 'ios' ? 'iCloud' : 'Google Drive';

/** Formats input as XXXX-XXXX-XXXX-XXXX-XXXX-XXXX (24 chars, docs/06 §3.1). */
const formatCode = (raw: string) =>
  raw
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 24)
    .replace(/(.{4})(?=.)/g, '$1-');

/** ONB-11 — Yedekten geri yükle: pick the .finage file (Drive / Files), unlock it with the recovery code, replace local data. */
export default function Restore() {
  const { colors } = useTheme();
  const [code, setCode] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [info, setInfo] = useState<BackupInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async (picked: File) => {
    const staged = stageBackup(picked);
    setFile(staged);
    const o = await openBackup(staged);
    if (o.ok) setInfo(o.info);
    else if (o.reason === 'not_backup') setError('Bu bir Finage yedeği değil.');
    else setInfo(null);
  };
  const pick = async () => {
    setError(null);
    const r = await File.pickFileAsync();
    if (!r.canceled && r.result) await load(r.result);
  };
  // A backup restored by the phone's own backup (Google / iCloud) lands in the documents folder: offer it directly.
  const [found, setFound] = useState(false);
  useEffect(() => {
    const local = listLocalBackups()[0];
    if (local) {
      setFound(true);
      load(local);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const restore = async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    const o = await openBackup(file, code || undefined);
    if (!o.ok) {
      setBusy(false);
      setError(o.reason === 'not_backup' ? 'Bu bir Finage yedeği değil.' : o.reason === 'need_code' ? 'Kurtarma kodunu gir.' : 'Kurtarma kodu bu yedeği açmıyor.');
      return;
    }
    try {
      await restoreBackup(file, o.code);
      router.dismissAll();
      router.replace('/');
    } catch {
      setError('Geri yükleme başarısız oldu; verilerin değişmedi.');
    } finally {
      setBusy(false);
    }
  };

  const row = (icon: IconName, title: string, value: string) => <MenuRow icon={icon} title={title} value={value} chevron={false} />;

  return (
    <Screen style={{ gap: 18 }}>
      <TopBar title="Geri yükle" />
      <Text style={[type.note, { color: colors.textSecondary }]}>
        {CLOUD} veya Dosyalar&apos;a kaydettiğin .finage yedeğini seç. Geri yükleme bu telefondaki kayıtların yerine geçer.
      </Text>
      {found && info ? <Text style={[type.rowAmount, { color: colors.textPrimary }]}>Bu telefonda yedek bulundu</Text> : null}
      <SecondaryButton label={file ? 'Başka dosya seç' : 'Yedek dosyası seç'} onPress={pick} />
      {info ? (
        <View style={{ borderRadius: 12, overflow: 'hidden', backgroundColor: colors.surface, boxShadow: '0px 1px 2px rgba(0,0,0,0.05)' }}>
          {row('takvim', 'Son kayıt', info.lastEntry ? longLocal(info.lastEntry) : '—')}
          <Divider />
          {row('belge', 'İçerik', `${info.transactions.toLocaleString('tr-TR')} kayıt · ${info.wallets} cüzdan · ${info.goals} hedef`)}
          <Divider />
          {row('varliklar', 'Boyut', info.size ? `${(info.size / 1024 / 1024).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} MB` : '—')}
        </View>
      ) : null}
      {file && !info ? (
        <>
          <TextField
            label="Kurtarma kodu"
            value={code}
            onChangeText={(t) => setCode(formatCode(t))}
            placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX"
            placeholderTextColor={colors.track}
            autoCapitalize="characters"
            autoCorrect={false}
          />
          <Text style={[type.meta, { color: colors.textSecondary }]}>Yedeği aldığın telefonda Ayarlar → Yedekleme → Kurtarma kodu&apos;nda yazar.</Text>
        </>
      ) : null}
      {error ? <Text style={[type.note, { color: colors.brandStrong }]}>{error}</Text> : null}
      <View style={{ flex: 1 }} />
      <PrimaryButton label={busy ? 'Geri yükleniyor…' : 'Geri yükle'} onPress={restore} disabled={!file || busy || (!info && code.replace(/-/g, '').length < 24)} />
    </Screen>
  );
}
