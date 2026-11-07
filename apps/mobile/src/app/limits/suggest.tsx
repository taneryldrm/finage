import { and, eq, isNull } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Group } from '@/components/group';
import { Hero } from '@/components/hero';
import { ListRow } from '@/components/list-row';
import { Page } from '@/components/page';
import { PrimaryButton } from '@/components/primary-button';
import { SecondaryButton } from '@/components/secondary-button';
import { useToast } from '@/components/toast';
import { TopBar } from '@/components/top-bar';
import { useDb } from '@/db/provider';
import { goals, limits } from '@/db/schema';
import { formatMoney } from '@/domain/money';
import { useCategoryAverages, useExpenseCategories, useLimits } from '@/features/limits/queries';
import { uuidv7 } from '@/lib/id';
import { type, useTheme } from '@/theme';

const lira = (k: number) => formatMoney(k, { cents: false });
/** Suggested limit: 5% under the 3-month average, rounded up to 100 ₺ (numbers are computed here, docs/05 ADR-C). */
const suggest = (avg: number) => Math.ceil((avg * 0.95) / 10000) * 10000;

/** LIM-03 — Limit önerisi. */
export default function LimitSuggest() {
  const { colors } = useTheme();
  const d = useDb();
  const avgs = useCategoryAverages();
  const cats = useExpenseCategories();
  const { list, key } = useLimits();
  const { data: goal } = useLiveQuery(d.select().from(goals).where(and(eq(goals.status, 'active'), isNull(goals.deletedAt))).limit(1));
  const items = cats
    .map((c) => ({ c, avg: avgs.get(c.id) ?? 0 }))
    .filter((x) => x.avg > 0)
    .sort((a, b) => b.avg - a.avg)
    .slice(0, 5)
    .map((x) => ({ ...x, s: suggest(x.avg) }));
  const total = items.reduce((s, x) => s + x.s, 0);
  const saved = items.reduce((s, x) => s + (x.avg - x.s), 0);

  const apply = async () => {
    for (const x of items) {
      const existing = list.find((l) => l.categoryId === x.c.id);
      if (existing) await d.update(limits).set({ amountMinor: x.s, source: 'ai' }).where(eq(limits.id, existing.id));
      else await d.insert(limits).values({ id: uuidv7(), scope: 'category', categoryId: x.c.id, amountMinor: x.s, source: 'ai', startsPeriodKey: key });
    }
    useToast.getState().show(`${items.length} limit uygulandı`);
    router.back();
  };

  return (
    <Page>
      <TopBar title="Limit önerisi" />
      <Hero value={total} label="Aylık" strong="Önerilen toplam" sub="Son 3 ayına ve hedeflerine göre" />
      {items.length ? (
        <Group title="Finage önerisi" count={`${items.length} kategori`}>
          {items.map((x) => (
            <ListRow key={x.c.id} icon="kategori" title={x.c.name} meta={`Son 3 ay: ${lira(x.avg)}`} value={lira(x.s)} subValue={x.avg - x.s > 0 ? `−${lira(x.avg - x.s)}` : undefined} />
          ))}
        </Group>
      ) : (
        <Text style={[type.rowTitle, { color: colors.textSecondary }]}>Öneri için en az bir aylık harcama kaydı gerekiyor.</Text>
      )}
      {goal[0] && saved > 0 ? (
        <Text style={[type.note, { color: colors.textSecondary }]}>
          Bu dağılımla {goal[0].name} hedefine ayda {lira(saved)} daha fazla ayırabilirsin.
        </Text>
      ) : null}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <SecondaryButton label="Düzenle" onPress={() => router.back()} />
        <View style={{ flex: 1 }}>
          <PrimaryButton label="Uygula" onPress={apply} disabled={!items.length} />
        </View>
      </View>
    </Page>
  );
}
