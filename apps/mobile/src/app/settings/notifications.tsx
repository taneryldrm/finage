import * as Notifications from 'expo-notifications';
import { useEffect, useState } from 'react';
import { AppState, Linking, Text, View } from 'react-native';

import { Card } from '@/components/group';
import { Divider } from '@/components/divider';
import { MenuRow } from '@/components/menu-row';
import { Page } from '@/components/page';
import { SuggestionCard } from '@/components/suggestion-card';
import { SwitchRow } from '@/components/switch';
import { TopBar } from '@/components/top-bar';
import { notificationPermission, useNotifPermission } from '@/features/notifications/scheduler';
import { useSetting } from '@/features/settings/use-setting';
import { type, useTheme } from '@/theme';

/** SET-03 — Bildirimler. Notifications are scheduled locally (docs/06). */
const QUIET_PRESETS: [string, string][] = [
  ['22:00', '07:00'],
  ['23:00', '08:00'],
  ['00:00', '09:00'],
  ['00:00', '00:00'],
];

export default function NotificationsSettings() {
  const { colors } = useTheme();
  const [n, setN] = useSetting('notifications');
  const bump = useNotifPermission((x) => x.bump);
  const [perm, setPerm] = useState<'granted' | 'undetermined' | 'denied' | null>(null);
  // Re-check when coming back from the system Settings app.
  useEffect(() => {
    const check = () => notificationPermission().then((p) => {
      setPerm((prev) => {
        if (prev && prev !== 'granted' && p === 'granted') bump();
        return p;
      });
    });
    check();
    const sub = AppState.addEventListener('change', (s) => s === 'active' && check());
    return () => sub.remove();
  }, [bump]);
  const ask = async () => {
    if (perm === 'denied') return Linking.openSettings();
    const r = await Notifications.requestPermissionsAsync();
    setPerm(r.granted ? 'granted' : r.canAskAgain ? 'undetermined' : 'denied');
    if (r.granted) bump();
  };
  const rows: [keyof typeof n, string, string][] = [
    ['weekly', 'Haftalık özet', 'Pazartesi 09:00'],
    ['daily', 'Günlük hatırlatma', "O gün kayıt yoksa 21:00'de"],
    ['limits', 'Limit uyarıları', "%80 ve %100'de"],
    ['cardDue', 'Kart son ödeme', '2 gün önce'],
    ['subs', 'Abonelik yenileme', '2 gün önce'],
    ['recurring', 'Tekrarlayan ve taksit', 'Vade günü'],
    ['debts', 'Borç vadesi', '1 gün önce'],
  ];
  return (
    <Page>
      <TopBar title="Bildirimler" />
      {perm && perm !== 'granted' ? (
        <SuggestionCard
          text={perm === 'denied' ? 'Bildirim izni kapalı, bu yüzden aşağıdakiler gelmiyor. Telefonunun ayarlarından açabilirsin.' : 'Bildirim izni verilmedi, bu yüzden aşağıdakiler gelmiyor.'}
          primary={{ label: perm === 'denied' ? 'Ayarları aç' : 'İzin ver', onPress: ask }}
          onPress={ask}
        />
      ) : null}
      <Card>
        {rows.map(([k, title, sub], i) => (
          <View key={k}>
            {i > 0 && <Divider />}
            <SwitchRow title={title} subtitle={sub} value={n[k] as boolean} onChange={(v) => setN({ ...n, [k]: v })} />
          </View>
        ))}
      </Card>
      <Card>
        <MenuRow
          icon="zil"
          title="Sessiz saatler"
          value={n.quiet[0] === n.quiet[1] ? 'Kapalı' : `${n.quiet[0]} – ${n.quiet[1]}`}
          onPress={() => {
            // Tap cycles common windows; equal start/end means "off" (outsideQuiet treats it as no window).
            const i = QUIET_PRESETS.findIndex((q) => q[0] === n.quiet[0] && q[1] === n.quiet[1]);
            setN({ ...n, quiet: QUIET_PRESETS[(i + 1) % QUIET_PRESETS.length] });
          }}
        />
      </Card>
      <Text style={[type.meta, { color: colors.textSecondary }]}>Bildirimler telefonunda hazırlanır; verin hiçbir sunucuya gönderilmez.</Text>
    </Page>
  );
}
