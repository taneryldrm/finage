import { eq } from 'drizzle-orm';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { MenuRow } from '@/components/menu-row';
import { PrimaryButton } from '@/components/primary-button';
import { SecondaryButton } from '@/components/secondary-button';
import { Sheet } from '@/components/sheet';
import { SwitchRow } from '@/components/switch';
import { TextField } from '@/components/text-field';
import { useDb } from '@/db/provider';
import { categories, limits } from '@/db/schema';
import { formatMoney, parseAmount } from '@/domain/money';
import { useCategoryAverages, useLimits } from '@/features/limits/queries';
import { useDraft } from '@/features/transactions/draft';
import { uuidv7 } from '@/lib/id';
import { type, useTheme } from '@/theme';

/** LIM-02 — Limit ekle / düzenle. Category comes from the shared category picker; empty = total limit. */
export default function NewLimit() {
  const { colors } = useTheme();
  const d = useDb();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { key } = useLimits();
  const avgs = useCategoryAverages();
  const categoryId = useDraft((s) => s.categoryId);
  const [catName, setCatName] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const [rollover, setRollover] = useState(false);

  useEffect(() => {
    useDraft.getState().reset({ kind: 'expense' });
    if (!id) return;
    d.select().from(limits).where(eq(limits.id, id)).then(([l]) => {
      if (!l) return;
      useDraft.getState().set({ categoryId: l.categoryId });
      setAmount(String(Math.round(l.amountMinor / 100)));
      setRollover(l.rollover);
    });
  }, [d, id]);
  useEffect(() => {
    if (!categoryId) return setCatName(null);
    d.select().from(categories).where(eq(categories.id, categoryId)).then(([c]) => setCatName(c?.name ?? null));
  }, [d, categoryId]);

  const avg = categoryId ? avgs.get(categoryId) : undefined;
  const save = async () => {
    const minor = parseAmount(amount);
    if (!minor) return;
    const row = { scope: categoryId ? ('category' as const) : ('total' as const), categoryId, amountMinor: minor, rollover, updatedAt: new Date().toISOString() };
    if (id) await d.update(limits).set(row).where(eq(limits.id, id));
    else await d.insert(limits).values({ ...row, id: uuidv7(), startsPeriodKey: key });
    router.back();
  };
  const remove = async () => {
    if (id) await d.update(limits).set({ deletedAt: new Date().toISOString() }).where(eq(limits.id, id));
    router.back();
  };

  return (
    <Sheet title={id ? 'Limiti düzenle' : 'Limit ekle'} top={250}>
      <View style={{ borderRadius: 12, borderWidth: 1, borderColor: colors.borderSubtle, backgroundColor: colors.surface, overflow: 'hidden' }}>
        <MenuRow icon="kategori" title="Kategori" value={catName ?? 'Tüm harcamalar'} onPress={() => router.push('/add/pick-category')} />
      </View>
      <TextField label="Aylık limit" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" suffix="₺" placeholder="0" />
      {avg ? <Text style={[type.meta, { color: colors.textSecondary }]}>Son 3 ay ortalaman: {formatMoney(avg, { cents: false })}</Text> : null}
      <View style={{ borderRadius: 12, borderWidth: 1, borderColor: colors.borderSubtle, overflow: 'hidden' }}>
        <SwitchRow title="Devretsin" subtitle="Harcanmayan tutar sonraki aya eklenir" value={rollover} onChange={setRollover} />
      </View>
      <View style={{ flex: 1 }} />
      <PrimaryButton label="Kaydet" onPress={save} disabled={!parseAmount(amount)} />
      {id ? (
        <View style={{ flexDirection: 'row' }}>
          <SecondaryButton label="Limiti kaldır" tone="danger" onPress={remove} />
        </View>
      ) : null}
    </Sheet>
  );
}
