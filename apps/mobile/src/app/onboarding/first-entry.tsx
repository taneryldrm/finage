import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';

import { HeroAmount } from '@/components/amount';
import { Chip } from '@/components/chip';
import { Divider } from '@/components/divider';
import { MenuRow } from '@/components/menu-row';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { SectionLabel } from '@/components/section-label';
import { TextButton } from '@/components/text-button';
import { useToast } from '@/components/toast';
import { categoryByKey } from '@/domain/categories';
import { formatMoney } from '@/domain/money';
import { parseEntry } from '@/domain/parse-entry';
import { useOnboarding } from '@/features/onboarding/store';
import { fonts, type, useTheme } from '@/theme';

const EXAMPLES = ['kahve 85', 'taksi 240', 'migros 1.284'];

/** ONB-07 — İlk kayıt. */
export default function FirstEntry() {
  const { colors } = useTheme();
  const set = useOnboarding((s) => s.set);
  const showToast = useToast((s) => s.show);
  const [text, setText] = useState('');
  const parsed = useMemo(() => parseEntry(text), [text]);
  const next = () => router.push('/onboarding/notifications');

  const save = () => {
    if (!parsed) return;
    set({ firstEntry: parsed });
    const title = parsed.merchant ?? categoryByKey(parsed.categoryKey)?.name ?? '';
    showToast(`${title} · ${formatMoney(parsed.amount)} kaydedildi`, {
      label: 'Geri al',
      onPress: () => set({ firstEntry: null }),
    });
    next();
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen style={{ gap: 16 }}>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 16 }} keyboardShouldPersistTaps="handled">
          <View style={{ height: 30 }} />
          <Text style={{ fontFamily: fonts.semibold, fontSize: 20, letterSpacing: -0.2, color: colors.textPrimary }}>
            Hadi ilk harcamanı yaz
          </Text>
          <Text style={[type.rowTitle, { color: colors.textSecondary }]}>Bir cümle yeter, gerisini Finage halleder.</Text>
          <View
            style={{
              borderRadius: 12,
              borderWidth: 1,
              borderColor: colors.borderSubtle,
              backgroundColor: colors.surface,
              padding: 14,
            }}>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="dün market 450"
              placeholderTextColor={colors.textSecondary}
              selectionColor={colors.brand}
              autoFocus
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={save}
              style={{ fontFamily: fonts.regular, fontSize: 14, color: colors.textPrimary, padding: 0, minHeight: 18 }}
            />
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {EXAMPLES.map((e) => (
              <Chip key={e} label={e} onPress={() => setText(e)} />
            ))}
          </View>
          {parsed ? (
            <>
              <SectionLabel>Finage şöyle anladı</SectionLabel>
              <View
                style={{
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: colors.borderSubtle,
                  backgroundColor: colors.surface,
                  overflow: 'hidden',
                }}>
                <View style={{ alignItems: 'center', gap: 4, paddingTop: 16, paddingBottom: 14 }}>
                  <HeroAmount value={parsed.amount} sign={parsed.kind === 'income' ? 'income' : 'expense'} />
                  <Text style={[type.heroSub, { color: colors.textSecondary }]}>
                    {parsed.kind === 'income' ? 'Gelir' : 'Gider'} · {parsed.dateLabel}
                  </Text>
                </View>
                <Divider />
                <MenuRow icon="kategori" title="Kategori" value={categoryByKey(parsed.categoryKey)?.name} />
                <Divider />
                <MenuRow icon="cuzdan" title="Cüzdan" value="Nakit" />
              </View>
            </>
          ) : null}
        </ScrollView>
        <PrimaryButton label="Kaydet" onPress={save} disabled={!parsed} />
        <TextButton label="Şimdilik atla" onPress={next} />
      </Screen>
    </KeyboardAvoidingView>
  );
}
