import { and, asc, eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { OptionRow } from '@/components/option-row';
import { Sheet } from '@/components/sheet';
import { useDb } from '@/db/provider';
import { categories } from '@/db/schema';
import { useDraft } from '@/features/transactions/draft';

/** Category picker used by ADD-02 / ADD-03. */
export default function PickCategory() {
  const d = useDb();
  const kind = useDraft((s) => (s.kind === 'income' ? 'income' : 'expense'));
  const selected = useDraft((s) => s.categoryId);
  const { data } = useLiveQuery(
    d
      .select()
      .from(categories)
      .where(and(eq(categories.kind, kind), eq(categories.isHidden, false)))
      .orderBy(asc(categories.sortOrder)),
    [kind],
  );
  return (
    <Sheet title="Kategori" top={150}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 8 }} showsVerticalScrollIndicator={false}>
        {data.map((c) => (
          <OptionRow
            key={c.id}
            title={c.name}
            selected={c.id === selected}
            onPress={() => {
              useDraft.getState().set({ categoryId: c.id });
              router.back();
            }}
          />
        ))}
        <View style={{ height: 8 }} />
      </ScrollView>
    </Sheet>
  );
}
