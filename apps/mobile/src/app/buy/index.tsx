import { router } from 'expo-router';
import { KeyboardAvoidingView, Platform, Text, View } from 'react-native';

import { Card } from '@/components/group';
import { Divider } from '@/components/divider';
import { MenuRow } from '@/components/menu-row';
import { Page } from '@/components/page';
import { PrimaryButton } from '@/components/primary-button';
import { TextAction } from '@/components/text-action';
import { TextField } from '@/components/text-field';
import { TopBar } from '@/components/top-bar';
import { parseAmount } from '@/domain/money';
import { useBuyDraft } from '@/features/buy/store';
import { type, useTheme } from '@/theme';

const INSTALLMENTS = [null, 3, 6, 9, 12];

/** BUY-01 — Alsam mı? */
export default function Buy() {
  const { colors } = useTheme();
  const b = useBuyDraft();
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Page
        footer={
          <View style={{ gap: 12 }}>
            <PrimaryButton label="Analiz et" onPress={() => router.push('/buy/result')} disabled={!b.item.trim() || !parseAmount(b.price)} />
            <Text style={[type.meta, { color: colors.textSecondary, textAlign: 'center' }]}>Hesaplar telefonunda yapılır</Text>
          </View>
        }>
        <TopBar title="Alsam mı?" right={<TextAction label="Geçmiş" onPress={() => router.push('/buy/history')} />} />
        <Text style={[type.rowTitle, { color: colors.textSecondary }]}>Almadan önce sor: bütçene ve hedeflerine etkisini birlikte görelim.</Text>
        <TextField label="Ne almak istiyorsun?" value={b.item} onChangeText={(item) => b.set({ item })} placeholder="AirPods Pro" />
        <TextField label="Fiyat" value={b.price} onChangeText={(price) => b.set({ price })} keyboardType="decimal-pad" suffix="₺" placeholder="0" />
        <Card>
          <MenuRow
            icon="kart"
            title="Ödeme"
            value={b.installments ? `${b.installments} taksit` : 'Peşin'}
            onPress={() => b.set({ installments: INSTALLMENTS[(INSTALLMENTS.indexOf(b.installments) + 1) % INSTALLMENTS.length] })}
          />
          <Divider />
          <MenuRow icon="takvim" title="Ne zaman" value={b.when === 'now' ? 'Bu ay' : 'Gelecek ay'} onPress={() => b.set({ when: b.when === 'now' ? 'next' : 'now' })} />
        </Card>
        <View style={{ height: 120 }} />
      </Page>
    </KeyboardAvoidingView>
  );
}
