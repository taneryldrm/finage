import { useEffect } from 'react';

import { refreshAiQuota, useAiQuota, type QuotaKind } from '@/lib/ai';
import { Linking, Platform, Text, View } from 'react-native';

import { Card, Group } from '@/components/group';
import { Divider } from '@/components/divider';
import { Hero } from '@/components/hero';
import { MenuRow } from '@/components/menu-row';
import { Page } from '@/components/page';
import { SecondaryButton } from '@/components/secondary-button';
import { TopBar } from '@/components/top-bar';
import { MONTHS } from '@/domain/period';
import { usePremium } from '@/features/premium/store';
import { type, useTheme } from '@/theme';

const fmt = (iso: string | null) => (iso ? `${new Date(iso).getDate()} ${MONTHS[new Date(iso).getMonth()].slice(0, 3)} ${new Date(iso).getFullYear()}` : '—');

/** PAY-04 — Abonelik durumu. */
const usageText = (q?: { used: number; limit: number }) => (q ? `${q.used}/${q.limit}` : '—');

export default function PremiumStatus() {
  const quotas = useAiQuota((x) => x.quotas);
  const usage = (k: QuotaKind) => usageText(quotas[k]);
  useEffect(() => {
    refreshAiQuota();
  }, []);
  const { colors } = useTheme();
  const p = usePremium();
  const store = Platform.OS === 'ios' ? 'App Store' : 'Google Play';
  const daysLeft = p.trialEndsAt ? Math.max(0, Math.ceil((new Date(p.trialEndsAt).getTime() - Date.now()) / 86400000)) : null;
  const now = new Date();
  return (
    <Page>
      <TopBar title="Premium" />
      <Hero value={p.product === 'monthly' ? 9999 : 79999} label={p.product === 'monthly' ? 'Aylık plan' : 'Yıllık plan'} strong={daysLeft !== null ? `deneme ${daysLeft} gün kaldı` : undefined} />
      <Card>
        <MenuRow icon="kart" title="Plan" value={p.product === 'monthly' ? 'Aylık' : 'Yıllık'} chevron={false} />
        <Divider />
        <MenuRow icon="takvim" title="Deneme bitişi" value={fmt(p.trialEndsAt)} chevron={false} />
        <Divider />
        <MenuRow icon="tekrar" title="Yenileme" value={fmt(p.renewsAt)} chevron={false} />
      </Card>
      <Group title="Bu ay kullanım" count={MONTHS[now.getMonth()]}>
        {[
          <MenuRow key="1" icon="kalem" title="Yazarak kayıt" value={usage("nl")} chevron={false} />,
          <MenuRow key="2" icon="kamera" title="Fiş tarama" value={usage("receipt")} chevron={false} />,
          <MenuRow key="3" icon="sohbet" title="Finage'a Sor" value={usage("ask")} chevron={false} />,
          <MenuRow key="4" icon="alsammi" title="Alsam mı?" value={usage("buy")} chevron={false} />,
        ]}
      </Group>
      <View style={{ flexDirection: 'row' }}>
        <SecondaryButton
          label="Aboneliği yönet"
          onPress={() => Linking.openURL(Platform.OS === 'ios' ? 'https://apps.apple.com/account/subscriptions' : 'https://play.google.com/store/account/subscriptions')}
        />
      </View>
      <Text style={[type.meta, { color: colors.textSecondary }]}>Abonelik {store} hesabına bağlıdır. İptal ve iade {store} üzerinden yapılır.</Text>
    </Page>
  );
}
