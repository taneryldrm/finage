import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Keyboard, Pressable, Text, TextInput, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { Segmented } from '@/components/segmented';
import { Sheet } from '@/components/sheet';
import { useDb } from '@/db/provider';
import { parseEntry } from '@/domain/parse-entry';
import { useDraft, type EntryKind } from '@/features/transactions/draft';
import { parseWithAi } from '@/features/transactions/ai-parse';
import { categoryIdByKey, resolveWallet, ruleCategory } from '@/features/transactions/service';
import { AI_FAILURE_TEXT, aiConsent, refreshAiQuota, useAiQuota } from '@/lib/ai';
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
  const [busy, setBusy] = useState(false);
  const [aiNote, setAiNote] = useState<string | null>(null);
  const nl = useAiQuota((s) => s.quotas.nl);

  // Home-screen widget opens this sheet with ?kind=expense|income.
  const { kind } = useLocalSearchParams<{ kind?: string }>();
  useEffect(() => {
    useDraft.getState().reset(kind === 'income' || kind === 'expense' ? { kind } : undefined);
    refreshAiQuota();
  }, [kind]);

  const submit = async () => {
    const text = draft.text.trim();
    if (!text) return;
    setAiNote(null);
    const parsed = parseEntry(text);
    if (!parsed) {
      // Local parser missed: ask the AI (opt-in) before falling back to the manual path.
      if (await aiConsent(d)) {
        setBusy(true);
        const r = await parseWithAi(d, text);
        setBusy(false);
        if (r.ok) {
          const fallbackWallet = r.tx.walletId ? null : await resolveWallet(d, text, r.tx.kind);
          draft.set({
            kind: draft.kind === 'transfer' ? 'transfer' : r.tx.kind,
            amount: r.tx.amount,
            categoryId: (await ruleCategory(d, r.tx.merchant)) ?? r.tx.categoryId,
            merchant: r.tx.merchant,
            walletId: r.tx.walletId ?? fallbackWallet?.id ?? null,
            date: r.tx.date,
            installments: r.tx.kind === 'expense' ? r.tx.installments : 1,
            note: r.tx.note ?? '',
            source: 'nl',
          });
          router.push('/add/preview');
          return;
        }
        // Monthly AI quota spent (free plan): offer Premium or the manual form (PAY-02).
        if (r.reason === 'quota') return void router.push({ pathname: '/premium/quota', params: { kind: 'nl' } });
        if (r.reason === 'empty' && r.clarification) setAiNote(r.clarification);
        else if (r.reason !== 'empty' && r.reason !== 'fallback') setAiNote(AI_FAILURE_TEXT[r.reason]);
      }
      router.push('/add/unparsed');
      return;
    }
    const now = new Date();
    const date = new Date(parsed.date);
    date.setHours(now.getHours(), now.getMinutes());
    const wallet = await resolveWallet(d, text, parsed.kind);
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

  // Carry what was typed into the manual form: parsed fields when readable, otherwise the text as the note.
  const openManual = async () => {
    Keyboard.dismiss();
    const text = draft.text.trim();
    const parsed = text ? parseEntry(text) : null;
    if (parsed) {
      const date = new Date(parsed.date);
      const now = new Date();
      date.setHours(now.getHours(), now.getMinutes());
      draft.set({
        kind: draft.kind === 'transfer' ? 'transfer' : parsed.kind,
        amount: parsed.amount,
        amountInput: '',
        categoryId: (await ruleCategory(d, parsed.merchant)) ?? (await categoryIdByKey(d, parsed.categoryKey)),
        merchant: parsed.merchant,
        date,
        walletId: (await resolveWallet(d, text, parsed.kind))?.id ?? null,
      });
    } else if (text) draft.set({ note: text });
    router.push('/add/manual');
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
      {aiNote ? <Text style={[type.note, { color: colors.textSecondary }]}>{aiNote}</Text> : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <ActionChip
          icon="kamera"
          label="Fiş tara"
          onPress={() => {
            Keyboard.dismiss();
            router.push('/add/receipt');
          }}
        />
        <ActionChip icon="klavye" label="Manuel gir" onPress={openManual} />
        {busy ? (
          <ActivityIndicator style={{ flex: 1, alignItems: 'flex-end' }} color={colors.textSecondary} />
        ) : (
          <Text style={[type.meta, { flex: 1, textAlign: 'right', color: colors.textSecondary }]}>{nl ? `Bu ay ${nl.used}/${nl.limit} AI kaydı` : 'AI kaydı'}</Text>
        )}
      </View>
    </Sheet>
  );
}
