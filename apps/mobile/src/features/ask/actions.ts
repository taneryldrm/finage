import { and, eq, inArray, isNull } from 'drizzle-orm';

import type { DB } from '@/db/client';
import { categories, goals, installmentPlans, limits, subscriptions, transactions, wallets } from '@/db/schema';
import { formatMoney } from '@/domain/money';
import { fromLocalDate, MONTHS_SHORT, toLocalDate } from '@/domain/period';
import { createInstallments, createTransaction, ruleCategory, softDeleteTransaction, updateTransaction, type NewTransaction } from '@/features/transactions/service';
import { isManageTool, planManage, undoGeneric, type GenericUndo } from './manage';

/**
 * Write side of Finage'a Sor. The AI asks for a change with a tool call; the phone performs it here.
 * Additions (transactions, limits, goals, subscriptions) are saved at once and can be undone from the chat card;
 * updates and deletions are only *proposed* — the chat shows a confirmation card and nothing changes until the
 * user taps "Onayla".
 */

// Legacy ops (tx/plan/limit/goal/sub) stay readable for chat cards saved by earlier builds.
type LegacyUndo = { t: 'tx'; id: string } | { t: 'plan'; id: string } | { t: 'limit'; id: string; prevMinor?: number } | { t: 'goal'; id: string } | { t: 'sub'; id: string };
export type UndoOp = LegacyUndo | GenericUndo;

export type ChatAction =
  | { kind: 'done'; label: string; undo: UndoOp[]; undone?: boolean }
  | { kind: 'confirm'; op: 'update'; label: string; id: string; next: SerializedTx; status: 'pending' | 'done' | 'cancelled' }
  | { kind: 'confirm'; op: 'delete'; label: string; ids: string[]; status: 'pending' | 'done' | 'cancelled' }
  | { kind: 'confirm'; op: 'run'; label: string; tool: string; input: Record<string, unknown>; status: 'pending' | 'done' | 'cancelled' };

type SerializedTx = Omit<NewTransaction, 'date'> & { date: string };

type Kind = 'expense' | 'income' | 'transfer';
const lower = (s: string) => s.toLocaleLowerCase('tr-TR').trim();
const minor = (tl: number) => Math.round(tl * 100);
const shortDay = (local: string) => {
  const d = fromLocalDate(local);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
};
const validDate = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(fromLocalDate(s).getTime());

/** "2026-11-09" → a Date on that day, keeping the current clock time so the entry sorts naturally. */
function atNow(local: unknown) {
  const now = new Date();
  if (!validDate(local)) return now;
  const d = fromLocalDate(local);
  d.setHours(now.getHours(), now.getMinutes(), now.getSeconds());
  return d;
}

async function categoryRows(d: DB) {
  return d.select({ id: categories.id, key: categories.systemKey, name: categories.name, kind: categories.kind }).from(categories).where(isNull(categories.deletedAt));
}

/** Category by system key, row id or (fuzzy) name, preferring the given kind. */
export async function resolveCategory(d: DB, ref: string | null | undefined, kind: Kind) {
  if (!ref || kind === 'transfer') return null;
  const rows = await categoryRows(d);
  const want = lower(ref);
  const pool = [...rows.filter((c) => c.kind === kind), ...rows.filter((c) => c.kind !== kind)];
  return (
    pool.find((c) => c.key === ref || c.id === ref) ??
    pool.find((c) => lower(c.name) === want) ??
    pool.find((c) => lower(c.name).includes(want) || want.includes(lower(c.name)))
  )?.id ?? null;
}

async function fallbackCategory(d: DB, kind: Kind) {
  if (kind === 'transfer') return null;
  const rows = await categoryRows(d);
  return rows.find((c) => c.key === (kind === 'income' ? 'other_income' : 'other_expense'))?.id ?? null;
}

/** Wallet by (fuzzy) name; without a name: income → bank, otherwise cash, else the first wallet. */
export async function resolveWalletRef(d: DB, ref: string | null | undefined, kind: Kind) {
  const all = await d.select().from(wallets).where(isNull(wallets.archivedAt)).orderBy(wallets.sortOrder);
  if (ref) {
    const want = lower(ref);
    const hit =
      all.find((w) => lower(w.name) === want) ??
      all.find((w) => lower(w.name).includes(want) || want.includes(lower(w.name))) ??
      all.find((w) => lower(w.name).split(/\s+/).some((p) => p.length >= 3 && want.includes(p)));
    if (hit) return hit;
  }
  if (kind === 'income') return all.find((w) => w.type === 'bank') ?? all.find((w) => w.type === 'cash') ?? all[0];
  return all.find((w) => w.type === 'cash') ?? all[0];
}

const KIND_LABEL: Record<Kind, string> = { expense: 'Gider', income: 'Gelir', transfer: 'Transfer' };

type TxItem = {
  type: Kind;
  amount: number;
  date?: string;
  category?: string | null;
  wallet?: string | null;
  to_wallet?: string | null;
  merchant?: string | null;
  note?: string | null;
  installments?: number;
};

export async function addTransactions(d: DB, items: TxItem[]) {
  const results: unknown[] = [];
  const actions: ChatAction[] = [];
  for (const it of (items ?? []).slice(0, 10)) {
    const kind: Kind = it.type === 'income' || it.type === 'transfer' ? it.type : 'expense';
    const amount = minor(Number(it.amount));
    if (!(amount > 0)) {
      results.push({ ok: false, error: 'invalid_amount' });
      continue;
    }
    const wallet = await resolveWalletRef(d, it.wallet, kind);
    if (!wallet) {
      results.push({ ok: false, error: 'no_wallet', hint: 'Kullanıcının hiç cüzdanı yok; önce cüzdan eklemeli.' });
      continue;
    }
    let toWalletId: string | null = null;
    if (kind === 'transfer') {
      const to = it.to_wallet ? await resolveWalletRef(d, it.to_wallet, kind) : undefined;
      if (!to || to.id === wallet.id) {
        results.push({ ok: false, error: 'transfer_needs_target_wallet' });
        continue;
      }
      toWalletId = to.id;
    }
    const merchant = it.merchant?.trim() || null;
    const categoryId = (await resolveCategory(d, it.category, kind)) ?? (await ruleCategory(d, merchant)) ?? (await fallbackCategory(d, kind));
    const date = atNow(it.date);
    const input: NewTransaction = { kind, amount, walletId: wallet.id, toWalletId, categoryId, merchant, note: it.note?.trim() || null, date, source: 'nl' };
    const n = Math.max(1, Math.min(36, Math.round(it.installments ?? 1)));
    const catName = categoryId ? (await d.select({ name: categories.name }).from(categories).where(eq(categories.id, categoryId)))[0]?.name : null;
    const title = [KIND_LABEL[kind], merchant ?? catName].filter(Boolean).join(' · ');
    if (kind === 'expense' && n > 1) {
      const planId = await createInstallments(d, input, n);
      actions.push({ kind: 'done', label: `${title} · ${formatMoney(amount)} · ${n} taksit`, undo: [{ t: 'plan', id: planId }] });
      results.push({ ok: true, saved: { type: kind, amount_tl: amount / 100, installments: n, category: catName, wallet: wallet.name, date: toLocalDate(date) } });
    } else {
      const id = await createTransaction(d, input);
      actions.push({ kind: 'done', label: `${title} · ${formatMoney(amount)} · ${shortDay(toLocalDate(date))} · ${wallet.name}`, undo: [{ t: 'tx', id }] });
      results.push({ ok: true, saved: { id, type: kind, amount_tl: amount / 100, category: catName, wallet: wallet.name, date: toLocalDate(date) } });
    }
  }
  return { result: { results }, actions };
}

export async function proposeUpdate(d: DB, input: { id?: string; changes?: Record<string, unknown> }) {
  const [t] = input.id ? await d.select().from(transactions).where(and(eq(transactions.id, input.id), isNull(transactions.deletedAt))) : [];
  if (!t) return { result: { ok: false, error: 'not_found' }, actions: [] };
  if (t.installmentPlanId) return { result: { ok: false, error: 'installment_rows_cannot_be_edited_here' }, actions: [] };
  const c = input.changes ?? {};
  const kind = (c.type === 'income' || c.type === 'expense' ? c.type : t.type) as Kind;
  const amount = typeof c.amount === 'number' && c.amount > 0 ? minor(c.amount) : t.amountMinor;
  const wallet = typeof c.wallet === 'string' ? await resolveWalletRef(d, c.wallet, kind) : undefined;
  const categoryId = typeof c.category === 'string' ? ((await resolveCategory(d, c.category, kind)) ?? t.categoryId) : kind !== t.type ? await fallbackCategory(d, kind) : t.categoryId;
  const date = validDate(c.date) ? atNow(c.date) : new Date(t.occurredAt);
  const next: SerializedTx = {
    kind,
    amount,
    walletId: wallet?.id ?? t.walletId,
    toWalletId: t.toWalletId,
    categoryId,
    merchant: typeof c.merchant === 'string' ? c.merchant.trim() || null : t.merchantNormalized,
    note: typeof c.note === 'string' ? c.note.trim() || null : t.note,
    date: date.toISOString(),
    source: t.source,
  };
  const before = `${formatMoney(t.amountMinor)} · ${shortDay(t.localDate)}`;
  const after = `${formatMoney(amount)} · ${shortDay(toLocalDate(date))}`;
  const label = `Düzenle: ${next.merchant ?? KIND_LABEL[kind]} — ${before === after ? after : `${before} → ${after}`}`;
  return { result: { ok: true, status: 'awaiting_confirmation' }, actions: [{ kind: 'confirm', op: 'update', label, id: t.id, next, status: 'pending' } as ChatAction] };
}

export async function proposeDelete(d: DB, input: { ids?: string[] }) {
  const ids = (input.ids ?? []).slice(0, 20);
  const rows = ids.length ? await d.select().from(transactions).where(and(inArray(transactions.id, ids), isNull(transactions.deletedAt))) : [];
  if (!rows.length) return { result: { ok: false, error: 'not_found' }, actions: [] };
  const total = rows.reduce((s, r) => s + r.amountMinor, 0);
  const label =
    rows.length === 1
      ? `Sil: ${rows[0].merchantNormalized ?? KIND_LABEL[rows[0].type as Kind] ?? 'İşlem'} · ${formatMoney(rows[0].amountMinor)} · ${shortDay(rows[0].localDate)}`
      : `Sil: ${rows.length} işlem · toplam ${formatMoney(total)}`;
  return {
    result: { ok: true, status: 'awaiting_confirmation', found: rows.length },
    actions: [{ kind: 'confirm', op: 'delete', label, ids: rows.map((r) => r.id), status: 'pending' } as ChatAction],
  };
}

/** Wallets, categories, goals, limits, subscriptions, debts, assets, recurring rules, settings (./manage). */
export async function runManageTool(d: DB, tool: string, input: Record<string, unknown>): Promise<{ result: unknown; actions: ChatAction[] }> {
  const plan = await planManage(d, tool, input);
  if ('error' in plan) return { result: { ok: false, error: plan.error, hint: plan.hint }, actions: [] };
  if (!plan.instant) return { result: { ok: true, status: 'awaiting_confirmation', summary: plan.label }, actions: [{ kind: 'confirm', op: 'run', label: plan.label, tool, input, status: 'pending' }] };
  const out = await plan.run();
  return { result: { ok: true, ...(out.result ?? {}) }, actions: [{ kind: 'done', label: plan.label, undo: out.undo ?? [] }] };
}

/** "Geri al" on a done card. */
export async function undoAction(d: DB, ops: UndoOp[]) {
  const now = new Date().toISOString();
  const generic = ops.filter((o): o is GenericUndo => o.t === 'soft' || o.t === 'set');
  if (generic.length) await undoGeneric(d, generic);
  for (const op of ops) {
    if (op.t === 'soft' || op.t === 'set') continue;
    if (op.t === 'tx') await softDeleteTransaction(d, op.id);
    else if (op.t === 'plan') {
      await d.update(transactions).set({ deletedAt: now }).where(eq(transactions.installmentPlanId, op.id));
      await d.update(installmentPlans).set({ deletedAt: now }).where(eq(installmentPlans.id, op.id));
    } else if (op.t === 'limit') {
      if (op.prevMinor !== undefined) await d.update(limits).set({ amountMinor: op.prevMinor, updatedAt: now }).where(eq(limits.id, op.id));
      else await d.update(limits).set({ deletedAt: now }).where(eq(limits.id, op.id));
    } else if (op.t === 'goal') await d.update(goals).set({ deletedAt: now }).where(eq(goals.id, op.id));
    else if (op.t === 'sub') await d.update(subscriptions).set({ deletedAt: now }).where(eq(subscriptions.id, op.id));
  }
}

/** "Onayla" on a confirmation card. */
export async function confirmAction(d: DB, a: Extract<ChatAction, { kind: 'confirm' }>) {
  if (a.op === 'delete') {
    for (const id of a.ids) await softDeleteTransaction(d, id);
    return;
  }
  if (a.op === 'run') {
    if (!isManageTool(a.tool)) throw new Error('unknown_tool');
    // Re-plan at confirm time: the data may have changed since the card was shown.
    const plan = await planManage(d, a.tool, a.input);
    if ('error' in plan) throw new Error(plan.hint ?? plan.error);
    await plan.run();
    return;
  }
  await updateTransaction(d, a.id, { ...a.next, date: new Date(a.next.date) });
}
