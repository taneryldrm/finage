import { isNull, sql } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { requestWidgetUpdate } from 'react-native-android-widget';

import { useDb } from '@/db/provider';
import { transactions } from '@/db/schema';
import { toLocalDate } from '@/domain/period';
import { renderQuickAdd, WIDGET_NAME } from './quick-add-widget';
import { widgetSummary } from './summary';

/** Keeps the home-screen widget (today's total, latest entries) in step with the data while the app is open (Android). */
export function WidgetSync() {
  const d = useDb();
  const today = toLocalDate(new Date());
  const { data } = useLiveQuery(
    d
      .select({
        s: sql<number>`coalesce(sum(case when ${transactions.type} = 'expense' and ${transactions.localDate} = ${today} then ${transactions.amountBaseMinor} else 0 end), 0)`,
        n: sql<number>`count(*)`,
        last: sql<string>`max(${transactions.updatedAt})`,
      })
      .from(transactions)
      .where(isNull(transactions.deletedAt)),
    [today],
  );
  // Any add / edit / delete changes one of these, so the widget's list and total stay current.
  const key = `${data[0]?.s ?? 0}:${data[0]?.n ?? 0}:${data[0]?.last ?? ''}`;
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    widgetSummary()
      .then((summary) => requestWidgetUpdate({ widgetName: WIDGET_NAME, renderWidget: (info) => renderQuickAdd(summary, info.height) }))
      .catch(() => {});
  }, [key]);
  return null;
}
