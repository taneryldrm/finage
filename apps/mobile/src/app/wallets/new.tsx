import { and, count, eq, isNull, or } from 'drizzle-orm';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { DayPickerSheet } from '@/components/day-picker-sheet';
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
import { availableLimit, useWalletsWithBalance } from '@/features/wallets/queries';
import { uuidv7 } from '@/lib/id';
import { fonts, useTheme } from '@/theme';

const TYPES: { value: WalletType; label: string; icon: IconName }[] = [
  { value: 'cash', label: 'Nakit', icon: 'nakit' },
  { value: 'bank', label: 'Banka hesabı', icon: 'banka' },
  { value: 'credit_card', label: 'Kredi kartı', icon: 'kart' },
  { value: 'other', label: 'Diğer', icon: 'kalem' },
];
const toInput = (k: number | null | undefined) => (k ? `${Math.floor(Math.abs(k) / 100)}` : '');
/** Like toInput but keeps 0 and negatives (an over-limit card has a negative available limit). */
const toSignedInput = (k: number | null | undefined) => (k == null ? '' : `${k < 0 ? '-' : ''}${Math.floor(Math.abs(k) / 100)}`);
const parseSigned = (v: string) => {
  const neg = v.trim().startsWith('-');
  const n = parseAmount(v.replace('-', ''));
  return n == null ? null : neg ? -n : n;
};

/** WAL-03 — Cüzdan ekle / düzenle. */
export default function NewWallet() {
  const { colors } = useTheme();
  const d = useDb();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [kind, setKind] = useState<WalletType>('credit_card');
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  // Cards only: current debt and available limit, shown as of today (the stored values are back-solved on save).
  const [debt, setDebt] = useState('');
  const [available, setAvailable] = useState('');
  const current = useWalletsWithBalance().find((w) => w.id === id);
  const [loaded, setLoaded] = useState(false);
  const [orig, setOrig] = useState({ debt: '', available: '' });
  const [statementDay, setStatementDay] = useState<number | null>(null);
  const [dueDay, setDueDay] = useState<number | null>(null);
  const [picking, setPicking] = useState<'statement' | 'due' | null>(null);
  const card = kind === 'credit_card';

  useEffect(() => {
    if (!id || loaded || !current) return;
    setLoaded(true);
    setKind(current.type);
    setName(current.name);
    setAmount(toInput(current.type === 'credit_card' ? current.creditLimitMinor : current.initialBalanceMinor));
    setStatementDay(current.statementDay);
    setDueDay(current.dueDay);
    if (current.type === 'credit_card') {
      const o = { debt: toInput(Math.max(0, -current.balance)), available: toSignedInput(availableLimit(current)) };
      setDebt(o.debt);
      setAvailable(o.available);
      setOrig(o);
    }
  }, [id, loaded, current]);

  const save = async () => {
    const value = parseAmount(amount) ?? 0;
    const row = {
      name: name.trim(),
      type: kind,
      creditLimitMinor: card ? value || null : null,
      statementDay: card ? statementDay : null,
      dueDay: card ? dueDay : null,
      updatedAt: new Date().toISOString(),
    };
    if (card) {
      const debtValue = parseAmount(debt) ?? 0;
      const availValue = parseSigned(available);
      // What the card's entries have moved so far; the stored opening values are solved so today's figures match the form.
      const moved = current ? current.balance - current.initialBalanceMinor : 0;
      const pending = current?.pending ?? 0;
      // Untouched fields keep their stored values (e.g. no pinned available limit stays derived from the limit).
      const card_ = {
        ...row,
        initialBalanceMinor: current && debt === orig.debt ? current.initialBalanceMinor : -debtValue - moved,
        availableInitialMinor: current && available === orig.available ? current.availableInitialMinor : availValue == null ? null : availValue - moved - pending,
      };
      if (id) await d.update(wallets).set(card_).where(eq(wallets.id, id));
      else await d.insert(wallets).values({ ...card_, id: uuidv7(), sortOrder: Date.now() % 100000 });
      router.back();
      return;
    }
    // Cash/bank: the amount field is the opening balance, so editing it must update it too.
    if (id) await d.update(wallets).set({ ...row, initialBalanceMinor: value, availableInitialMinor: null }).where(eq(wallets.id, id));
    else await d.insert(wallets).values({ ...row, id: uuidv7(), initialBalanceMinor: value, sortOrder: Date.now() % 100000 });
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
        {card ? (
          <>
            <TextField label="Güncel borç" value={debt} onChangeText={setDebt} keyboardType="decimal-pad" suffix="₺" placeholder="0" />
            <TextField
              label="Kullanılabilir limit"
              value={available}
              onChangeText={setAvailable}
              keyboardType="numbers-and-punctuation"
              suffix="₺"
              placeholder="Banka uygulamandaki tutar"
            />
          </>
        ) : null}
        <View style={{ borderRadius: 12, borderWidth: 1, borderColor: colors.borderSubtle, backgroundColor: colors.surface, overflow: 'hidden' }}>
          <MenuRow title="Para birimi" value="TRY" chevron={false} />
          {card ? (
            <>
              <Divider />
              <MenuRow title="Hesap kesim günü" value={statementDay ? String(statementDay) : 'Seç'} onPress={() => setPicking('statement')} />
              <Divider />
              <MenuRow title="Son ödeme günü" value={dueDay ? String(dueDay) : 'Seç'} onPress={() => setPicking('due')} />
            </>
          ) : null}
        </View>
      </ScrollView>
      <DayPickerSheet
        visible={card && picking !== null}
        title={picking === 'statement' ? 'Hesap kesim günü' : 'Son ödeme günü'}
        hint={picking === 'statement' ? 'Ekstren her ay bu gün kesilir.' : 'Bu günden önce hatırlatırız.'}
        value={picking === 'statement' ? statementDay : dueDay}
        onChange={(v) => (picking === 'statement' ? setStatementDay(v) : setDueDay(v))}
        onClear={() => (picking === 'statement' ? setStatementDay(null) : setDueDay(null))}
        onClose={() => setPicking(null)}
      />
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
