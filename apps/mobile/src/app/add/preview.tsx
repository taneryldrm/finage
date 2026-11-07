import { eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { HeroAmount } from '@/components/amount';
import { Divider } from '@/components/divider';
import { Icon } from '@/components/icon';
import { MenuRow } from '@/components/menu-row';
import { PrimaryButton } from '@/components/primary-button';
import { SectionLabel } from '@/components/section-label';
import { Segmented } from '@/components/segmented';
import { Sheet } from '@/components/sheet';
import { useDb } from '@/db/provider';
import { categories, wallets } from '@/db/schema';
import { useDraft, type EntryKind } from '@/features/transactions/draft';
import { dateTimeLabel } from '@/features/transactions/labels';
import { saveDraft } from '@/features/transactions/save-draft';
import { type, useTheme } from '@/theme';

const KINDS: { value: EntryKind; label: string }[] = [
  { value: 'expense', label: 'Gider' },
  { value: 'income', label: 'Gelir' },
  { value: 'transfer', label: 'Transfer' },
];

/** ADD-02 — "Finage şöyle anladı" önizleme. */
export default function Preview() {
  const { colors } = useTheme();
  const d = useDb();
  const draft = useDraft();
  const { data: cat } = useLiveQuery(d.select().from(categories).where(eq(categories.id, draft.categoryId ?? '')), [draft.categoryId]);
  const { data: wal } = useLiveQuery(d.select().from(wallets).where(eq(wallets.id, draft.walletId ?? '')), [draft.walletId]);
  const kindLabel = draft.kind === 'income' ? 'Gelir' : draft.kind === 'transfer' ? 'Transfer' : 'Gider';

  return (
    <Sheet title="Yeni kayıt" top={150}>
      <Segmented<EntryKind> options={KINDS} value={draft.kind} onChange={(kind) => draft.set({ kind })} />
      <Pressable
        onPress={() => router.back()}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          paddingLeft: 14,
          paddingRight: 12,
          paddingVertical: 12,
          borderRadius: 12,
          backgroundColor: colors.canvas,
        }}>
        <Text numberOfLines={1} style={[type.rowTitle, { flex: 1, color: colors.textSecondary }]}>
          {draft.text}
        </Text>
        <Icon name="kalem" size={16} />
      </Pressable>
      <SectionLabel>Finage şöyle anladı</SectionLabel>
      <View style={{ borderRadius: 12, borderWidth: 1, borderColor: colors.borderSubtle, backgroundColor: colors.surface, overflow: 'hidden' }}>
        <View style={{ alignItems: 'center', gap: 4, paddingTop: 18, paddingBottom: 16 }}>
          <HeroAmount value={draft.amount} sign={draft.kind === 'income' ? 'income' : draft.kind === 'expense' ? 'expense' : 'none'} />
          <Text style={[type.heroSub, { color: colors.textSecondary }]}>
            {kindLabel} · {dateTimeLabel(draft.date)}
          </Text>
        </View>
        <Divider />
        <MenuRow icon="magaza" title="Mağaza" value={draft.merchant ?? 'Ekle'} onPress={() => router.push('/add/manual')} />
        <Divider />
        <MenuRow icon="kategori" title="Kategori" value={cat[0]?.name ?? 'Seç'} onPress={() => router.push('/add/pick-category')} />
        <Divider />
        <MenuRow icon="kart" title="Cüzdan" value={wal[0]?.name ?? 'Seç'} onPress={() => router.push('/add/pick-wallet')} />
        <Divider />
        <MenuRow icon="takvim" title="Tarih" value={dateTimeLabel(draft.date)} onPress={() => router.push('/add/manual')} />
      </View>
      <Text style={[type.meta, { color: colors.textSecondary, textAlign: 'center' }]}>
        Yanlış bir şey varsa dokunup düzeltebilirsin.
      </Text>
      <View style={{ flex: 1 }} />
      <PrimaryButton label="Kaydet" onPress={() => saveDraft(d, cat[0]?.name)} disabled={!draft.walletId || draft.amount <= 0} />
    </Sheet>
  );
}
