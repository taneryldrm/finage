import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';

import { Chip } from '@/components/chip';
import { DayPickerSheet } from '@/components/day-picker-sheet';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { SectionLabel } from '@/components/section-label';
import { StepHeader } from '@/components/step-header';
import { CUSTOM_RECURRING, dayOfMonthLabel, RECURRING_GROUPS, type RecurringPreset } from '@/features/onboarding/presets';
import { FooterPill, SetupRow } from '@/features/onboarding/setup-row';
import { useOnboarding, type SetupRecurring } from '@/features/onboarding/store';
import { uuidv7 } from '@/lib/id';
import { useKeyboardVisible } from '@/lib/use-keyboard';
import { fonts, type, useTheme } from '@/theme';

/** ONB-SETUP-2 — Düzenli gelir ve giderler: dokun, tutarı yaz. */
export default function Recurring() {
  const { colors } = useTheme();
  const rows = useOnboarding((s) => s.recurring);
  const payday = useOnboarding((s) => s.payday);
  const salarySuggested = useOnboarding((s) => s.salarySuggested);
  const set = useOnboarding((s) => s.set);
  const [pickingDay, setPickingDay] = useState<string | null>(null);
  const [lastAdded, setLastAdded] = useState<string | null>(null);
  const next = () => router.push('/onboarding/first-entry');
  const keyboard = useKeyboardVisible();

  const defaultDay = (p: Pick<RecurringPreset, 'day'>) => (p.day === 'payday' ? (payday && payday > 0 ? payday : 1) : (p.day ?? new Date().getDate()));
  const row = (p: Omit<RecurringPreset, 'key'> & { key: string | null }): SetupRecurring => ({
    id: uuidv7(),
    presetKey: p.key,
    name: p.name,
    kind: p.kind,
    categoryKey: p.categoryKey,
    serviceKey: p.serviceKey ?? null,
    amount: '',
    day: defaultDay(p),
    variable: !!p.variable,
  });

  // Someone with a regular payday almost certainly wants their salary here: pre-add it once, empty.
  useEffect(() => {
    if (salarySuggested) return;
    const salary = RECURRING_GROUPS[0].items[0];
    const s = useOnboarding.getState();
    s.set({ salarySuggested: true, recurring: payday && payday > 0 && !s.recurring.length ? [row(salary)] : s.recurring });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const patch = (id: string, p: Partial<SetupRecurring>) => set({ recurring: rows.map((r) => (r.id === id ? { ...r, ...p } : r)) });
  const toggle = (p: RecurringPreset) => {
    const existing = rows.find((r) => r.presetKey === p.key);
    if (existing) return set({ recurring: rows.filter((r) => r !== existing) });
    const r = row(p);
    setLastAdded(r.id);
    set({ recurring: [...rows, r] });
  };
  const addCustom = () => {
    const r = row({ ...CUSTOM_RECURRING, key: null });
    setLastAdded(r.id);
    set({ recurring: [...rows, r] });
  };
  const selected = new Set(rows.map((r) => r.presetKey));

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <Screen style={{ gap: 16 }}>
        <StepHeader progress={1} onSkip={next} />
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 14, paddingBottom: 8 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={{ height: 8 }} />
          <Text style={{ fontFamily: fonts.semibold, fontSize: 20, letterSpacing: -0.2, color: colors.textPrimary }}>Her ay neler düzenli?</Text>
          <Text style={[type.rowTitle, { color: colors.textSecondary }]}>Olanlara dokun, tutarı yaz. Faturalar gibi değişenlerde tutarı ödeyince girersin.</Text>

          {rows.map((r) => (
            <SetupRow
              key={r.id}
              icon={r.kind === 'income' ? 'nakit' : r.serviceKey ? 'abonelik' : 'tekrar'}
              name={r.name}
              onNameChange={r.presetKey ? undefined : (v) => patch(r.id, { name: v })}
              namePlaceholder="Ne için? (örn. Kreş)"
              caption={r.variable ? 'Tutar her ay değişir · ödeyince girersin' : undefined}
              amount={r.amount}
              amountPlaceholder={r.variable ? 'Tahmini' : undefined}
              onAmountChange={(v) => patch(r.id, { amount: v })}
              autoFocusAmount={r.id === lastAdded && !!r.name}
              onRemove={() => set({ recurring: rows.filter((x) => x.id !== r.id) })}
              footer={
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  <FooterPill label={`Her ay · ${dayOfMonthLabel(r.day)}`} active={pickingDay === r.id} onPress={() => setPickingDay(r.id)} />
                  {r.serviceKey ? null : (
                    <FooterPill
                      icon={r.variable ? 'tik' : 'tekrar'}
                      label={r.variable ? 'Tutar değişken' : 'Tutar sabit'}
                      active={r.variable}
                      onPress={() => patch(r.id, { variable: !r.variable })}
                    />
                  )}
                </View>
              }
            />
          ))}

          {RECURRING_GROUPS.map((g) => (
            <View key={g.title} style={{ gap: 10 }}>
              <SectionLabel>{g.title}</SectionLabel>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {g.items.map((p) => (
                  <Chip key={p.key} label={p.name} selected={selected.has(p.key)} onPress={() => toggle(p)} />
                ))}
                {g.title === 'Diğer' ? <Chip label="+ Başka bir şey" onPress={addCustom} /> : null}
              </View>
            </View>
          ))}
        </ScrollView>
        {/* While typing, the button sits right above the keyboard: it first closes the keyboard, so the next field can be filled. */}
        <PrimaryButton label={keyboard ? 'Tamam' : 'Devam'} onPress={keyboard ? Keyboard.dismiss : next} />
        <DayPickerSheet
          visible={pickingDay !== null}
          title={rows.find((r) => r.id === pickingDay)?.name || 'Hangi gün?'}
          hint={rows.find((r) => r.id === pickingDay)?.variable ? 'Tam gün belli değilse yaklaşık bir gün seç; o gün hatırlatırız.' : 'Her ay bu gün hatırlatırız.'}
          value={rows.find((r) => r.id === pickingDay)?.day ?? null}
          onChange={(dd) => pickingDay && patch(pickingDay, { day: dd })}
          onClose={() => setPickingDay(null)}
        />
      </Screen>
    </KeyboardAvoidingView>
  );
}
