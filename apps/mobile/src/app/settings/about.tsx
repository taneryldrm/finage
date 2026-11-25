import * as Application from 'expo-application';
import Constants from 'expo-constants';
import { router, type Href } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Linking, Pressable, Text, View } from 'react-native';

import { Card } from '@/components/group';
import { Divider } from '@/components/divider';
import { Logo } from '@/components/logo';
import { MenuRow } from '@/components/menu-row';
import { Page } from '@/components/page';
import { TopBar } from '@/components/top-bar';
import { SUPPORT_EMAIL, WEB_BASE_URL, legalUrls } from '@/lib/config';
import { type, useTheme } from '@/theme';

const SUPPORT = SUPPORT_EMAIL;

/** SET-10 — Hakkında ve yasal. */
export default function About() {
  const { colors } = useTheme();
  const open = (url: string) => () => WebBrowser.openBrowserAsync(url);
  return (
    <Page>
      <TopBar title="Hakkında" />
      <View style={{ alignItems: 'center', gap: 6, paddingTop: 20, paddingBottom: 10 }}>
        {/* Debug builds only: long-press loads the store-screenshot demo data (src/app/dev/store-demo.tsx). */}
        <Pressable disabled={!__DEV__} onLongPress={__DEV__ ? () => router.push('/dev/store-demo' as Href) : undefined} delayLongPress={800}>
          <Logo size={30} />
        </Pressable>
        <Text style={[type.note, { color: colors.textSecondary }]}>
          Sürüm {Application.nativeApplicationVersion ?? Constants.expoConfig?.version} ({Application.nativeBuildVersion ?? '–'})
        </Text>
      </View>
      <Card>
        <MenuRow icon="belge" title="KVKK aydınlatma metni" onPress={open(legalUrls.kvkk)} />
        <Divider />
        <MenuRow icon="kilit" title="Gizlilik politikası" onPress={open(legalUrls.privacy)} />
        <Divider />
        <MenuRow icon="belge" title="Kullanım koşulları" onPress={open(legalUrls.terms)} />
        <Divider />
        <MenuRow icon="belge" title="Abonelik koşulları" onPress={open(`${WEB_BASE_URL}/abonelik-kosullari`)} />
        <Divider />
        <MenuRow icon="bilgi" title="Açık kaynak lisansları" onPress={open(`${WEB_BASE_URL}/lisanslar`)} />
      </Card>
      <Card>
        <MenuRow icon="kalem" title="İletişim" value={SUPPORT} onPress={() => Linking.openURL(`mailto:${SUPPORT}`)} />
      </Card>
      <View style={{ height: 200 }} />
      <Text style={[type.meta, { color: colors.textSecondary, textAlign: 'center' }]}>Finage yatırım danışmanlığı değildir. © 2026 Finage</Text>
    </Page>
  );
}
