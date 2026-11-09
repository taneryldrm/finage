import { eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { Divider } from '@/components/divider';
import { MenuRow } from '@/components/menu-row';
import { PrimaryButton } from '@/components/primary-button';
import { SecondaryButton } from '@/components/secondary-button';
import { confirmDelete } from '@/lib/confirm';
import { Sheet } from '@/components/sheet';
import { TextField } from '@/components/text-field';
import { useDb } from '@/db/provider';
import { goals, wallets } from '@/db/schema';
import { formatMoney, parseAmount } from '@/domain/money';
import { fromLocalDate, toLocalDate } from '@/domain/period';
import { monthYear } from '@/features/goals/queries';
import { useDraft } from '@/features/transactions/draft';
import { uuidv7 } from '@/lib/id';
import { type, useTheme } from '@/theme';

const EMOJIS = ['🎯', '✈️', '💻', '🏠', '🚗', '🎓', '💍', '🛟'];

/** GOAL-03 — Hedef oluştur / düzenle. */
export default function NewGoal() {
  const { colors } = useTheme();
  const d = useDb();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [emoji, setEmoji] = useState<string | null>(null);
  const dueDate = useDraft((s) => s.dueDate);
  const walletId = useDraft((s) => s.walletId);
  const { data: wal } = useLiveQuery(d.select().from(wallets).where(eq(wallets.id, walletId ?? '')), [walletId]);

  useEffect(() => {
    useDraft.getState().reset({ walletId: null });
    if (!id) return;
    d.select().from(goals).where(eq(goals.id, id)).then(([g]) => {
      if (!g) return;
      setName(g.name);
      setAmount(String(Math.round(g.targetMinor / 100)));
      setEmoji(g.emoji);
      useDraft.getState().set({ dueDate: g.targetDate ? fromLocalDate(g.targetDate) : null, walletId: g.linkedWalletId });
    });
  }, [d, id]);

  const target = parseAmount(amount) ?? 0;
  const now = new Date();
  const months = dueDate ? Math.max(1, (dueDate.getFullYear() - now.getFullYear()) * 12 + dueDate.getMonth() - now.getMonth()) : null;
  const monthly = months && target ? Math.ceil(target / months / 10000) * 10000 : null;

  const save = async () => {
    if (!name.trim() || !target) return;
    const row = { name: name.trim(), emoji, targetMinor: target, targetDate: dueDate ? toLocalDate(dueDate) : null, linkedWalletId: walletId, updatedAt: new Date().toISOString() };
    if (id) await d.update(goals).set(row).where(eq(goals.id, id));
    else await d.insert(goals).values({ ...row, id: uuidv7() });
    router.back();
  };

  return (
    <Sheet title={id ? 'Hedefi düzenle' : 'Yeni hedef'} top={120}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 14 }} keyboardShouldPersistTaps="handled">
        <TextField label="Ad" value={name} onChangeText={setName} placeholder="Yeni bilgisayar" />
        <TextField label="Hedef tutar" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" suffix="₺" placeholder="0" />
        <View style={{ borderRadius: 12, borderWidth: 1, borderColor: colors.borderSubtle, backgroundColor: colors.surface, overflow: 'hidden' }}>
          <MenuRow icon="takvim" title="Hedef tarih" value={dueDate ? monthYear(dueDate) : 'Yok'} onPress={() => router.push({ pathname: '/add/pick-date', params: { future: '1' } })} />
          <Divider />
          <MenuRow icon="cuzdan" title="Bağlı cüzdan" value={wal[0]?.name ?? 'Yok'} onPress={() => router.push({ pathname: '/add/pick-wallet', params: { purpose: 'goal', goalId: id ?? '' } })} />
          <Divider />
          <MenuRow icon="kalem" title="Simge" value={emoji ?? 'Seç'} onPress={() => setEmoji(EMOJIS[(EMOJIS.indexOf(emoji ?? '') + 1) % EMOJIS.length])} />
        </View>
        {monthly ? (
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 14, paddingHorizontal: 16, borderRadius: 12, backgroundColor: colors.canvas }}>
            <Text style={[type.rowTitle, { color: colors.textSecondary }]}>Aylık gereken</Text>
            <Text style={[type.rowAmount, { color: colors.textPrimary }]}>{formatMoney(monthly, { cents: false })}</Text>
          </View>
        ) : null}
      </ScrollView>
      <PrimaryButton label="Kaydet" onPress={save} disabled={!name.trim() || !target} />
      {id ? (
        <View style={{ flexDirection: 'row' }}>
          <SecondaryButton
            label="Hedefi sil"
            tone="danger"
            onPress={async () => {
              if (!(await confirmDelete('Hedefi sil', "30 gün içinde Son silinenler'den geri getirebilirsin."))) return;
              await d.update(goals).set({ deletedAt: new Date().toISOString() }).where(eq(goals.id, id));
              router.dismissTo('/goals');
            }}
          />
        </View>
      ) : null}
    </Sheet>
  );
}
