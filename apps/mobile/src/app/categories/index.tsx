import { and, count, eq, inArray, isNull, notInArray, or } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, View } from 'react-native';

import { Card, Group } from '@/components/group';
import { ListRow } from '@/components/list-row';
import { MenuRow } from '@/components/menu-row';
import { Page } from '@/components/page';
import { Segmented } from '@/components/segmented';
import { TextAction } from '@/components/text-action';
import { TopBar } from '@/components/top-bar';
import { useDb } from '@/db/provider';
import { askText } from '@/features/prompt/store';
import { categories, transactions } from '@/db/schema';
import { uuidv7 } from '@/lib/id';
import { useTheme } from '@/theme';
import { categoryIcon } from '@/domain/categories';

const SYSTEM_HIDDEN = ['adjustment', 'transfer', 'goal_contribution'];

/** CAT-01 — Kategoriler. */
export default function Categories() {
  const { colors } = useTheme();
  const d = useDb();
  const [kind, setKind] = useState<'expense' | 'income'>('expense');
  const { data: cats } = useLiveQuery(
    d
      .select()
      .from(categories)
      // User categories have no systemKey; `NULL NOT IN (...)` is NULL in SQL and would hide them.
      .where(and(eq(categories.kind, kind), isNull(categories.deletedAt), or(isNull(categories.systemKey), notInArray(categories.systemKey, SYSTEM_HIDDEN))))
      .orderBy(categories.sortOrder),
    [kind],
  );
  const { data: counts } = useLiveQuery(
    d.select({ id: transactions.categoryId, n: count() }).from(transactions).where(and(isNull(transactions.deletedAt), inArray(transactions.type, ['expense', 'income']))).groupBy(transactions.categoryId),
  );
  const n = (id: string) => counts.find((c) => c.id === id)?.n ?? 0;
  const visible = cats.filter((c) => !c.isHidden);
  const hidden = cats.filter((c) => c.isHidden);
  const toggleHidden = async (id: string, isHidden: boolean) => {
    await d.update(categories).set({ isHidden }).where(eq(categories.id, id));
  };
  const add = () =>
    askText({
      title: 'Yeni kategori',
      label: 'Kategori adı',
      confirm: 'Ekle',
      onSubmit: async (name) => {
        await d.insert(categories).values({ id: uuidv7(), kind, name, sortOrder: 100 + cats.length });
      },
    });
  const options = (c: (typeof cats)[number]) =>
    Alert.alert(c.name, `${n(c.id)} işlem`, [
      { text: 'Gizle', onPress: () => toggleHidden(c.id, true) },
      {
        text: 'Yeniden adlandır',
        onPress: () =>
          askText({
            title: 'Yeniden adlandır',
            label: 'Yeni ad',
            initial: c.name,
            onSubmit: async (name) => {
              await d.update(categories).set({ name }).where(eq(categories.id, c.id));
            },
          }),
      },
      ...(c.systemKey
        ? []
        : [
            {
              text: 'Sil',
              style: 'destructive' as const,
              onPress: async () => {
                // Past transactions keep their row; they show as "Diğer" once the category is gone.
                await d.update(categories).set({ deletedAt: new Date().toISOString() }).where(eq(categories.id, c.id));
              },
            },
          ]),
      { text: 'Vazgeç', style: 'cancel' },
    ]);

  return (
    <Page>
      <TopBar title="Kategoriler" right={<TextAction label="Ekle" onPress={add} />} />
      <Segmented<'expense' | 'income'>
        options={[
          { value: 'income', label: 'Gelir' },
          { value: 'expense', label: 'Gider' },
        ]}
        value={kind}
        onChange={setKind}
      />
      <Group title={kind === 'expense' ? 'Gider' : 'Gelir'} count={String(visible.length)}>
        {visible.map((c) => (
          <ListRow key={c.id} icon={categoryIcon(c.systemKey)} title={c.name} meta={`${n(c.id)} işlem`} onPress={() => options(c)} />
        ))}
      </Group>
      {hidden.length ? (
        <Group title="Gizli" count={String(hidden.length)}>
          {hidden.map((c) => (
            <ListRow key={c.id} icon={categoryIcon(c.systemKey)} title={c.name} meta="Gizli · seçicilerde görünmez" value="Göster" valueColor={colors.brandStrong} onPress={() => toggleHidden(c.id, false)} />
          ))}
        </Group>
      ) : null}
      <Card>
        <MenuRow icon="oneri" title="Öğrenilen kurallar" onPress={() => router.push('/categories/rules')} />
      </Card>
      <View />
    </Page>
  );
}
