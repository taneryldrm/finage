import { and, count, eq, isNull, or } from 'drizzle-orm';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { DayGrid } from '@/components/day-grid';
import { Divider } from '@/components/divider';
import { Icon, type IconName } from '@/components/icon';
import { MenuRow } from '@/components/menu-row';
import { PrimaryButton } from '@/components/primary-button';
import { SecondaryButton } from '@/components/secondary-button';
import { confirmDelete } from '@/lib/confirm';
import { Sheet } from '@/components/sheet';
import { TextField } from '@/components/text-field';
import { useDb } from '@/db/provider';
import { transactions, wallets } from '@/db/schema';
import { parseAmount } from '@/domain/money';
import type { WalletType } from '@/domain/wallets';
import { uuidv7 } from '@/lib/id';
import { fonts, type, useTheme } from '@/theme';

const TYPES: { value: WalletType; label: string; icon: IconName }[] = [
  { value: 'cash', label: 'Nakit', icon: 'nakit' },
  { value: 'bank', label: 'Banka hesabı', icon: 'banka' },
  { value: 'credit_card', label: 'Kredi kartı', icon: 'kart' },
  { value: 'other', label: 'Diğer', icon: 'kalem' },
];
const toInput = (k: number | null | undefined) => (k ? `${Math.floor(Math.abs(k) / 100)}` : '');

/** WAL-03 — Cüzdan ekle / düzenle. */
export default function NewWallet() {
  const { colors } = useTheme();
  const d = useDb();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [kind, setKind] = useState<WalletType>('credit_card');
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [statementDay, setStatementDay] = useState<number | null>(null);
  const [dueDay, setDueDay] = useState<number | null>(null);
  const [picking, setPicking] = useState<'statement' | 'due' | null>(null);
  const card = kind === 'credit_card';

  useEffect(() => {
    if (!id) return;
    d.select().from(wallets).where(eq(wallets.id, id)).then(([w]) => {
      if (!w) return;
      setKind(w.type);
      setName(w.name);
      setAmount(toInput(w.type === 'credit_card' ? w.creditLimitMinor : w.initialBalanceMinor));
      setStatementDay(w.statementDay);
      setDueDay(w.dueDay);
    });
  }, [d, id]);

  const save = async () => {
    const value = parseAmount(amount) ?? 0;
    const row = {
      name: name.trim(),
      type: kind,
      creditLimitMinor: card ? value : null,
      statementDay: card ? statementDay : null,
      dueDay: card ? dueDay : null,
      updatedAt: new Date().toISOString(),
    };
    // Cash/bank: the amount field is the opening balance, so editing it must update it too. Cards keep their opening debt.
    if (id) await d.update(wallets).set(card ? row : { ...row, initialBalanceMinor: value }).where(eq(wallets.id, id));
    else await d.insert(wallets).values({ ...row, id: uuidv7(), initialBalanceMinor: card ? 0 : value, sortOrder: Date.now() % 100000 });
    router.back();
  };

  return (
    <Sheet title={id ? 'Cüzdanı düzenle' : 'Cüzdan ekle'} top={60}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 14 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {TYPES.map((t) => {
            const on = t.value === kind;
            return (
              <Pressable
                key={t.value}
                onPress={() => setKind(t.value)}
                style={{
                  width: '48.8%',
                  gap: 8,
                  padding: on ? 13.5 : 14,
                  borderRadius: 12,
                  borderWidth: on ? 1.5 : 1,
                  borderColor: on ? colors.textPrimary : colors.borderSubtle,
                  backgroundColor: colors.surface,
                }}>
                <Icon name={t.icon} size={20} />
                <Text style={{ fontFamily: on ? fonts.semibold : fonts.regular, fontSize: 14, color: colors.textPrimary }}>{t.label}</Text>
              </Pressable>
            );
          })}
        </View>
        <TextField label="Ad" value={name} onChangeText={setName} placeholder={card ? 'Garanti Bonus' : 'Enpara'} />
        <TextField
          label={card ? 'Limit' : 'Başlangıç bakiyesi'}
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
          suffix="₺"
          placeholder="0"
        />
        <View style={{ borderRadius: 12, borderWidth: 1, borderColor: colors.borderSubtle, backgroundColor: colors.surface, overflow: 'hidden' }}>
          <MenuRow title="Para birimi" value="TRY" chevron={false} />
          {card ? (
            <>
              <Divider />
              <MenuRow title="Hesap kesim günü" value={statementDay ? String(statementDay) : 'Seç'} onPress={() => setPicking(picking === 'statement' ? null : 'statement')} />
              <Divider />
              <MenuRow title="Son ödeme günü" value={dueDay ? String(dueDay) : 'Seç'} onPress={() => setPicking(picking === 'due' ? null : 'due')} />
            </>
          ) : null}
        </View>
        {card && picking ? (
          <View style={{ gap: 8 }}>
            <Text style={[type.meta, { color: colors.textSecondary }]}>{picking === 'statement' ? 'Hesap kesim günü' : 'Son ödeme günü'}</Text>
            <DayGrid
              value={picking === 'statement' ? statementDay : dueDay}
              onChange={(v) => {
                if (picking === 'statement') setStatementDay(v);
                else setDueDay(v);
                setPicking(null);
              }}
            />
          </View>
        ) : null}
      </ScrollView>
      <PrimaryButton label="Kaydet" onPress={save} disabled={!name.trim()} />
      {id ? (
        <View style={{ flexDirection: 'row' }}>
          <SecondaryButton
            label="Cüzdanı sil"
            tone="danger"
            onPress={async () => {
              const [{ n }] = await d.select({ n: count() }).from(transactions).where(and(isNull(transactions.deletedAt), or(eq(transactions.walletId, id), eq(transactions.toWalletId, id))));
              const ok = await confirmDelete('Cüzdanı sil', n ? `${n} işlem kayıtlarda kalır ama bu cüzdan listelerden kalkar. 30 gün içinde Son silinenler'den geri getirebilirsin.` : "30 gün içinde Son silinenler'den geri getirebilirsin.");
              if (!ok) return;
              // archivedAt hides it from every wallet list; deletedAt puts it in Son silinenler.
              await d.update(wallets).set({ deletedAt: new Date().toISOString(), archivedAt: new Date().toISOString() }).where(eq(wallets.id, id));
              router.dismissTo('/wallets');
            }}
          />
        </View>
      ) : null}
    </Sheet>
  );
}
