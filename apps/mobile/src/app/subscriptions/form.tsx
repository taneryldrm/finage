import { and, desc, eq, isNull, sql } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { Divider } from '@/components/divider';
import { MenuRow } from '@/components/menu-row';
import { PrimaryButton } from '@/components/primary-button';
import { Segmented } from '@/components/segmented';
import { Sheet } from '@/components/sheet';
import { TextField } from '@/components/text-field';
import { useDb } from '@/db/provider';
import { categories, subscriptionPrices, subscriptions, transactions, wallets } from '@/db/schema';
import { parseAmount } from '@/domain/money';
import { fromLocalDate, toLocalDate } from '@/domain/period';
import { SERVICES, type Cycle } from '@/domain/subscriptions';
import { fullLocal } from '@/features/debts/labels';
import { useDraft } from '@/features/transactions/draft';
import { uuidv7 } from '@/lib/id';
import { type, useTheme } from '@/theme';

/** Abonelik formu (SUB-03 → Ekle / Elle ekle, SUB-02 → Düzenle). */
export default function SubscriptionForm() {
  const { colors } = useTheme();
  const d = useDb();
  const { id, service, merchant, amount: amountParam, next: nextParam } = useLocalSearchParams<{ id?: string; service?: string; merchant?: string; amount?: string; next?: string }>();
  const preset = SERVICES.find((s) => s.key === service);
  const [name, setName] = useState(preset?.name ?? merchant ?? '');
  const [amount, setAmount] = useState(amountParam ?? '');
  const [cycle, setCycle] = useState<Cycle>('monthly');
  const [remind, setRemind] = useState(2);
  const next = useDraft((s) => s.dueDate);
  const walletId = useDraft((s) => s.walletId);
  const { data: wal } = useLiveQuery(d.select().from(wallets).where(eq(wallets.id, walletId ?? '')), [walletId]);

  useEffect(() => {
    useDraft.getState().reset({ walletId: null, dueDate: nextParam ? fromLocalDate(nextParam) : null });
    // Catalog pick: suggest the amount and next date from the user's own last payment to that service (no guessed prices).
    if (!id && preset && !amountParam) {
      d.select({ amount: transactions.amountMinor, date: transactions.localDate, walletId: transactions.walletId })
        .from(transactions)
        .where(and(isNull(transactions.deletedAt), eq(transactions.type, 'expense'), sql`lower(${transactions.merchantNormalized}) = lower(${preset.name})`))
        .orderBy(desc(transactions.localDate))
        .limit(1)
        .then(([t]) => {
          if (!t) return;
          setAmount((t.amount / 100).toString().replace('.', ','));
          const last = fromLocalDate(t.date);
          useDraft.getState().set({ walletId: t.walletId, dueDate: new Date(last.getFullYear(), last.getMonth() + 1, last.getDate()) });
        });
    }
    if (!id) return;
    d.select().from(subscriptions).where(eq(subscriptions.id, id)).then(([s]) => {
      if (!s) return;
      setName(s.name);
      setAmount((s.amountMinor / 100).toString().replace('.', ','));
      setCycle(s.cycle);
      setRemind(s.remindDaysBefore);
      useDraft.getState().set({ walletId: s.walletId, dueDate: fromLocalDate(s.nextRenewalDate) });
    });
  }, [d, id]);

  const save = async () => {
    const minor = parseAmount(amount);
    if (!minor || !name.trim()) return;
    const [cat] = await d.select().from(categories).where(eq(categories.systemKey, 'subscriptions'));
    const nextDate = toLocalDate(next ?? new Date());
    if (id) {
      const [old] = await d.select().from(subscriptions).where(eq(subscriptions.id, id));
      await d
        .update(subscriptions)
        .set({ name: name.trim(), amountMinor: minor, cycle, nextRenewalDate: nextDate, remindDaysBefore: remind, walletId, updatedAt: new Date().toISOString() })
        .where(eq(subscriptions.id, id));
      if (old && old.amountMinor !== minor) await d.insert(subscriptionPrices).values({ id: uuidv7(), subscriptionId: id, amountMinor: minor, effectiveDate: toLocalDate(new Date()) });
    } else {
      const sid = uuidv7();
      await d.insert(subscriptions).values({
        id: sid,
        name: name.trim(),
        serviceKey: preset?.key ?? null,
        merchantNormalized: merchant ?? name.trim(),
        amountMinor: minor,
        cycle,
        nextRenewalDate: nextDate,
        status: 'active',
        remindDaysBefore: remind,
        walletId,
        categoryId: cat?.id ?? null,
      });
      await d.insert(subscriptionPrices).values({ id: uuidv7(), subscriptionId: sid, amountMinor: minor, effectiveDate: toLocalDate(new Date()) });
    }
    router.back();
  };

  return (
    <Sheet title={id ? 'Aboneliği düzenle' : 'Abonelik ekle'} top={120}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 14 }} keyboardShouldPersistTaps="handled">
        <TextField label="Ad" value={name} onChangeText={setName} placeholder="Netflix" />
        <TextField label="Tutar" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" suffix="₺" placeholder="0,00" />
        <Segmented<Cycle>
          options={[
            { value: 'weekly', label: 'Haftalık' },
            { value: 'monthly', label: 'Aylık' },
            { value: 'yearly', label: 'Yıllık' },
          ]}
          value={cycle}
          onChange={setCycle}
        />
        <View style={{ borderRadius: 12, borderWidth: 1, borderColor: colors.borderSubtle, backgroundColor: colors.surface, overflow: 'hidden' }}>
          <MenuRow icon="takvim" title="Sonraki ödeme" value={next ? fullLocal(toLocalDate(next)) : 'Seç'} onPress={() => router.push({ pathname: '/add/pick-date', params: { future: '1' } })} />
          <Divider />
          <MenuRow icon="kart" title="Cüzdan" value={wal[0]?.name ?? 'Seçilmedi'} onPress={() => router.push('/add/pick-wallet')} />
          <Divider />
          <MenuRow icon="zil" title="Hatırlatma" value={`${remind} gün önce`} onPress={() => setRemind(remind >= 7 ? 1 : remind + 1)} />
        </View>
      </ScrollView>
      {!next ? <Text style={[type.meta, { color: colors.textSecondary }]}>Sonraki ödeme tarihini seç; hatırlatma buna göre kurulur.</Text> : null}
      <PrimaryButton label="Kaydet" onPress={save} disabled={!name.trim() || !parseAmount(amount) || !next} />
    </Sheet>
  );
}
