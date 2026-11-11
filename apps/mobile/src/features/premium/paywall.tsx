import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { OptionRow } from '@/components/option-row';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { useToast } from '@/components/toast';
import { track } from '@/lib/analytics';
import { legalUrls } from '@/lib/config';
import { fonts, type, useTheme } from '@/theme';
import { loadOffers, purchase, purchasesEnabled, restore, useOffers, type PlanOffer } from './purchases';
import { PRICES, yearlyOffer } from './store';

const PERKS = [
  'Sınırsız yazarak ve fişle kayıt',
  'Haftalık özetin tamamı ve tüm öneriler',
  "Sınırsız Alsam mı? ve Finage'a Sor",
  'Finage ile limit ve hedef planı',
  'Gelişmiş raporlar ve enflasyon lensi',
];

const UNIT = { DAY: 'gün', WEEK: 'hafta', MONTH: 'ay', YEAR: 'yıl' } as const;
const introLabel = (i: NonNullable<PlanOffer['intro']>) => (i.periods === 1 ? `İlk ${UNIT[i.unit]}` : `İlk ${i.periods} ${UNIT[i.unit]}`);

/** Every price, trial and renewal line comes from the store product (docs/11 §4: price, period, auto-renew, cancel). */
function yearlyTexts(o: PlanOffer | null) {
  if (!o) return { ...yearlyOffer(), trialDays: 7 }; // store not reachable: show the planned offer, purchase is disabled
  const trial = o.trialDays ? `${o.trialDays} gün ücretsiz` : null;
  const value = o.intro?.price ?? o.price;
  const subtitle = [o.intro ? `${introLabel(o.intro)} · sonra ${o.price}` : o.perMonth ? `ayda ${o.perMonth}` : null, trial].filter(Boolean).join(' · ');
  const after = o.intro ? `${introLabel(o.intro).toLocaleLowerCase('tr-TR')} ${o.intro.price}, ardından yıllık ${o.price} olarak yenilenir.` : `yıllık ${o.price} olarak otomatik yenilenir.`;
  const legal = trial
    ? `${trial}; sonra ${after} Deneme bitmeden iptal edersen ücret alınmaz.`
    : `${after.charAt(0).toLocaleUpperCase('tr-TR')}${after.slice(1)} İstediğin zaman iptal edebilirsin.`;
  return { value, subtitle, legal, trialDays: o.trialDays };
}

type Props = {
  subtitle: string;
  /** Where the paywall was opened from, for the revenue funnel (docs/12 §9). */
  source: 'onboarding' | 'premium';
  onClose: () => void;
  /** Called after a successful purchase or restore. */
  onUnlocked: () => void;
};

/** PAY-01 — shared by the onboarding trial offer (ONB-10) and Premium (Ayarlar, kota, kilitli özellik). */
export function Paywall({ subtitle, source, onClose, onUnlocked }: Props) {
  const { colors } = useTheme();
  const toast = useToast((s) => s.show);
  const offers = useOffers();
  const [plan, setPlan] = useState<'yearly' | 'monthly'>('yearly');
  const [busy, setBusy] = useState<'buy' | 'restore' | null>(null);

  useEffect(() => track({ name: 'paywall_shown', props: { source } }), [source]);
  useEffect(() => {
    if (offers.status === 'idle' || offers.status === 'unavailable') loadOffers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const y = yearlyTexts(offers.yearly);
  const monthlyPrice = offers.monthly?.price ?? PRICES.monthly;
  const selected = plan === 'yearly' ? offers.yearly : offers.monthly;
  const ready = offers.status === 'ready' && !!selected;
  const loading = purchasesEnabled && (offers.status === 'loading' || offers.status === 'idle');

  const buy = async () => {
    if (!ready) {
      toast(purchasesEnabled ? 'Mağazaya ulaşılamadı. İnternet bağlantını kontrol edip tekrar dene.' : 'Satın alma, mağaza ürünleri yayına alınınca açılacak');
      if (purchasesEnabled) loadOffers();
      return;
    }
    setBusy('buy');
    const r = await purchase(selected);
    setBusy(null);
    if (r === 'ok') onUnlocked();
    else if (r === 'pending') toast('Ödemen onay bekliyor. Onaylanınca Premium kendiliğinden açılacak.');
    else if (r === 'error') toast('Satın alma tamamlanamadı, ücret alınmadı. Tekrar dener misin?');
  };

  const onRestore = async () => {
    setBusy('restore');
    const r = await restore();
    setBusy(null);
    if (r === 'restored') {
      toast('Aboneliğin geri yüklendi');
      onUnlocked();
    } else if (r === 'none') toast('Bu mağaza hesabında aktif bir abonelik bulunamadı');
    else if (r === 'unavailable') toast('Geri yükleme, mağaza ürünleri yayına alınınca açılacak');
    else toast('Geri yükleme başarısız oldu. İnternet bağlantını kontrol et.');
  };

  const cta = busy === 'buy' ? 'Bekleniyor…' : plan === 'yearly' && y.trialDays ? `${y.trialDays} gün ücretsiz dene` : 'Abone ol';

  return (
    <Screen style={{ gap: 14 }}>
      <View style={{ flexDirection: 'row' }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Kapat" hitSlop={12} onPress={onClose}>
          <Icon name="kapat" size={24} color={colors.textPrimary} />
        </Pressable>
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 14 }} showsVerticalScrollIndicator={false}>
        <View style={{ height: 6 }} />
        <Text style={{ fontFamily: fonts.semibold, fontSize: 28, letterSpacing: -0.68, color: colors.textPrimary }}>Finage Premium</Text>
        <Text style={[type.rowTitle, { color: colors.textSecondary }]}>{subtitle}</Text>
        <View style={{ backgroundColor: colors.surface, borderRadius: 12, padding: 16, gap: 14, boxShadow: '0px 1px 2px rgba(0,0,0,0.05)' }}>
          {PERKS.map((p) => (
            <View key={p} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Icon name="tik" size={18} color={colors.income} />
              <Text style={[type.rowTitle, { flex: 1, color: colors.textPrimary }]}>{p}</Text>
            </View>
          ))}
        </View>
        <Text style={[type.meta, { color: colors.textSecondary }]}>Kayıt, cüzdan, limit ve hedef takibi her zaman ücretsiz.</Text>
      </ScrollView>
      {loading ? <ActivityIndicator color={colors.textSecondary} /> : null}
      <View style={{ gap: 8 }}>
        <OptionRow title="Yıllık" subtitle={y.subtitle} value={y.value} selected={plan === 'yearly'} onPress={() => setPlan('yearly')} />
        <OptionRow title="Aylık" value={monthlyPrice} selected={plan === 'monthly'} onPress={() => setPlan('monthly')} />
      </View>
      <PrimaryButton label={cta} onPress={buy} disabled={busy !== null} />
      <Text style={[type.meta, { color: colors.textSecondary, textAlign: 'center' }]}>
        {plan === 'yearly' ? y.legal : `Her ay ${monthlyPrice} olarak otomatik yenilenir. İstediğin zaman iptal edebilirsin.`}
      </Text>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 16 }}>
        <Pressable hitSlop={8} onPress={onRestore} disabled={busy !== null}>
          <Text style={[type.note, { color: colors.textSecondary }]}>{busy === 'restore' ? 'Geri yükleniyor…' : 'Geri yükle'}</Text>
        </Pressable>
        <Pressable hitSlop={8} onPress={() => WebBrowser.openBrowserAsync(legalUrls.terms)}>
          <Text style={[type.note, { color: colors.textSecondary }]}>Koşullar</Text>
        </Pressable>
        <Pressable hitSlop={8} onPress={() => WebBrowser.openBrowserAsync(legalUrls.privacy)}>
          <Text style={[type.note, { color: colors.textSecondary }]}>Gizlilik</Text>
        </Pressable>
      </View>
    </Screen>
  );
}
