import { count, eq, isNotNull, isNull } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import Constants from 'expo-constants';
import { router, type Href } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CapsuleBar } from '@/components/capsule-bar';
import { Group } from '@/components/group';
import { MenuRow } from '@/components/menu-row';
import { useDb } from '@/db/provider';
import { categories, profile, recurringRules, transactions, wallets } from '@/db/schema';
import { usePremium } from '@/features/premium/store';
import { WEB_BASE_URL } from '@/lib/config';
import { type, useTheme } from '@/theme';
import * as WebBrowser from 'expo-web-browser';

/** SET-01 — Ayarlar. */
export default function Settings() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const d = useDb();
  const { data: me } = useLiveQuery(d.select().from(profile).where(eq(profile.id, 'me')));
  const { data: cats } = useLiveQuery(d.select({ n: count() }).from(categories).where(eq(categories.isHidden, false)));
  const { data: wals } = useLiveQuery(d.select({ n: count() }).from(wallets).where(isNull(wallets.archivedAt)));
  const { data: rules } = useLiveQuery(d.select({ n: count() }).from(recurringRules).where(isNull(recurringRules.deletedAt)));
  const { data: del } = useLiveQuery(d.select({ n: count() }).from(transactions).where(isNotNull(transactions.deletedAt)));
  const premium = usePremium();
  const name = me[0]?.displayName ?? 'Finage';
  const go = (href: string) => () => router.push(href as Href);

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 16, paddingHorizontal: 16, paddingBottom: 120, gap: 20 }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 14,
            paddingHorizontal: 16,
            paddingVertical: 14,
            borderRadius: 12,
            backgroundColor: colors.surface,
            boxShadow: '0px 1px 2px rgba(0,0,0,0.05)',
          }}>
          <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.textPrimary, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={[type.screenTitle, { color: colors.textInverse }]}>{name.charAt(0).toLocaleUpperCase('tr-TR')}</Text>
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[type.screenTitle, { color: colors.textPrimary }]}>{name}</Text>
            <Text style={[type.meta, { color: colors.textSecondary }]}>Hesapsız · veriler bu telefonda</Text>
          </View>
          {premium.plan !== 'free' ? (
            <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 9999, backgroundColor: colors.textPrimary }}>
              <Text style={[type.meta, { color: colors.textInverse }]}>Premium</Text>
            </View>
          ) : null}
        </View>
        <Group title="Genel">
          {[
            <MenuRow key="1" icon="ayarlar" title="Tercihler" onPress={go('/settings/preferences')} />,
            <MenuRow key="2" icon="kategori" title="Kategoriler" value={String(cats[0]?.n ?? 0)} onPress={go('/categories')} />,
            <MenuRow key="3" icon="cuzdan" title="Cüzdanlar" value={String(wals[0]?.n ?? 0)} onPress={go('/wallets')} />,
            <MenuRow key="4" icon="tekrar" title="Tekrarlayanlar" value={String(rules[0]?.n ?? 0)} onPress={go('/recurring')} />,
          ]}
        </Group>
        <Group title="Bildirim ve güvenlik">
          {[
            <MenuRow key="1" icon="zil" title="Bildirimler" onPress={go('/settings/notifications')} />,
            <MenuRow key="2" icon="kilit" title="Güvenlik" onPress={go('/settings/security')} />,
          ]}
        </Group>
        <Group title="Veri">
          {[
            <MenuRow key="1" icon="bulut" title="Yedekleme" onPress={go('/settings/backup')} />,
            <MenuRow key="2" icon="indir" title="Dışa aktar" onPress={go('/settings/export')} />,
            <MenuRow key="3" icon="cop" title="Son silinenler" value={del[0]?.n ? String(del[0].n) : undefined} onPress={go('/deleted')} />,
            <MenuRow key="4" icon="uyari" title="Tüm verileri sil" danger onPress={go('/settings/erase')} />,
          ]}
        </Group>
        <Group title="AI ve Premium">
          {[
            <MenuRow key="1" icon="isilti" title="AI ve gizlilik" value={me[0]?.aiConsent ? 'Açık' : 'Kapalı'} onPress={go('/settings/ai')} />,
            <MenuRow key="2" icon="yildiz" title="Premium" value={premium.plan === 'free' ? 'Ücretsiz plan' : premium.plan === 'trial' ? 'Deneme' : premium.product === 'monthly' ? 'Aylık' : 'Yıllık'} onPress={go(premium.plan === 'free' ? '/premium' : '/premium/status')} />,
          ]}
        </Group>
        <Group title="Destek">
          {[
            <MenuRow key="1" icon="sohbet" title="Geri bildirim gönder" onPress={go('/settings/feedback')} />,
            <MenuRow key="2" icon="soru" title="Yardım" onPress={() => WebBrowser.openBrowserAsync(`${WEB_BASE_URL}/yardim`)} />,
            <MenuRow key="3" icon="bilgi" title="Hakkında ve yasal" value={Constants.expoConfig?.version} onPress={go('/settings/about')} />,
          ]}
        </Group>
      </ScrollView>
      <CapsuleBar active="settings" />
    </View>
  );
}
