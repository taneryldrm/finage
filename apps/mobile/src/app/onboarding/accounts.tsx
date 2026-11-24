import { router } from 'expo-router';
import { useState } from 'react';
import { Keyboard, KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';

import { Chip } from '@/components/chip';
import { DayPickerSheet } from '@/components/day-picker-sheet';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { SectionLabel } from '@/components/section-label';
import { StepHeader } from '@/components/step-header';
import { BANKS, CARDS, dayOfMonthLabel } from '@/features/onboarding/presets';
import { FooterAmount, FooterPill, SetupRow } from '@/features/onboarding/setup-row';
import { CASH_ACCOUNT_ID, useOnboarding, type SetupAccount } from '@/features/onboarding/store';
import { uuidv7 } from '@/lib/id';
import { useKeyboardVisible } from '@/lib/use-keyboard';
import { fonts, type, useTheme } from '@/theme';

const OTHER = 'Diğer';

/** ONB-SETUP-1 — Hesapların: nakit, banka ve kart bakiyeleri tek ekranda. */
export default function Accounts() {
  const { colors } = useTheme();
  const accounts = useOnboarding((s) => s.accounts);
  const set = useOnboarding((s) => s.set);
  const [pickingDue, setPickingDue] = useState<string | null>(null);
  const [lastAdded, setLastAdded] = useState<string | null>(null);
  const next = () => router.push('/onboarding/recurring');
  const keyboard = useKeyboardVisible();

  const patch = (id: string, p: Partial<SetupAccount>) => set({ accounts: accounts.map((a) => (a.id === id ? { ...a, ...p } : a)) });
  const remove = (id: string) => set({ accounts: accounts.filter((a) => a.id !== id) });
  const add = (type: 'bank' | 'credit_card', name: string) => {
    const id = uuidv7();
    setLastAdded(id);
    set({ accounts: [...accounts, { id, type, name: name === OTHER ? '' : name, amount: '', dueDay: null, limit: '', available: '' }] });
  };

  const used = new Set(accounts.map((a) => a.name));
  const banks = accounts.filter((a) => a.type === 'bank');
  const cards = accounts.filter((a) => a.type === 'credit_card');
  const cash = accounts.find((a) => a.id === CASH_ACCOUNT_ID)!;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <Screen style={{ gap: 16 }}>
        <StepHeader progress={0.8} onSkip={next} />
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 14, paddingBottom: 8 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={{ height: 8 }} />
          <Text style={{ fontFamily: fonts.semibold, fontSize: 20, letterSpacing: -0.2, color: colors.textPrimary }}>Paran nerede duruyor?</Text>
          <Text style={[type.rowTitle, { color: colors.textSecondary }]}>Hesaplarına dokun, yaklaşık bakiyeyi yaz. Kuruşu kuruşuna olmasa da olur, sonra düzeltebilirsin.</Text>

          <SetupRow icon="nakit" name="Nakit" caption="Cebindeki para" amount={cash.amount} onAmountChange={(v) => patch(cash.id, { amount: v })} />

          <SectionLabel>Banka hesapları</SectionLabel>
          {banks.map((a) => (
            <SetupRow
              key={a.id}
              icon="banka"
              name={a.name}
              onNameChange={a.name && BANKS.includes(a.name) ? undefined : (v) => patch(a.id, { name: v })}
              namePlaceholder="Hesap adı"
              caption="Bakiye"
              amount={a.amount}
              onAmountChange={(v) => patch(a.id, { amount: v })}
              autoFocusAmount={a.id === lastAdded && !!a.name}
              onRemove={() => remove(a.id)}
            />
          ))}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {[...BANKS.filter((b) => !used.has(b)), OTHER].map((b) => (
              <Chip key={b} label={`+ ${b}`} onPress={() => add('bank', b)} />
            ))}
          </View>

          <SectionLabel>Kredi kartları</SectionLabel>
          {cards.map((a) => (
            <SetupRow
              key={a.id}
              icon="kart"
              name={a.name}
              onNameChange={a.name && CARDS.includes(a.name) ? undefined : (v) => patch(a.id, { name: v })}
              namePlaceholder="Kart adı"
              caption="Güncel borç"
              amount={a.amount}
              onAmountChange={(v) => patch(a.id, { amount: v })}
              autoFocusAmount={a.id === lastAdded && !!a.name}
              onRemove={() => remove(a.id)}
              footer={
                <View style={{ gap: 10 }}>
                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <FooterAmount label="Kart limiti" value={a.limit} onChange={(v) => patch(a.id, { limit: v })} />
                    <FooterAmount label="Kullanılabilir limit" value={a.available} onChange={(v) => patch(a.id, { available: v })} />
                  </View>
                  <FooterPill
                    label={a.dueDay ? `Son ödeme: ${dayOfMonthLabel(a.dueDay)}` : 'Son ödeme günü (isteğe bağlı)'}
                    active={pickingDue === a.id}
                    onPress={() => setPickingDue(a.id)}
                  />
                </View>
              }
            />
          ))}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {[...CARDS.filter((c) => !used.has(c)), OTHER].map((c) => (
              <Chip key={c} label={`+ ${c}`} onPress={() => add('credit_card', c)} />
            ))}
          </View>
        </ScrollView>
        {/* While typing, the button sits right above the keyboard: it first closes the keyboard, so the next field can be filled. */}
        <PrimaryButton label={keyboard ? 'Tamam' : 'Devam'} onPress={keyboard ? Keyboard.dismiss : next} />
        <DayPickerSheet
          visible={pickingDue !== null}
          title="Son ödeme günü"
          hint="Kart borcunu bu günden önce hatırlatırız."
          value={accounts.find((a) => a.id === pickingDue)?.dueDay ?? null}
          onChange={(dd) => pickingDue && patch(pickingDue, { dueDay: dd })}
          onClear={() => pickingDue && patch(pickingDue, { dueDay: null })}
          onClose={() => setPickingDue(null)}
        />
      </Screen>
    </KeyboardAvoidingView>
  );
}
