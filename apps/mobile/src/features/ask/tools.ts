import type { DB } from '@/db/client';
import { rawDb } from '@/db/client';
import { holding, valueOf } from '@/domain/assets';
import { addDaysLocal, periodKey, periodStart, toLocalDate } from '@/domain/period';
import { qtyToMinor } from '@/features/debts/queries';
import { addTransactions, proposeDelete, proposeUpdate, runManageTool, type ChatAction } from './actions';
import { isManageTool } from './manage';

/**
 * On-device executors for the Finage'a Sor tools (docs/05 §5, apps/web/src/ai/ask.ts ASK_TOOLS).
 * Read tools return aggregates or at most 50 lightweight rows, amounts in TL — never notes (SYS-06 promise).
 * Write tools live in ./actions.
 */

type Period = 'today' | 'yesterday' | 'this_week' | 'last_week' | 'this_month' | 'last_month' | 'last_3_months' | 'last_6_months' | 'this_year' | 'last_year' | 'custom';
type Filters =
  | { category?: string; wallet?: string; merchant?: string; type?: 'expense' | 'income'; from?: string; to?: string; min_amount?: number; max_amount?: number }
  | undefined;

const tl = (minor: number) => Math.round(minor) / 100;

function range(p: Period, monthStartDay: number, f?: Filters): { from: string; to: string } {
  const now = new Date();
  const today = toLocalDate(now);
  const tomorrow = addDaysLocal(today, 1);
  const monday = addDaysLocal(today, -((now.getDay() + 6) % 7));
  const start = periodStart(now, monthStartDay);
  const prevStart = periodStart(new Date(start.getFullYear(), start.getMonth(), start.getDate() - 1), monthStartDay);
  switch (p) {
    case 'today':
      return { from: today, to: tomorrow };
    case 'yesterday':
      return { from: addDaysLocal(today, -1), to: today };
    case 'this_week':
      return { from: monday, to: tomorrow };
    case 'last_week':
      return { from: addDaysLocal(monday, -7), to: monday };
    case 'this_month':
      return { from: toLocalDate(start), to: tomorrow };
    case 'last_month':
      return { from: toLocalDate(prevStart), to: toLocalDate(start) };
    case 'last_3_months':
      return { from: toLocalDate(new Date(start.getFullYear(), start.getMonth() - 2, start.getDate())), to: tomorrow };
    case 'last_6_months':
      return { from: toLocalDate(new Date(start.getFullYear(), start.getMonth() - 5, start.getDate())), to: tomorrow };
    case 'this_year':
      return { from: `${now.getFullYear()}-01-01`, to: tomorrow };
    case 'last_year':
      return { from: `${now.getFullYear() - 1}-01-01`, to: `${now.getFullYear()}-01-01` };
    case 'custom':
      return { from: f?.from ?? toLocalDate(start), to: f?.to ? addDaysLocal(f.to, 1) : tomorrow };
    default:
      return { from: toLocalDate(start), to: tomorrow };
  }
}

function where(p: Period, msd: number, f: Filters) {
  const r = range(p, msd, f);
  const clauses = ['t.deleted_at IS NULL', "t.type IN ('expense','income')", 't.local_date >= ?', 't.local_date < ?'];
  const args: (string | number)[] = [r.from, r.to];
  if (f?.type) (clauses.push('t.type = ?'), args.push(f.type));
  if (f?.category) (clauses.push('(c.name LIKE ? OR c.system_key = ?)'), args.push(`%${f.category}%`, f.category));
  if (f?.wallet) (clauses.push('w.name LIKE ?'), args.push(`%${f.wallet}%`));
  if (f?.merchant) (clauses.push('(t.merchant_normalized LIKE ? OR t.note LIKE ?)'), args.push(`%${f.merchant}%`, `%${f.merchant}%`));
  if (typeof f?.min_amount === 'number') (clauses.push('t.amount_base_minor >= ?'), args.push(Math.round(f.min_amount * 100)));
  if (typeof f?.max_amount === 'number') (clauses.push('t.amount_base_minor <= ?'), args.push(Math.round(f.max_amount * 100)));
  return { sql: clauses.join(' AND '), args, range: r };
}

const FROM = 'FROM transactions t LEFT JOIN categories c ON c.id = t.category_id LEFT JOIN wallets w ON w.id = t.wallet_id';

function spending(input: { period: Period; group_by: string; filters?: Filters }, msd: number) {
  const db = rawDb();
  const w = where(input.period, msd, input.filters);
  const groupExpr: Record<string, string> = {
    category: "COALESCE(c.name, 'Diğer')",
    wallet: "COALESCE(w.name, '—')",
    merchant: "COALESCE(t.merchant_normalized, c.name, 'Diğer')",
    day: 't.local_date',
    week: "strftime('%Y-%W', t.local_date)",
    month: "substr(t.local_date, 1, 7)",
    none: "'Toplam'",
  };
  const g = groupExpr[input.group_by] ?? groupExpr.none;
  const rows = db.getAllSync<{ k: string; type: string; total: number; n: number }>(
    `SELECT ${g} AS k, t.type AS type, SUM(t.amount_base_minor) AS total, COUNT(*) AS n ${FROM} WHERE ${w.sql} GROUP BY k, t.type ORDER BY total DESC LIMIT 30`,
    w.args,
  );
  return { from: w.range.from, to: addDaysLocal(w.range.to, -1), groups: rows.map((r) => ({ key: r.k, type: r.type, total_tl: tl(r.total), count: r.n, avg_tl: tl(r.total / Math.max(1, r.n)) })) };
}

function list(input: { period: Period; filters?: Filters; limit: number }, msd: number) {
  const w = where(input.period, msd, input.filters);
  const limit = Math.min(50, input.limit || 20);
  const rows = rawDb().getAllSync<{ id: string; d: string; a: number; type: string; c: string | null; w: string | null; m: string | null; plan: string | null }>(
    `SELECT t.id AS id, t.local_date AS d, t.amount_base_minor AS a, t.type AS type, c.name AS c, w.name AS w, t.merchant_normalized AS m, t.installment_plan_id AS plan ${FROM} WHERE ${w.sql} ORDER BY t.local_date DESC, t.occurred_at DESC LIMIT ?`,
    [...w.args, limit],
  );
  const total = rawDb().getFirstSync<{ n: number }>(`SELECT COUNT(*) AS n ${FROM} WHERE ${w.sql}`, w.args)?.n ?? rows.length;
  return {
    from: w.range.from,
    to: addDaysLocal(w.range.to, -1),
    total_count: total,
    rows: rows.map((r) => ({ id: r.id, date: r.d, type: r.type, amount_tl: tl(r.a), category: r.c, wallet: r.w, merchant: r.m, installment: !!r.plan })),
  };
}

function compare(input: { a: Period; b: Period; group_by: string }, msd: number) {
  const sum = (p: Period) => spending({ period: p, group_by: input.group_by === 'category' ? 'category' : 'none', filters: { type: 'expense' } }, msd);
  const a = sum(input.a);
  const b = sum(input.b);
  return { a: { from: a.from, to: a.to, groups: a.groups }, b: { from: b.from, to: b.to, groups: b.groups } };
}

function limits(msd: number) {
  const db = rawDb();
  const start = toLocalDate(periodStart(new Date(), msd));
  const key = periodKey(new Date(), msd);
  const rows = db.getAllSync<{ name: string | null; amount: number; cid: string | null }>(
    "SELECT c.name AS name, l.amount_minor AS amount, l.category_id AS cid FROM limits l LEFT JOIN categories c ON c.id = l.category_id WHERE l.deleted_at IS NULL AND l.starts_period_key <= ?",
    [key],
  );
  return rows.map((r) => {
    const spent =
      db.getFirstSync<{ s: number }>(
        `SELECT COALESCE(SUM(amount_base_minor),0) AS s FROM transactions WHERE deleted_at IS NULL AND type='expense' AND local_date >= ? AND local_date <= ? ${r.cid ? 'AND category_id = ?' : ''}`,
        r.cid ? [start, toLocalDate(new Date()), r.cid] : [start, toLocalDate(new Date())],
      )?.s ?? 0;
    return { period_start: start, limit: r.name ?? 'Toplam', limit_tl: tl(r.amount), spent_tl: tl(spent), used_pct: Math.round((spent / Math.max(1, r.amount)) * 100) };
  });
}

function goals(name?: string) {
  const db = rawDb();
  const rows = db.getAllSync<{ id: string; name: string; target: number; date: string | null; status: string; wallet: string | null }>(
    'SELECT id, name, target_minor AS target, target_date AS date, status, linked_wallet_id AS wallet FROM goals WHERE deleted_at IS NULL',
  );
  return rows
    .filter((g) => !name || g.name.toLocaleLowerCase('tr-TR').includes(name.toLocaleLowerCase('tr-TR')))
    .map((g) => {
      const saved = db.getFirstSync<{ s: number }>('SELECT COALESCE(SUM(amount_minor),0) AS s FROM goal_contributions WHERE goal_id = ? AND deleted_at IS NULL', [g.id])?.s ?? 0;
      return { goal: g.name, target_tl: tl(g.target), saved_tl: tl(saved), pct: Math.round((saved / Math.max(1, g.target)) * 100), target_date: g.date, status: g.status, linked_wallet: !!g.wallet };
    });
}

function netWorth(breakdown: boolean) {
  const db = rawDb();
  const assets = db.getAllSync<{ id: string; type: string; code: string; name: string; manual: number | null }>('SELECT id, type, code, name, manual_price_minor AS manual FROM assets WHERE deleted_at IS NULL');
  const out = assets.map((a) => {
    const trades = db.getAllSync<{ side: 'buy' | 'sell'; qty: number; unitPriceMinor: number; feeMinor: number }>(
      'SELECT side, qty, unit_price_minor AS unitPriceMinor, fee_minor AS feeMinor FROM asset_trades WHERE asset_id = ? AND deleted_at IS NULL ORDER BY local_date',
      [a.id],
    );
    const h = holding(trades as never);
    const px = db.getFirstSync<{ p: number }>('SELECT price_minor AS p FROM prices WHERE code = ? ORDER BY as_of DESC LIMIT 1', [a.code])?.p ?? a.manual ?? trades.at(-1)?.unitPriceMinor ?? 0;
    const value = valueOf(h.qty, px);
    return { name: a.name, type: a.type, value_tl: tl(value), cost_tl: tl(h.cost), pnl_tl: tl(value - h.cost), pnl_pct: h.cost ? Math.round(((value - h.cost) / h.cost) * 1000) / 10 : 0 };
  }).filter((a) => a.value_tl > 0);
  const total = out.reduce((s, a) => s + a.value_tl, 0);
  const byType: Record<string, number> = {};
  for (const a of out) byType[a.type] = (byType[a.type] ?? 0) + a.value_tl;
  return { total_tl: Math.round(total * 100) / 100, by_type: byType, ...(breakdown ? { assets: out.slice(0, 20) } : {}) };
}

function subscriptionsList() {
  return rawDb()
    .getAllSync<{ name: string; a: number; cycle: string; next: string }>("SELECT name, amount_minor AS a, cycle, next_renewal_date AS next FROM subscriptions WHERE deleted_at IS NULL AND status = 'active'")
    .map((s) => ({ service: s.name, amount_tl: tl(s.a), cycle: s.cycle, next: s.next }));
}

function upcoming(days: number) {
  const today = toLocalDate(new Date());
  const until = addDaysLocal(today, Math.min(90, days));
  const db = rawDb();
  const subs = db.getAllSync<{ t: string; a: number; d: string }>("SELECT name AS t, amount_minor AS a, next_renewal_date AS d FROM subscriptions WHERE deleted_at IS NULL AND status='active' AND next_renewal_date BETWEEN ? AND ?", [today, until]);
  const tx = db.getAllSync<{ t: string | null; a: number; d: string; type: string }>(
    'SELECT merchant_normalized AS t, amount_base_minor AS a, local_date AS d, type FROM transactions WHERE deleted_at IS NULL AND local_date > ? AND local_date <= ? ORDER BY local_date LIMIT 20',
    [today, until],
  );
  return [...subs.map((s) => ({ title: s.t, amount_tl: tl(s.a), date: s.d, kind: 'subscription' })), ...tx.map((x) => ({ title: x.t ?? 'Taksit', amount_tl: tl(x.a), date: x.d, kind: x.type }))]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 20);
}

/** Wallet balances up to today plus future-dated (installments, scheduled) net effect — same math as useWalletsWithBalance. */
export function walletBalances() {
  const db = rawDb();
  const today = toLocalDate(new Date());
  const ws = db.getAllSync<{ id: string; name: string; type: string; init: number; limit: number | null }>(
    'SELECT id, name, type, initial_balance_minor AS init, credit_limit_minor AS "limit" FROM wallets WHERE deleted_at IS NULL AND archived_at IS NULL ORDER BY sort_order',
  );
  const flows = db.getAllSync<{ w: string; tw: string | null; type: string; future: number; a: number; ta: number }>(
    `SELECT wallet_id AS w, to_wallet_id AS tw, type, (local_date > ?) AS future, SUM(amount_minor) AS a, SUM(COALESCE(to_amount_minor, amount_minor)) AS ta
     FROM transactions WHERE deleted_at IS NULL GROUP BY wallet_id, to_wallet_id, type, (local_date > ?)`,
    [today, today],
  );
  const now = new Map<string, number>();
  const later = new Map<string, number>();
  for (const f of flows) {
    const m = f.future ? later : now;
    const add = (id: string | null, v: number) => id && m.set(id, (m.get(id) ?? 0) + v);
    if (f.type === 'income' || f.type === 'adjustment') add(f.w, f.a);
    else if (f.type === 'expense') add(f.w, -f.a);
    else if (f.type === 'transfer') (add(f.w, -f.a), add(f.tw, f.ta));
  }
  return ws.map((w) => ({
    name: w.name,
    type: w.type,
    balance_tl: tl(w.init + (now.get(w.id) ?? 0)),
    pending_tl: tl(later.get(w.id) ?? 0),
    ...(w.limit ? { credit_limit_tl: tl(w.limit) } : {}),
  }));
}

function debtsList() {
  const db = rawDb();
  const rows = db.getAllSync<{ id: string; who: string; dir: string; unit: string; qty: number; date: string; due: string | null }>(
    "SELECT id, counterparty_name AS who, direction AS dir, unit, amount_qty AS qty, local_date AS date, due_date AS due FROM debts WHERE deleted_at IS NULL AND status = 'open'",
  );
  return rows.map((r) => {
    const paid = db.getFirstSync<{ s: number }>('SELECT COALESCE(SUM(amount_qty),0) AS s FROM debt_payments WHERE debt_id = ? AND deleted_at IS NULL', [r.id])?.s ?? 0;
    const total = qtyToMinor(r.qty);
    const remaining = total - qtyToMinor(paid);
    return { person: r.who, direction: r.dir === 'lent' ? 'alacak (ben verdim)' : 'borç (ben aldım)', unit: r.unit, total_tl: tl(total), remaining_tl: tl(remaining), date: r.date, due: r.due };
  });
}

function recurringList() {
  const db = rawDb();
  const rows = db.getAllSync<{ t: string; f: string; next: string; mode: string; paused: string | null }>(
    'SELECT template AS t, frequency AS f, next_run_date AS next, mode, paused_at AS paused FROM recurring_rules WHERE deleted_at IS NULL',
  );
  const cats = new Map(db.getAllSync<{ id: string; name: string }>('SELECT id, name FROM categories').map((c) => [c.id, c.name]));
  const ws = new Map(db.getAllSync<{ id: string; name: string }>('SELECT id, name FROM wallets').map((w) => [w.id, w.name]));
  return rows.map((r) => {
    const t = JSON.parse(r.t) as { type: string; amount: number; walletId: string; categoryId: string | null; merchant: string | null };
    return { title: t.merchant ?? (t.categoryId ? cats.get(t.categoryId) : null) ?? 'Diğer', type: t.type, amount_tl: tl(t.amount), frequency: r.f, next_date: r.next, mode: r.mode, paused: !!r.paused, wallet: ws.get(t.walletId) ?? null };
  });
}

function settingsInfo() {
  const p = rawDb().getFirstSync<{ name: string | null; payday: number | null; msd: number }>("SELECT display_name AS name, payday, month_start_day AS msd FROM profile WHERE id = 'me'");
  const theme = rawDb().getFirstSync<{ v: string }>("SELECT value AS v FROM app_settings WHERE key = 'theme'")?.v;
  return { display_name: p?.name ?? null, payday: p?.payday ?? null, month_start_day: p?.msd ?? 1, theme: theme ? JSON.parse(theme) : 'system' };
}

/** This budget period's totals — sent with every question so simple ones need no tool round. */
export function monthSnapshot(msd: number) {
  const s = spending({ period: 'this_month', group_by: 'none' }, msd);
  const inc = s.groups.find((g) => g.type === 'income');
  const exp = s.groups.find((g) => g.type === 'expense');
  return { from: s.from, income_tl: inc?.total_tl ?? 0, expense_tl: exp?.total_tl ?? 0, count: (inc?.count ?? 0) + (exp?.count ?? 0) };
}

const WRITE_TOOLS = new Set(['add_transactions', 'update_transaction', 'delete_transactions']);
export const isWriteTool = (name: string) => WRITE_TOOLS.has(name) || isManageTool(name);

function runReadTool(name: string, input: Record<string, unknown>, monthStartDay: number): unknown {
  switch (name) {
    case 'get_spending_summary':
      return spending(input as never, monthStartDay);
    case 'get_transactions':
      return list(input as never, monthStartDay);
    case 'compare_periods':
      return compare(input as never, monthStartDay);
    case 'get_wallets':
      return walletBalances();
    case 'get_limit_status':
      return limits(monthStartDay);
    case 'get_goal_progress':
      return goals(input.goal as string | undefined);
    case 'get_net_worth':
      return netWorth(!!input.breakdown);
    case 'get_subscriptions':
      return subscriptionsList();
    case 'get_debts':
      return debtsList();
    case 'get_recurring':
      return recurringList();
    case 'get_settings':
      return settingsInfo();
    case 'get_upcoming':
      return upcoming(Number(input.days) || 30);
    default:
      return { error: 'unknown_tool' };
  }
}

async function runWriteTool(d: DB, name: string, input: Record<string, unknown>): Promise<{ result: unknown; actions: ChatAction[] }> {
  switch (name) {
    case 'add_transactions':
      return addTransactions(d, (input.items as never) ?? []);
    case 'update_transaction':
      return proposeUpdate(d, input as never);
    case 'delete_transactions':
      return proposeDelete(d, input as never);
    default:
      return isManageTool(name) ? runManageTool(d, name, input) : { result: { error: 'unknown_tool' }, actions: [] };
  }
}

export async function runAskTool(d: DB, name: string, input: Record<string, unknown>, monthStartDay: number): Promise<{ result: unknown; actions: ChatAction[] }> {
  try {
    if (isWriteTool(name)) return await runWriteTool(d, name, input);
    return { result: runReadTool(name, input, monthStartDay), actions: [] };
  } catch (e) {
    return { result: { ok: false, error: String(e).slice(0, 200) }, actions: [] };
  }
}
