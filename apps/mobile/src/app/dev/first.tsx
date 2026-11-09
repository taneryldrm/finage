import { isNull } from 'drizzle-orm';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';

import { useDb } from '@/db/provider';
import * as schema from '@/db/schema';

/** Dev/QA helper: opens `<path>` with the id of the first row of `<table>`. */
export default function First() {
  const d = useDb();
  const { table, path, nth = '0' } = useLocalSearchParams<{ table: string; path: string; nth?: string }>();
  useEffect(() => {
    const t = table ? (schema as Record<string, any>)[table] : undefined;
    if (!__DEV__ || !t || !path) return void router.replace('/home');
    const q = 'deletedAt' in t ? d.select().from(t).where(isNull(t.deletedAt)) : d.select().from(t);
    q.then((rows: Record<string, any>[]) => {
      const row = rows[Number(nth)];
      if (row) router.replace(path.replace('[id]', row.id) as Href);
    });
  }, [d, table, path, nth]);
  return <View />;
}
