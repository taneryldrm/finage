import { Contact } from 'expo-contacts';
import { eq } from 'drizzle-orm';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { Divider } from '@/components/divider';
import { MenuRow } from '@/components/menu-row';
import { PrimaryButton } from '@/components/primary-button';
import { SecondaryButton } from '@/components/secondary-button';
import { confirmDelete } from '@/lib/confirm';
import { Segmented } from '@/components/segmented';
import { Sheet } from '@/components/sheet';
import { TextField } from '@/components/text-field';
import { useDb } from '@/db/provider';
import { debts } from '@/db/schema';
import { parseAmount } from '@/domain/money';
import { fromLocalDate, toLocalDate } from '@/domain/period';
import { fullLocal } from '@/features/debts/labels';
import { minorToQty, qtyToMinor } from '@/features/debts/queries';
import { useDraft } from '@/features/transactions/draft';
import { dateTimeLabel } from '@/features/transactions/labels';
import { uuidv7 } from '@/lib/id';
import { useTheme } from '@/theme';

/** DEBT-03 — Borç / alacak ekle (ve düzenle). */
export default function NewDebt() {
  const { colors } = useTheme();
  const d = useDb();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [direction, setDirection] = useState<'lent' | 'borrowed'>('lent');
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const date = useDraft((s) => s.date);
  const dueDate = useDraft((s) => s.dueDate);

  useEffect(() => {
    useDraft.getState().reset();
    if (!id) return;
    d.select().from(debts).where(eq(debts.id, id)).then(([x]) => {
      if (!x) return;
      setDirection(x.direction);
      setName(x.counterpartyName);
      setAmount(String(qtyToMinor(x.amountQty) / 100).replace('.', ','));
      setNote(x.note ?? '');
      useDraft.getState().set({ date: fromLocalDate(x.localDate), dueDate: x.dueDate ? fromLocalDate(x.dueDate) : null });
    });
  }, [d, id]);

  const pickContact = async () => {
    try {
      const c = await Contact.presentPicker();
      if (!c) return;
      const picked = (await c.getGivenName()) || (await c.getFullName());
      if (picked) setName(picked);
    } catch {
      // Picker unavailable or dismissed; the name field stays editable.
    }
  };

  const save = async () => {
    const minor = parseAmount(amount);
    if (!minor || !name.trim()) return;
    const row = {
      counterpartyName: name.trim(),
      direction,
      unit: 'TRY',
      amountQty: minorToQty(minor),
      localDate: toLocalDate(date),
      dueDate: dueDate ? toLocalDate(dueDate) : null,
      note: note.trim() || null,
      updatedAt: new Date().toISOString(),
    };
    if (id) await d.update(debts).set(row).where(eq(debts.id, id));
    else await d.insert(debts).values({ ...row, id: uuidv7() });
    router.back();
  };

  return (
    <Sheet title="Borç / alacak ekle" top={90}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 14 }} keyboardShouldPersistTaps="handled">
        <Segmented<'lent' | 'borrowed'>
          options={[
            { value: 'lent', label: 'Borç verdim' },
            { value: 'borrowed', label: 'Borç aldım' },
          ]}
          value={direction}
          onChange={setDirection}
        />
        <TextField label="Kişi" value={name} onChangeText={setName} placeholder="Ad" suffix="Rehberden seç" onSuffixPress={pickContact} autoCapitalize="words" />
        <TextField label="Tutar" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" suffix="₺" placeholder="0" />
        <View style={{ borderRadius: 12, borderWidth: 1, borderColor: colors.borderSubtle, backgroundColor: colors.surface, overflow: 'hidden' }}>
          <MenuRow icon="doviz" title="Para birimi" value="TRY" chevron={false} />
          <Divider />
          <MenuRow icon="takvim" title="Tarih" value={dateTimeLabel(date).replace(/ \d\d:\d\d$/, '')} onPress={() => router.push('/add/pick-date')} />
          <Divider />
          <MenuRow icon="takvim" title="Vade" value={dueDate ? fullLocal(toLocalDate(dueDate)) : 'Yok'} onPress={() => router.push({ pathname: '/add/pick-date', params: { future: '1' } })} />
          <Divider />
          <View style={{ paddingHorizontal: 12, paddingVertical: 8 }}>
            <TextField label="Not" value={note} onChangeText={setNote} placeholder="Ekle" />
          </View>
        </View>
      </ScrollView>
      <PrimaryButton label="Kaydet" onPress={save} disabled={!name.trim() || !parseAmount(amount)} />
      {id ? (
        <View style={{ flexDirection: 'row' }}>
          <SecondaryButton
            label="Kaydı sil"
            tone="danger"
            onPress={async () => {
              if (!(await confirmDelete('Kaydı sil', "Ödemeleriyle birlikte silinir. 30 gün içinde Son silinenler'den geri getirebilirsin."))) return;
              await d.update(debts).set({ deletedAt: new Date().toISOString() }).where(eq(debts.id, id));
              router.dismissTo('/debts');
            }}
          />
        </View>
      ) : null}
    </Sheet>
  );
}
