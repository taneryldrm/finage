import { isNull } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { useDb } from '@/db/provider';
import { categories, recurringRules } from '@/db/schema';
import type { RecurringTemplate } from '@/domain/recurring';

export function useRules() {
  const d = useDb();
  const { data: rules } = useLiveQuery(d.select().from(recurringRules).where(isNull(recurringRules.deletedAt)).orderBy(recurringRules.nextRunDate));
  const { data: cats } = useLiveQuery(d.select().from(categories));
  return rules.map((r) => {
    const t = r.template as RecurringTemplate;
    const category = cats.find((c) => c.id === t.categoryId)?.name ?? 'Diğer';
    return { ...r, t, category, title: t.merchant ?? category };
  });
}
