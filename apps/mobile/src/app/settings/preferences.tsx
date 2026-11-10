import { eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { requestPinWidget } from 'react-native-android-widget';

import { DayGrid } from '@/components/day-grid';
import { Card } from '@/components/group';
import { Divider } from '@/components/divider';
import { MenuRow } from '@/components/menu-row';
import { Page } from '@/components/page';
import { SwitchRow } from '@/components/switch';
import { TopBar } from '@/components/top-bar';
import { useDb } from '@/db/provider';
import { profile } from '@/db/schema';
import { askText } from '@/features/prompt/store';
import { rekeyPeriods } from '@/features/transactions/service';
import { useSetting } from '@/features/settings/use-setting';
import { useToast } from '@/components/toast';
import { WIDGET_NAME } from '@/widget/quick-add-widget';
import { type, useTheme } from '@/theme';

const THEME_LABEL = { system: 'Sistem', light: 'Açık', dark: 'Koyu' } as const;

/** SET-02 — Tercihler. */
export default function Preferences() {
  const { colors } = useTheme();
  const d = useDb();
  const { data: me } = useLiveQuery(d.select().from(profile).where(eq(profile.id, 'me')));
  const p = me[0];
  const [theme, setTheme] = useSetting('theme');
  const [haptics, setHaptics] = useSetting('haptics');
  const [picking, setPicking] = useState<'payday' | 'start' | null>(null);
  const update = async (patch: Partial<typeof profile.$inferInsert>) => {
    await d.update(profile).set({ ...patch, updatedAt: new Date().toISOString() }).where(eq(profile.id, 'me'));
  };
  if (!p) return null;
  return (
    <Page>
      <TopBar title="Tercihler" />
      <Card>
        <MenuRow icon="kisi" title="Adın" value={p.displayName ?? 'Ekle'} onPress={() => askText({ title: 'Adın', initial: p.displayName ?? '', onSubmit: (v) => update({ displayName: v }) })} />
        <Divider />
        <MenuRow icon="doviz" title="Ana para birimi" value={p.baseCurrency} chevron={false} />
        <Divider />
        <MenuRow icon="takvim" title="Maaş günü" value={p.payday ? String(p.payday) : 'Yok'} onPress={() => setPicking(picking === 'payday' ? null : 'payday')} />
        <Divider />
        <MenuRow icon="takvim" title="Ay başlangıç günü" value={String(p.monthStartDay)} onPress={() => setPicking(picking === 'start' ? null : 'start')} />
        <Divider />
        <MenuRow icon="ayarlar" title="Tema" value={THEME_LABEL[theme]} onPress={() => setTheme(theme === 'system' ? 'light' : theme === 'light' ? 'dark' : 'system')} />
      </Card>
      {picking ? (
        <DayGrid
          value={picking === 'payday' ? p.payday : p.monthStartDay}
          onChange={(v) => {
            update(picking === 'payday' ? { payday: v } : { monthStartDay: v }).then(() => (picking === 'start' ? rekeyPeriods(d, v) : 0));
            setPicking(null);
          }}
        />
      ) : null}
      {Platform.OS === 'android' ? (
        <Card>
          <MenuRow
            icon="flas"
            title="Ana ekrana widget ekle"
            value="Sesle · Gider · Gelir"
            onPress={async () => {
              // Some launchers (Xiaomi HyperOS/MIUI) accept the pin request but never place the widget,
              // so always show the manual way as well.
              await requestPinWidget({ widgetName: WIDGET_NAME }).catch(() => false);
              useToast.getState().show('Eklenmediyse: ana ekranda boş bir yere basılı tut → Widget\'lar → "Finage" ara → sürükle');
            }}
          />
        </Card>
      ) : null}
      <Card>
        <SwitchRow title="Titreşim" subtitle="Kayıt ve onaylarda hafif titreşim" value={haptics} onChange={setHaptics} />
      </Card>
      <Text style={[type.meta, { color: colors.textSecondary }]}>
        Ay başlangıç günü; limitlerin, raporların ve &quot;kalan&quot; tutarın hangi günden itibaren hesaplanacağını belirler.
      </Text>
      <View />
    </Page>
  );
}
