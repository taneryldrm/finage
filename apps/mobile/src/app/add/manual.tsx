import { eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';

import { HeroAmount } from '@/components/amount';
import { Divider } from '@/components/divider';
import { Icon } from '@/components/icon';
import { MenuRow } from '@/components/menu-row';
import { PrimaryButton } from '@/components/primary-button';
import { Segmented } from '@/components/segmented';
import { Sheet } from '@/components/sheet';
import { useDb } from '@/db/provider';
import { categories, wallets } from '@/db/schema';
import { parseAmount } from '@/domain/money';
import { useDraft, type EntryKind } from '@/features/transactions/draft';
import { dateTimeLabel } from '@/features/transactions/labels';
import { saveDraft } from '@/features/transactions/save-draft';
import { resolveWallet } from '@/features/transactions/service';
import { fonts, useTheme } from '@/theme';

const KINDS: { value: EntryKind; label: string }[] = [
  { value: 'expense', label: 'Gider' },
  { value: 'income', label: 'Gelir' },
  { value: 'transfer', label: 'Transfer' },
];
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', '⌫'];

function applyKey(buf: string, key: string) {
  if (key === '⌫') return buf.slice(0, -1);
  if (key === ',') return buf.includes(',') ? buf : (buf || '0') + ',';
  const [, dec] = buf.split(',');
  if (dec !== undefined && dec.length >= 2) return buf;
  if (buf.replace(',', '').length >= 10) return buf;
  return buf === '0' ? key : buf + key;
}

/** ADD-03 — Manuel giriş. */
export default function Manual() {
  const { colors } = useTheme();
  const d = useDb();
  const draft = useDraft();
  const { data: cat } = useLiveQuery(d.select().from(categories).where(eq(categories.id, draft.categoryId ?? '')), [draft.categoryId]);
  const { data: wal } = useLiveQuery(d.select().from(wallets).where(eq(wallets.id, draft.walletId ?? '')), [draft.walletId]);
  const { data: toWal } = useLiveQuery(d.select().from(wallets).where(eq(wallets.id, draft.toWalletId ?? '')), [draft.toWalletId]);

  useEffect(() => {
    const s = useDraft.getState();
    if (!s.amountInput && s.amount > 0) {
      const lira = Math.floor(s.amount / 100);
      const k = s.amount % 100;
      s.set({ amountInput: k ? `${lira},${k.toString().padStart(2, '0')}` : `${lira}` });
    }
    if (!s.walletId) resolveWallet(d, '').then((w) => w && useDraft.getState().set({ walletId: w.id }));
  }, [d]);

  const press = (key: string) => {
    const amountInput = applyKey(draft.amountInput, key);
    draft.set({ amountInput, amount: parseAmount(amountInput.replace(/,$/, '')) ?? 0 });
  };

  return (
    <Sheet title="Yeni kayıt" top={40} gap={12}>
      <Segmented<EntryKind> options={KINDS} value={draft.kind} onChange={(kind) => draft.set({ kind })} />
      <View style={{ alignItems: 'center', paddingVertical: 4 }}>
        <HeroAmount value={draft.amount} />
      </View>
      <View style={{ borderRadius: 12, borderWidth: 1, borderColor: colors.borderSubtle, backgroundColor: colors.surface, overflow: 'hidden' }}>
        {draft.kind !== 'transfer' ? (
          <MenuRow icon="kategori" title="Kategori" value={cat[0]?.name ?? 'Seç'} onPress={() => router.push('/add/pick-category')} />
        ) : (
          <MenuRow icon="cuzdan" title="Nereye" value={toWal[0]?.name ?? 'Seç'} onPress={() => router.push({ pathname: '/add/pick-wallet', params: { target: 'to' } })} />
        )}
        <Divider />
        <MenuRow icon="cuzdan" title={draft.kind === 'transfer' ? 'Nereden' : 'Cüzdan'} value={wal[0]?.name ?? 'Seç'} onPress={() => router.push('/add/pick-wallet')} />
        <Divider />
        <MenuRow icon="takvim" title="Tarih" value={dateTimeLabel(draft.date)} onPress={() => router.push('/add/pick-date')} />
        <Divider />
        <MenuRow icon="kalem" title="Not" value={draft.note || 'Ekle'} onPress={() => router.push('/add/note')} />
        <Divider />
        <MenuRow
          icon="kart"
          title="Taksit"
          value={draft.installments > 1 ? `${draft.installments} taksit` : 'Yok'}
          onPress={draft.kind === 'expense' ? () => draft.set({ installments: [1, 2, 3, 6, 9, 12][([1, 2, 3, 6, 9, 12].indexOf(draft.installments) + 1) % 6] }) : undefined}
        />
        <Divider />
        <MenuRow
          icon="tekrar"
          title="Tekrar"
          value={{ none: 'Yok', weekly: 'Her hafta', monthly: 'Her ay', yearly: 'Her yıl' }[draft.repeat]}
          onPress={draft.kind === 'transfer' ? undefined : () => draft.set({ repeat: (['none', 'monthly', 'weekly', 'yearly'] as const)[((['none', 'monthly', 'weekly', 'yearly'] as const).indexOf(draft.repeat) + 1) % 4] })}
        />
      </View>
      <View style={{ gap: 6 }}>
        {[0, 1, 2, 3].map((r) => (
          <View key={r} style={{ flexDirection: 'row', gap: 6 }}>
            {KEYS.slice(r * 3, r * 3 + 3).map((k) => (
              <Pressable
                key={k}
                accessibilityRole="keyboardkey"
                accessibilityLabel={k === '⌫' ? 'Sil' : k}
                onPress={() => press(k)}
                style={({ pressed }) => ({
                  flex: 1,
                  height: 46,
                  borderRadius: 12,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: pressed ? colors.track : colors.canvas,
                })}>
                {k === '⌫' ? (
                  <Icon name="sil" size={20} />
                ) : (
                  <Text style={{ fontFamily: fonts.medium, fontSize: 22, color: colors.textPrimary }}>{k}</Text>
                )}
              </Pressable>
            ))}
          </View>
        ))}
      </View>
      <View style={{ flex: 1 }} />
      <PrimaryButton
        label="Kaydet"
        onPress={() => saveDraft(d, cat[0]?.name)}
        disabled={draft.amount <= 0 || !draft.walletId || (draft.kind === 'transfer' && !draft.toWalletId)}
      />
    </Sheet>
  );
}
