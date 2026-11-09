import { desc, eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { Text } from 'react-native';

import { Group } from '@/components/group';
import { ListRow } from '@/components/list-row';
import { Page } from '@/components/page';
import { TopBar } from '@/components/top-bar';
import { useDb } from '@/db/provider';
import { categories, merchantRules } from '@/db/schema';
import { type, useTheme } from '@/theme';

/** CAT-03 — Öğrenilen kurallar. */
export default function Rules() {
  const { colors } = useTheme();
  const d = useDb();
  const { data } = useLiveQuery(
    d.select({ r: merchantRules, category: categories.name }).from(merchantRules).leftJoin(categories, eq(categories.id, merchantRules.categoryId)).orderBy(desc(merchantRules.hits)),
  );
  return (
    <Page>
      <TopBar title="Öğrenilen kurallar" />
      <Text style={[type.meta, { color: colors.textSecondary }]}>
        Bir kaydın kategorisini düzelttiğinde hatırlarım ve aynı yerden gelen sonraki kayıtları doğrudan o kategoriye koyarım. Bu kurallar sadece bu telefonda saklanır.
      </Text>
      {data.length ? (
        <Group title="Kurallar" count={String(data.length)}>
          {data.map(({ r, category }) => (
            <ListRow
              key={r.id}
              icon="kategori"
              title={r.merchantNormalized}
              meta={`→ ${category ?? '?'} · ${r.hits} kez kullanıldı`}
              value="Sil"
              valueColor={colors.brandStrong}
              onPress={async () => { await d.delete(merchantRules).where(eq(merchantRules.id, r.id)); }}
            />
          ))}
        </Group>
      ) : (
        <Text style={[type.rowTitle, { color: colors.textSecondary }]}>Henüz öğrenilmiş bir kural yok.</Text>
      )}
    </Page>
  );
}
