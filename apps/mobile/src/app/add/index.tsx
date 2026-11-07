import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { Segmented } from '@/components/segmented';
import { Sheet } from '@/components/sheet';
import { useDb } from '@/db/provider';
import { parseEntry } from '@/domain/parse-entry';
import { useDraft, type EntryKind } from '@/features/transactions/draft';
import { categoryIdByKey, resolveWallet, ruleCategory } from '@/features/transactions/service';
import { fonts, type, useTheme } from '@/theme';

const KINDS: { value: EntryKind; label: string }[] = [
  { value: 'expense', label: 'Gider' },
  { value: 'income', label: 'Gelir' },
  { value: 'transfer', label: 'Transfer' },
];

function ActionChip({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingLeft: 12,
        paddingRight: 14,
        paddingVertical: 8,
        borderRadius: 9999,
        borderWidth: 1,
        borderColor: colors.borderSubtle,
        backgroundColor: colors.surface,
        opacity: pressed ? 0.7 : 1,
      })}>
      <Icon name={icon} size={16} />
      <Text style={[type.note, { color: colors.textPrimary }]}>{label}</Text>
    </Pressable>
  );
}

/** ADD-01 — Hızlı ekle (yazarak). */
export default function QuickAdd() {
  const { colors } = useTheme();
  const d = useDb();
  const draft = useDraft();

  useEffect(() => {
    useDraft.getState().reset();
  }, []);

  const submit = async () => {
    const text = draft.text.trim();
    if (!text) return;
    const parsed = parseEntry(text);
    if (!parsed) {
      // AI parsing (docs/05) handles free-form text once the AI service is connected.
      router.push('/add/unparsed');
      return;
    }
    const now = new Date();
    const date = new Date(parsed.date);
    date.setHours(now.getHours(), now.getMinutes());
    const wallet = await resolveWallet(d, text);
    draft.set({
      kind: draft.kind === 'transfer' ? 'transfer' : parsed.kind,
      amount: parsed.amount,
      categoryId: (await ruleCategory(d, parsed.merchant)) ?? (await categoryIdByKey(d, parsed.categoryKey)),
      merchant: parsed.merchant,
      walletId: wallet?.id ?? null,
      date,
      source: 'nl',
    });
    router.push('/add/preview');
  };

  return (
    <Sheet title="Yeni kayıt">
      <Segmented<EntryKind> options={KINDS} value={draft.kind} onChange={(kind) => draft.set({ kind })} />
      <View style={{ height: 88, borderRadius: 12, backgroundColor: colors.canvas, padding: 14 }}>
        <TextInput
          value={draft.text}
          onChangeText={(text) => draft.set({ text })}
          placeholder="Yazarak ekle: dün yemeksepeti 380"
          placeholderTextColor={colors.textSecondary}
          selectionColor={colors.brand}
          autoFocus
          multiline
          blurOnSubmit
          returnKeyType="done"
          onSubmitEditing={submit}
          style={{ flex: 1, fontFamily: fonts.regular, fontSize: 14, color: colors.textPrimary, padding: 0, textAlignVertical: 'top' }}
        />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <ActionChip icon="kamera" label="Fiş tara" onPress={() => router.push('/add/receipt')} />
        <ActionChip icon="klavye" label="Manuel gir" onPress={() => router.push('/add/manual')} />
        <Text style={[type.meta, { flex: 1, textAlign: 'right', color: colors.textSecondary }]}>Bu ay 0/15 AI kaydı</Text>
      </View>
    </Sheet>
  );
}
