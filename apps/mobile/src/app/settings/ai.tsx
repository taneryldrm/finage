import { eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import * as WebBrowser from 'expo-web-browser';
import { Text, View } from 'react-native';

import { Card, Group } from '@/components/group';
import { Divider } from '@/components/divider';
import { MenuRow } from '@/components/menu-row';
import { Page } from '@/components/page';
import { SwitchRow } from '@/components/switch';
import { TopBar } from '@/components/top-bar';
import { useDb } from '@/db/provider';
import { profile } from '@/db/schema';
import { useSetting } from '@/features/settings/use-setting';
import { legalUrls } from '@/lib/config';
import { fonts, type, useTheme } from '@/theme';

const SAMPLE = `{
  "task": "categorize",
  "text": "dün akşam yemeksepeti 380",
  "categories": ["Market","Yeme-İçme",…],
  "currency": "TRY"
}`;

/** SET-07 — AI ve gizlilik. */
export default function AiPrivacy() {
  const { colors } = useTheme();
  const d = useDb();
  const { data: me } = useLiveQuery(d.select().from(profile).where(eq(profile.id, 'me')));
  const [p, setP] = useSetting('privacy');
  const ai = me[0]?.aiConsent ?? false;
  const setAi = async (v: boolean) => {
    await d.update(profile).set({ aiConsent: v, aiConsentAt: v ? new Date().toISOString() : null }).where(eq(profile.id, 'me'));
  };
  return (
    <Page>
      <TopBar title="AI ve gizlilik" />
      <Card>
        <SwitchRow title="AI özellikleri" subtitle="Yazarak kayıt, fiş, Koç, Sor, Alsam mı?" value={ai} onChange={setAi} />
        <Divider />
        <SwitchRow title="Anonim kullanım verisi" subtitle="Tutar ve içerik içermez" value={p.analytics} onChange={(v) => setP({ ...p, analytics: v })} />
        <Divider />
        <SwitchRow title="Çökme raporları" subtitle="Hata gidermek için, maskelenmiş" value={p.crash} onChange={(v) => setP({ ...p, crash: v })} />
      </Card>
      <Group title="AI'a ne gidiyor?">
        {[
          <View key="x" style={{ gap: 10, paddingVertical: 14, paddingHorizontal: 16 }}>
            <Text style={[type.note, { color: colors.textPrimary }]}>
              Yalnızca o işlem için gereken anonim özet. Adın, kart numaran, notların ve kişi adların gönderilmez; gönderilen özet saklanmaz.
            </Text>
            <Text style={[type.group, { color: colors.textSecondary }]}>ÖRNEK İSTEK</Text>
            <View style={{ padding: 12, borderRadius: 8, backgroundColor: colors.canvas }}>
              <Text style={{ fontFamily: fonts.regular, fontSize: 12, color: colors.textSecondary }}>{SAMPLE}</Text>
            </View>
          </View>,
        ]}
      </Group>
      <Card>
        <MenuRow icon="isilti" title="Bu ay AI kullanımı" value="0 istek" chevron={false} />
        <Divider />
        <MenuRow icon="belge" title="KVKK aydınlatma metni" onPress={() => WebBrowser.openBrowserAsync(legalUrls.kvkk)} />
      </Card>
    </Page>
  );
}
