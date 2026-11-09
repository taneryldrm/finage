import { eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { File } from 'expo-file-system';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Image, ScrollView, Text, View } from 'react-native';

import { Divider } from '@/components/divider';
import { MenuRow } from '@/components/menu-row';
import { PrimaryButton } from '@/components/primary-button';
import { SectionLabel } from '@/components/section-label';
import { Sheet } from '@/components/sheet';
import { useDb } from '@/db/provider';
import { categories, receipts, wallets } from '@/db/schema';
import { formatMoney, parseAmount, splitMoney } from '@/domain/money';
import { toLocalDate } from '@/domain/period';
import { askText } from '@/features/prompt/store';
import { useReceipt } from '@/features/receipt/store';
import { useDraft } from '@/features/transactions/draft';
import { dateTimeLabel } from '@/features/transactions/labels';
import { saveDraft } from '@/features/transactions/save-draft';
import { categoryIdByKey, resolveWallet, ruleCategory } from '@/features/transactions/service';
import { uuidv7 } from '@/lib/id';
import { fonts, type, useTheme } from '@/theme';

/** ADD-09 — Fiş önizleme. */
export default function ReceiptPreview() {
  const { colors } = useTheme();
  const d = useDb();
  const { photo, parsed } = useReceipt();
  const draft = useDraft();
  const { data: cat } = useLiveQuery(d.select().from(categories).where(eq(categories.id, draft.categoryId ?? '')), [draft.categoryId]);
  const { data: wal } = useLiveQuery(d.select().from(wallets).where(eq(wallets.id, draft.walletId ?? '')), [draft.walletId]);

  useEffect(() => {
    if (!parsed) return;
    (async () => {
      const wallet = await resolveWallet(d, '');
      useDraft.getState().reset({
        kind: 'expense',
        amount: parsed.total ?? 0,
        merchant: parsed.merchant,
        date: parsed.date ?? new Date(),
        walletId: wallet?.id ?? null,
        categoryId: (await ruleCategory(d, parsed.merchant)) ?? (parsed as { categoryId?: string | null }).categoryId ?? (await categoryIdByKey(d, 'market')),
        source: 'manual',
      });
    })();
  }, [d, parsed]);

  if (!parsed) return null;
  const { whole, fraction } = splitMoney(draft.amount);
  const shown = parsed.items.slice(0, 4);
  const rest = parsed.items.slice(4);

  const save = async () => {
    const rid = uuidv7();
    await d.insert(receipts).values({ id: rid, merchant: parsed.merchant, totalMinor: draft.amount, vatMinor: parsed.vat, localDate: toLocalDate(draft.date), items: parsed.items, ocrSource: (parsed as { ai?: boolean }).ai ? 'device+ai_text' : 'device' });
    if (photo) {
      try {
        new File(photo).delete();
      } catch {}
    }
    useDraft.getState().set({ source: 'manual' });
    await saveDraft(d, cat[0]?.name);
  };

  return (
    <Sheet title="Fiş" top={90}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 14 }}>
        <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
          {photo ? <Image source={{ uri: photo }} style={{ width: 56, height: 76, borderRadius: 6, borderWidth: 1, borderColor: colors.borderSubtle }} /> : null}
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={[type.screenTitle, { color: colors.textPrimary }]}>{draft.merchant ?? 'Fiş'}</Text>
            <Text style={[type.meta, { color: colors.textSecondary }]}>{dateTimeLabel(draft.date)}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 1 }}>
              <Text style={[type.rowAmount, { color: colors.textPrimary }]}>−{whole}</Text>
              <Text style={[type.rowCents, { color: colors.textSecondary }]}>{fraction}</Text>
            </View>
          </View>
        </View>
        <View style={{ borderRadius: 12, borderWidth: 1, borderColor: colors.borderSubtle, backgroundColor: colors.surface, overflow: 'hidden' }}>
          <MenuRow
            icon="magaza"
            title="Mağaza"
            value={draft.merchant ?? 'Ekle'}
            onPress={() => askText({ title: 'Mağaza', initial: draft.merchant ?? '', onSubmit: (v) => useDraft.getState().set({ merchant: v }) })}
          />
          <Divider />
          <MenuRow
            icon="doviz"
            title="Tutar"
            value={draft.amount ? formatMoney(draft.amount) : 'Gir'}
            onPress={() =>
              askText({
                title: 'Tutar',
                numeric: true,
                suffix: '₺',
                initial: draft.amount ? String(draft.amount / 100).replace('.', ',') : '',
                onSubmit: (v) => {
                  const minor = parseAmount(v);
                  if (minor) useDraft.getState().set({ amount: minor });
                },
              })
            }
          />
          <Divider />
          <MenuRow icon="kategori" title="Kategori" value={cat[0]?.name ?? 'Seç'} onPress={() => router.push('/add/pick-category')} />
          <Divider />
          <MenuRow icon="kart" title="Cüzdan" value={wal[0]?.name ?? 'Seç'} onPress={() => router.push('/add/pick-wallet')} />
          <Divider />
          <MenuRow icon="takvim" title="Tarih" value={dateTimeLabel(draft.date)} onPress={() => router.push('/add/pick-date')} />
        </View>
        {parsed.items.length ? (
          <>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4 }}>
              <SectionLabel>Kalemler</SectionLabel>
              <Text style={[type.meta, { color: colors.textSecondary }]}>{parsed.items.length} kalem</Text>
            </View>
            <View style={{ paddingVertical: 6, borderRadius: 12, backgroundColor: colors.canvas }}>
              {shown.map((i, k) => (
                <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, paddingHorizontal: 14 }}>
                  <Text style={[type.note, { color: colors.textPrimary, fontFamily: fonts.medium }]}>{i.name}</Text>
                  <Text style={[type.note, { color: colors.textSecondary }]}>{formatMoney(i.price)}</Text>
                </View>
              ))}
              {rest.length ? (
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, paddingHorizontal: 14 }}>
                  <Text style={[type.note, { color: colors.textSecondary }]}>{rest.length} kalem daha</Text>
                  <Text style={[type.note, { color: colors.textSecondary }]}>{formatMoney(rest.reduce((s, i) => s + i.price, 0))}</Text>
                </View>
              ) : null}
            </View>
          </>
        ) : null}
        {parsed.total === null ? <Text style={[type.note, { color: colors.brandStrong }]}>Toplamı okuyamadım; tutara dokunup gir.</Text> : null}
        <Text style={[type.meta, { color: colors.textSecondary }]}>Fiş fotoğrafı kaydettikten sonra silinir.</Text>
      </ScrollView>
      <PrimaryButton label="Kaydet" onPress={save} disabled={!draft.amount || !draft.walletId} />
    </Sheet>
  );
}
