import { openDatabase, rawDb } from '@/db/client';
import { formatMoney } from '@/domain/money';
import { addDaysLocal, fromLocalDate, MONTHS_SHORT, toLocalDate } from '@/domain/period';
import type { WidgetSummary } from './quick-add-widget';

const lira = (m: number) => formatMoney(m, { cents: false });

function dayLabel(local: string, today: string) {
  if (local === today) return 'Bugün';
  if (local === addDaysLocal(today, -1)) return 'Dün';
  const d = fromLocalDate(local);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
}

/** Today's spending and the latest entries for the widget. Hidden when the app lock is on — the home screen is not private. */
export async function widgetSummary(): Promise<WidgetSummary> {
  try {
    await openDatabase();
    const db = rawDb();
    const lock = db.getFirstSync<{ v: string }>("SELECT value AS v FROM app_settings WHERE key = 'app_lock'")?.v;
    if (lock && JSON.parse(lock)?.on) return { spent: null, hidden: true, recent: [] };
    const today = toLocalDate(new Date());
    const s =
      db.getFirstSync<{ s: number }>(
        "SELECT COALESCE(SUM(amount_base_minor), 0) AS s FROM transactions WHERE deleted_at IS NULL AND type = 'expense' AND local_date = ?",
        [today],
      )?.s ?? 0;
    const rows = db.getAllSync<{ type: string; a: number; m: string | null; c: string | null; d: string }>(
      `SELECT t.type AS type, t.amount_base_minor AS a, t.merchant_normalized AS m, c.name AS c, t.local_date AS d
       FROM transactions t LEFT JOIN categories c ON c.id = t.category_id
       WHERE t.deleted_at IS NULL AND t.type IN ('expense','income') AND t.local_date <= ?
       ORDER BY t.local_date DESC, t.occurred_at DESC LIMIT 4`,
      [today],
    );
    return {
      spent: lira(s),
      hidden: false,
      recent: rows.map((r) => ({
        title: r.m ?? r.c ?? (r.type === 'income' ? 'Gelir' : 'Gider'),
        meta: [r.m ? r.c : null, dayLabel(r.d, today)].filter(Boolean).join(' · '),
        amount: `${r.type === 'income' ? '+' : '−'}${lira(r.a)}`,
        income: r.type === 'income',
      })),
    };
  } catch {
    // DB not readable yet (first boot before unlock): show the buttons without data.
    return { spent: null, hidden: false, recent: [] };
  }
}
