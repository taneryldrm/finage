import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { PrimaryButton } from '@/components/primary-button';
import { SecondaryButton } from '@/components/secondary-button';
import { Sheet } from '@/components/sheet';
import { useDraft } from '@/features/transactions/draft';
import { type, useTheme } from '@/theme';

/** SYS-02 — "Şu an anlayamadım". The typed text moves to the note of a manual entry. */
export default function Unparsed() {
  const { colors } = useTheme();
  const text = useDraft((s) => s.text);
  return (
    <Sheet title="Yeni kayıt">
      <View style={{ paddingVertical: 12, paddingHorizontal: 14, borderRadius: 12, backgroundColor: colors.canvas }}>
        <Text style={[type.rowTitle, { color: colors.textSecondary }]}>{text}</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 12, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: colors.borderSubtle, backgroundColor: colors.surface }}>
        <Icon name="uyari" size={20} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={[type.rowAmount, { color: colors.textPrimary }]}>Şu an anlayamadım</Text>
          <Text style={[type.note, { color: colors.textSecondary }]}>Tutarı yazdığından emin ol (ör. &quot;market 450&quot;) ya da manuel gir; yazdığın metin not olarak aktarılır.</Text>
        </View>
      </View>
      <View style={{ height: 8 }} />
      <PrimaryButton label="Tekrar dene" onPress={() => router.back()} />
      <View style={{ flexDirection: 'row' }}>
        <SecondaryButton
          label="Manuel gir"
          onPress={() => {
            useDraft.getState().set({ note: text });
            router.replace('/add/manual');
          }}
        />
      </View>
    </Sheet>
  );
}
