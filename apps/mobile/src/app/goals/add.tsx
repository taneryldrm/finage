import { eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { Divider } from '@/components/divider';
import { MenuRow } from '@/components/menu-row';
import { PrimaryButton } from '@/components/primary-button';
import { Sheet } from '@/components/sheet';
import { TextField } from '@/components/text-field';
import { useDb } from '@/db/provider';
import { goalContributions, goals, wallets } from '@/db/schema';
import { parseAmount } from '@/domain/money';
import { toLocalDate } from '@/domain/period';
import { useGoals } from '@/features/goals/queries';
import { useDraft } from '@/features/transactions/draft';
import { recordWalletMove } from '@/features/transactions/service';
import { hapticSuccess } from '@/lib/haptics';
import { uuidv7 } from '@/lib/id';
import { type, useTheme } from '@/theme';
import { dative } from '@/domain/tr';

/** GOAL-04 — Para ekle. */
export default function AddToGoal() {
  const { colors } = useTheme();
  const d = useDb();
  const { id } = useLocalSearchParams<{ id: string }>();
  const g = useGoals().find((x) => x.id === id);
  const [amount, setAmount] = useState(g?.monthlyNeeded ? String(Math.round(g.monthlyNeeded / 100)) : '');
  const [note, setNote] = useState('');
  const walletId = useDraft((s) => s.walletId);
  const { data: wal } = useLiveQuery(d.select().from(wallets).where(eq(wallets.id, walletId ?? '')), [walletId]);
  useEffect(() => {
    useDraft.getState().reset({ walletId: null });
  }, []);
  if (!g) return null;
  const minor = parseAmount(amount) ?? 0;
  const after = g.targetMinor ? Math.min(100, Math.round(((g.saved + minor) / g.targetMinor) * 100)) : 0;

  const save = async () => {
    if (!minor) return;
    hapticSuccess();
    await d.insert(goalContributions).values({ id: uuidv7(), goalId: g.id, amountMinor: minor, walletId, localDate: toLocalDate(new Date()), note: note.trim() || null });
    // The money really leaves the source wallet.
    if (walletId) await recordWalletMove(d, { walletId, amount: minor, direction: 'out', title: `Hedef: ${g.name}`, systemKey: 'goal_contribution' });
    if (g.saved + minor >= g.targetMinor) {
      await d.update(goals).set({ status: 'completed', completedAt: new Date().toISOString() }).where(eq(goals.id, g.id));
      router.replace({ pathname: '/goals/done', params: { id: g.id } });
      return;
    }
    router.back();
  };

  return (
    <Sheet title={`${dative(g.name)} ekle`} top={380}>
      <TextField label="Tutar" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" suffix="₺" placeholder="0" autoFocus />
      <View style={{ borderRadius: 12, borderWidth: 1, borderColor: colors.borderSubtle, backgroundColor: colors.surface, overflow: 'hidden' }}>
        <MenuRow icon="cuzdan" title="Kaynak cüzdan" value={wal[0]?.name ?? 'Seçilmedi'} onPress={() => router.push('/add/pick-wallet')} />
        <Divider />
        <View style={{ paddingHorizontal: 12, paddingVertical: 8 }}>
          <TextField label="Not" value={note} onChangeText={setNote} placeholder="Ekle" />
        </View>
      </View>
      {minor ? <Text style={[type.note, { color: colors.textSecondary }]}>Bu katkıyla hedefin %{after} olur.</Text> : null}
      <View style={{ flex: 1 }} />
      <PrimaryButton label="Ekle" onPress={save} disabled={!minor} />
    </Sheet>
  );
}
