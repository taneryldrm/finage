import { and, eq, isNull } from 'drizzle-orm';

import type { DB } from '@/db/client';
import {
  assets,
  assetTrades,
  categories,
  debtPayments,
  debts,
  goalContributions,
  goals,
  installmentPlans,
  limits,
  profile,
  recurringRules,
  subscriptionPrices,
  subscriptions,
  transactions,
  wallets,
} from '@/db/schema';
import { CATALOG, QTY, type AssetType } from '@/domain/assets';
import { formatMoney } from '@/domain/money';
import { advance, type Frequency } from '@/domain/recurring';
import { fromLocalDate, MONTHS_SHORT, periodKey, toLocalDate } from '@/domain/period';
import { minorToQty, qtyToMinor } from '@/features/debts/queries';
import { setSetting } from '@/features/settings/use-setting';
import { recordWalletMove, rekeyPeriods } from '@/features/transactions/service';
import { uuidv7 } from '@/lib/id';

/**
 * Finage'a Sor "tam yetki": every entity the app can create or change, behind one plan → run shape.
 * `instant` plans (create, contribute, pay, buy/sell) run at once and return undo ops for the chat card;
 * the rest (update, delete, archive, cancel, settings) become a confirmation card and run only on "Onayla".
 */

export const TABLES = { transactions, wallets, categories, goals, goalContributions, limits, subscriptions, debts, debtPayments, assets, assetTrades, recurringRules, installmentPlans } as const;
export type TableName = keyof typeof TABLES;
export type GenericUndo = { t: 'soft'; table: TableName; id: string } | { t: 'set'; table: TableName; id: string; values: Record<string, unknown> };

type Run = () => Promise<{ result?: Record<string, unknown>; undo?: GenericUndo[] }>;
export type Plan = { error: string; hint?: string } | { label: string; instant: boolean; run: Run };

type In = Record<string, unknown>;
const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'string' && v.trim() && !Number.isNaN(Number(v)) ? Number(v) : undefined);
const minor = (tl: number) => Math.round(tl * 100);
const lower = (s: string) => s.toLocaleLowerCase('tr-TR').trim();
const now = () => new Date().toISOString();
const validDate = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(fromLocalDate(s).getTime());
const day = (local: string) => {
  const d = fromLocalDate(local);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
};
const money = (m: number) => formatMoney(m);
const err = (error: string, hint?: string): Plan => ({ error, hint });

/** Exact → contains → word match. Returns the hit, or the candidates when the name is ambiguous. */
function pick<T>(rows: T[], ref: string | undefined, name: (r: T) => string): { hit?: T; candidates?: string[] } {
  if (!ref) return {};
  const want = lower(ref);
  const exact = rows.filter((r) => lower(name(r)) === want);
  if (exact.length === 1) return { hit: exact[0] };
  const contains = rows.filter((r) => lower(name(r)).includes(want) || want.includes(lower(name(r))));
  if (contains.length === 1) return { hit: contains[0] };
  if (contains.length > 1) return { candidates: contains.map(name).slice(0, 8) };
  const words = rows.filter((r) => lower(name(r)).split(/\s+/).some((p) => p.length >= 3 && want.includes(p)));
  if (words.length === 1) return { hit: words[0] };
  return words.length ? { candidates: words.map(name).slice(0, 8) } : {};
}

const notFound = (what: string, ref: string | undefined, c?: string[]) =>
  c?.length ? err('ambiguous', `"${ref}" birden fazla ${what} ile eşleşti: ${c.join(', ')}. Kullanıcıya hangisi olduğunu sor.`) : err('not_found', `"${ref ?? ''}" adında ${what} bulunamadı.`);

const activeWallets = (d: DB) => d.select().from(wallets).where(and(isNull(wallets.deletedAt), isNull(wallets.archivedAt))).orderBy(wallets.sortOrder);

async function walletRef(d: DB, ref: string | undefined) {
  if (!ref) return { hit: undefined };
  return pick(await activeWallets(d), ref, (w) => w.name);
}

async function categoryRef(d: DB, ref: string | undefined, kind?: 'expense' | 'income') {
  if (!ref) return {};
  const rows = await d.select().from(categories).where(isNull(categories.deletedAt));
  const pool = kind ? rows.filter((c) => c.kind === kind) : rows;
  const byKey = pool.find((c) => c.systemKey === ref || c.id === ref);
  return byKey ? { hit: byKey } : pick(pool, ref, (c) => c.name);
}

const WALLET_TYPES = { cash: 'Nakit', bank: 'Banka hesabı', credit_card: 'Kredi kartı', other: 'Diğer' } as const;
type WalletType = keyof typeof WALLET_TYPES;
const FREQ_TR: Record<Frequency, string> = { weekly: 'haftalık', monthly: 'aylık', yearly: 'yıllık' };

// ---- wallets ---------------------------------------------------------------------------------------------
async function manageWallet(d: DB, i: In): Promise<Plan> {
  const action = str(i.action);
  const type = (Object.keys(WALLET_TYPES).includes(String(i.type)) ? i.type : undefined) as WalletType | undefined;
  const balance = num(i.opening_balance);
  const limit = num(i.credit_limit);
  const statementDay = num(i.statement_day);
  const dueDay = num(i.due_day);
  const dayOk = (n?: number) => n === undefined || (n >= 1 && n <= 31);
  if (!dayOk(statementDay) || !dayOk(dueDay)) return err('invalid_day', 'Gün 1–31 arası olmalı.');

  if (action === 'create') {
    const name = str(i.name);
    if (!name) return err('name_required');
    const all = await activeWallets(d);
    if (all.some((w) => lower(w.name) === lower(name))) return err('already_exists', `"${name}" adında bir cüzdan zaten var.`);
    const t: WalletType = type ?? 'cash';
    const card = t === 'credit_card';
    return {
      label: `Cüzdan · ${name} · ${WALLET_TYPES[t]}${card ? (limit ? ` · limit ${money(minor(limit))}` : '') : ` · ${money(minor(balance ?? 0))}`}`,
      instant: true,
      run: async () => {
        const id = uuidv7();
        await d.insert(wallets).values({
          id,
          name: name.slice(0, 40),
          type: t,
          initialBalanceMinor: card ? 0 : minor(balance ?? 0),
          creditLimitMinor: card && limit ? minor(limit) : null,
          statementDay: card ? (statementDay ?? null) : null,
          dueDay: card ? (dueDay ?? null) : null,
          sortOrder: Date.now() % 100000,
        });
        return { result: { wallet: name, type: t }, undo: [{ t: 'soft', table: 'wallets', id }] };
      },
    };
  }

  const found = await walletRef(d, str(i.name));
  if (!found.hit) return notFound('cüzdan', str(i.name), found.candidates);
  const w = found.hit;
  if (action === 'update') {
    const newName = str(i.new_name);
    const changes: Record<string, unknown> = {};
    const desc: string[] = [];
    if (newName) (changes.name = newName.slice(0, 40), desc.push(`ad → ${newName}`));
    if (type) (changes.type = type, desc.push(`tür → ${WALLET_TYPES[type]}`));
    if (balance !== undefined && (type ?? w.type) !== 'credit_card') (changes.initialBalanceMinor = minor(balance), desc.push(`açılış bakiyesi → ${money(minor(balance))}`));
    if (limit !== undefined) (changes.creditLimitMinor = minor(limit), desc.push(`limit → ${money(minor(limit))}`));
    if (statementDay !== undefined) (changes.statementDay = statementDay, desc.push(`hesap kesim → ${statementDay}`));
    if (dueDay !== undefined) (changes.dueDay = dueDay, desc.push(`son ödeme → ${dueDay}`));
    if (!desc.length) return err('no_changes');
    return { label: `Cüzdanı düzenle: ${w.name} — ${desc.join(', ')}`, instant: false, run: async () => (await d.update(wallets).set({ ...changes, updatedAt: now() }).where(eq(wallets.id, w.id)), {}) };
  }
  if (action === 'archive') {
    return { label: `Cüzdanı arşivle: ${w.name} (işlemleri silinmez)`, instant: false, run: async () => (await d.update(wallets).set({ archivedAt: now(), updatedAt: now() }).where(eq(wallets.id, w.id)), {}) };
  }
  return err('unknown_action');
}

/** Balance correction: "Nakit cüzdanımda aslında 3.200 var" → one adjustment entry for the difference. */
async function adjustBalance(d: DB, i: In): Promise<Plan> {
  const found = await walletRef(d, str(i.wallet));
  if (!found.hit) return notFound('cüzdan', str(i.wallet), found.candidates);
  const target = num(i.actual_balance);
  if (target === undefined) return err('actual_balance_required');
  const w = found.hit;
  const today = toLocalDate(new Date());
  const rows = await d.select().from(transactions).where(isNull(transactions.deletedAt));
  let bal = w.initialBalanceMinor;
  for (const t of rows) {
    if (t.localDate > today) continue;
    if (t.walletId === w.id) bal += t.type === 'income' || t.type === 'adjustment' ? t.amountMinor : t.type === 'expense' || t.type === 'transfer' ? -t.amountMinor : 0;
    if (t.type === 'transfer' && t.toWalletId === w.id) bal += t.toAmountMinor ?? t.amountMinor;
  }
  const diff = minor(target) - bal;
  if (diff === 0) return err('already_matches', `${w.name} bakiyesi zaten ${money(bal)}.`);
  return {
    label: `Bakiye düzelt: ${w.name} ${money(bal)} → ${money(minor(target))}`,
    instant: true,
    run: async () => {
      const id = await recordWalletMove(d, { walletId: w.id, amount: Math.abs(diff), direction: diff > 0 ? 'in' : 'out', title: 'Bakiye düzeltme', systemKey: 'adjustment' });
      return { result: { wallet: w.name, previous_tl: bal / 100, new_tl: target }, undo: [{ t: 'soft', table: 'transactions', id }] };
    },
  };
}

// ---- categories ------------------------------------------------------------------------------------------
async function manageCategory(d: DB, i: In): Promise<Plan> {
  const action = str(i.action);
  const kind = i.kind === 'income' ? 'income' : 'expense';
  if (action === 'create') {
    const name = str(i.name);
    if (!name) return err('name_required');
    const exists = await categoryRef(d, name, kind);
    if (exists.hit && lower(exists.hit.name) === lower(name)) return err('already_exists', `"${name}" kategorisi zaten var.`);
    return {
      label: `Kategori · ${name} · ${kind === 'income' ? 'gelir' : 'gider'}`,
      instant: true,
      run: async () => {
        const id = uuidv7();
        await d.insert(categories).values({ id, kind, name: name.slice(0, 40), sortOrder: 100 });
        return { result: { category: name, kind }, undo: [{ t: 'soft', table: 'categories', id }] };
      },
    };
  }
  const found = await categoryRef(d, str(i.name), i.kind === 'income' || i.kind === 'expense' ? kind : undefined);
  if (!found.hit) return notFound('kategori', str(i.name), found.candidates);
  const c = found.hit;
  if (action === 'rename') {
    const newName = str(i.new_name);
    if (!newName) return err('new_name_required');
    return { label: `Kategori adı: ${c.name} → ${newName}`, instant: false, run: async () => (await d.update(categories).set({ name: newName.slice(0, 40), updatedAt: now() }).where(eq(categories.id, c.id)), {}) };
  }
  if (action === 'hide' || action === 'unhide') {
    return { label: `Kategoriyi ${action === 'hide' ? 'gizle' : 'göster'}: ${c.name}`, instant: false, run: async () => (await d.update(categories).set({ isHidden: action === 'hide', updatedAt: now() }).where(eq(categories.id, c.id)), {}) };
  }
  if (action === 'delete') {
    if (c.systemKey) return err('system_category', 'Hazır kategoriler silinemez, gizlenebilir (action: hide).');
    return { label: `Kategoriyi sil: ${c.name} (işlemleri silinmez)`, instant: false, run: async () => (await d.update(categories).set({ deletedAt: now() }).where(eq(categories.id, c.id)), {}) };
  }
  return err('unknown_action');
}

// ---- goals -----------------------------------------------------------------------------------------------
async function manageGoal(d: DB, i: In): Promise<Plan> {
  const action = str(i.action);
  const target = num(i.target);
  const date = validDate(i.target_date) ? (i.target_date as string) : undefined;
  if (action === 'create') {
    const name = str(i.name);
    if (!name || !target || target <= 0) return err('name_and_target_required');
    return {
      label: `Hedef · ${name} · ${money(minor(target))}${date ? ` · ${day(date)}` : ''}`,
      instant: true,
      run: async () => {
        const id = uuidv7();
        await d.insert(goals).values({ id, name: name.slice(0, 40), targetMinor: minor(target), targetDate: date ?? null });
        return { result: { goal: name, target_tl: target }, undo: [{ t: 'soft', table: 'goals', id }] };
      },
    };
  }
  const rows = await d.select().from(goals).where(isNull(goals.deletedAt));
  const found = pick(rows, str(i.name), (g) => g.name);
  if (!found.hit) return notFound('hedef', str(i.name), found.candidates);
  const g = found.hit;
  if (action === 'contribute' || action === 'withdraw') {
    const amount = num(i.amount);
    if (!amount || amount <= 0) return err('amount_required');
    const w = str(i.wallet) ? await walletRef(d, str(i.wallet)) : { hit: undefined };
    if (str(i.wallet) && !w.hit) return notFound('cüzdan', str(i.wallet), w.candidates);
    const signed = action === 'contribute' ? minor(amount) : -minor(amount);
    return {
      label: `Hedef ${action === 'contribute' ? 'birikimi' : 'çekimi'} · ${g.name} · ${money(minor(amount))}${w.hit ? ` · ${w.hit.name}` : ''}`,
      instant: true,
      run: async () => {
        const id = uuidv7();
        const undo: GenericUndo[] = [{ t: 'soft', table: 'goalContributions', id }];
        await d.insert(goalContributions).values({ id, goalId: g.id, amountMinor: signed, walletId: w.hit?.id ?? null, localDate: toLocalDate(new Date()) });
        if (w.hit) {
          const tx = await recordWalletMove(d, { walletId: w.hit.id, amount: minor(amount), direction: signed > 0 ? 'out' : 'in', title: `Hedef: ${g.name}`, systemKey: 'goal_contribution' });
          undo.push({ t: 'soft', table: 'transactions', id: tx });
        }
        const saved = (await d.select({ a: goalContributions.amountMinor }).from(goalContributions).where(and(eq(goalContributions.goalId, g.id), isNull(goalContributions.deletedAt)))).reduce((s, r) => s + r.a, 0);
        if (saved >= g.targetMinor && g.status === 'active') {
          await d.update(goals).set({ status: 'completed', completedAt: now() }).where(eq(goals.id, g.id));
          undo.push({ t: 'set', table: 'goals', id: g.id, values: { status: 'active', completedAt: null } });
        }
        return { result: { goal: g.name, saved_tl: saved / 100, target_tl: g.targetMinor / 100, completed: saved >= g.targetMinor }, undo };
      },
    };
  }
  if (action === 'update') {
    const newName = str(i.new_name);
    const changes: Record<string, unknown> = {};
    const desc: string[] = [];
    if (newName) (changes.name = newName.slice(0, 40), desc.push(`ad → ${newName}`));
    if (target) (changes.targetMinor = minor(target), desc.push(`hedef → ${money(minor(target))}`));
    if (date) (changes.targetDate = date, desc.push(`tarih → ${day(date)}`));
    if (!desc.length) return err('no_changes');
    return { label: `Hedefi düzenle: ${g.name} — ${desc.join(', ')}`, instant: false, run: async () => (await d.update(goals).set({ ...changes, updatedAt: now() }).where(eq(goals.id, g.id)), {}) };
  }
  if (action === 'delete') return { label: `Hedefi sil: ${g.name}`, instant: false, run: async () => (await d.update(goals).set({ deletedAt: now() }).where(eq(goals.id, g.id)), {}) };
  return err('unknown_action');
}

// ---- limits ----------------------------------------------------------------------------------------------
async function manageLimit(d: DB, i: In): Promise<Plan> {
  const action = str(i.action) ?? 'set';
  const catRef = str(i.category);
  const cat = catRef ? await categoryRef(d, catRef, 'expense') : { hit: undefined };
  if (catRef && !cat.hit) return notFound('kategori', catRef, cat.candidates);
  const name = cat.hit?.name ?? 'Toplam';
  const active = await d.select().from(limits).where(isNull(limits.deletedAt));
  const existing = active.find((l) => (cat.hit ? l.categoryId === cat.hit.id : l.scope === 'total' && !l.categoryId));
  if (action === 'delete') {
    if (!existing) return err('not_found', `${name} için limit yok.`);
    return { label: `Limiti kaldır: ${name} (${money(existing.amountMinor)})`, instant: false, run: async () => (await d.update(limits).set({ deletedAt: now() }).where(eq(limits.id, existing.id)), {}) };
  }
  const amount = num(i.amount);
  if (!amount || amount <= 0) return err('amount_required');
  if (existing) {
    return {
      label: `Limit · ${name} · ${money(existing.amountMinor)} → ${money(minor(amount))}`,
      instant: true,
      run: async () => {
        await d.update(limits).set({ amountMinor: minor(amount), updatedAt: now() }).where(eq(limits.id, existing.id));
        return { result: { limit: name, amount_tl: amount, previous_tl: existing.amountMinor / 100 }, undo: [{ t: 'set', table: 'limits', id: existing.id, values: { amountMinor: existing.amountMinor } }] };
      },
    };
  }
  return {
    label: `Limit · ${name} · aylık ${money(minor(amount))}`,
    instant: true,
    run: async () => {
      const [me] = await d.select({ msd: profile.monthStartDay }).from(profile).where(eq(profile.id, 'me'));
      const id = uuidv7();
      await d.insert(limits).values({ id, scope: cat.hit ? 'category' : 'total', categoryId: cat.hit?.id ?? null, amountMinor: minor(amount), source: 'ai', startsPeriodKey: periodKey(new Date(), me?.msd ?? 1) });
      return { result: { limit: name, amount_tl: amount }, undo: [{ t: 'soft', table: 'limits', id }] };
    },
  };
}

// ---- subscriptions ---------------------------------------------------------------------------------------
async function manageSubscription(d: DB, i: In): Promise<Plan> {
  const action = str(i.action);
  const amount = num(i.amount);
  const cycle = (['weekly', 'monthly', 'yearly'].includes(String(i.cycle)) ? i.cycle : undefined) as Frequency | undefined;
  const next = validDate(i.next_date) ? (i.next_date as string) : undefined;
  const wRef = str(i.wallet);
  const w = wRef ? await walletRef(d, wRef) : { hit: undefined };
  if (wRef && !w.hit) return notFound('cüzdan', wRef, w.candidates);
  if (action === 'create') {
    const name = str(i.name);
    if (!name || !amount || amount <= 0) return err('name_and_amount_required');
    const c = cycle ?? 'monthly';
    const n = next ?? toLocalDate(new Date());
    return {
      label: `Abonelik · ${name} · ${FREQ_TR[c]} ${money(minor(amount))} · ${day(n)}`,
      instant: true,
      run: async () => {
        const [cat] = await d.select({ id: categories.id }).from(categories).where(eq(categories.systemKey, 'subscriptions'));
        const id = uuidv7();
        await d.insert(subscriptions).values({ id, name: name.slice(0, 40), merchantNormalized: name.slice(0, 40), amountMinor: minor(amount), cycle: c, nextRenewalDate: n, status: 'active', walletId: w.hit?.id ?? null, categoryId: cat?.id ?? null });
        await d.insert(subscriptionPrices).values({ id: uuidv7(), subscriptionId: id, amountMinor: minor(amount), effectiveDate: toLocalDate(new Date()) });
        return { result: { subscription: name, amount_tl: amount, cycle: c, next_date: n }, undo: [{ t: 'soft', table: 'subscriptions', id }] };
      },
    };
  }
  const rows = await d.select().from(subscriptions).where(isNull(subscriptions.deletedAt));
  const found = pick(rows.filter((s) => s.status !== 'ignored'), str(i.name), (s) => s.name);
  if (!found.hit) return notFound('abonelik', str(i.name), found.candidates);
  const s = found.hit;
  if (action === 'update') {
    const changes: Record<string, unknown> = {};
    const desc: string[] = [];
    if (amount) (changes.amountMinor = minor(amount), desc.push(`tutar → ${money(minor(amount))}`));
    if (cycle) (changes.cycle = cycle, desc.push(`döngü → ${FREQ_TR[cycle]}`));
    if (next) (changes.nextRenewalDate = next, desc.push(`sonraki → ${day(next)}`));
    if (w.hit) (changes.walletId = w.hit.id, desc.push(`cüzdan → ${w.hit.name}`));
    if (!desc.length) return err('no_changes');
    return {
      label: `Aboneliği düzenle: ${s.name} — ${desc.join(', ')}`,
      instant: false,
      run: async () => {
        await d.update(subscriptions).set({ ...changes, updatedAt: now() }).where(eq(subscriptions.id, s.id));
        if (amount && minor(amount) !== s.amountMinor) await d.insert(subscriptionPrices).values({ id: uuidv7(), subscriptionId: s.id, amountMinor: minor(amount), effectiveDate: toLocalDate(new Date()) });
        return {};
      },
    };
  }
  if (action === 'cancel') return { label: `Aboneliği iptal et: ${s.name}`, instant: false, run: async () => (await d.update(subscriptions).set({ status: 'cancelled', cancelledAt: now(), updatedAt: now() }).where(eq(subscriptions.id, s.id)), {}) };
  if (action === 'delete') return { label: `Aboneliği sil: ${s.name}`, instant: false, run: async () => (await d.update(subscriptions).set({ deletedAt: now() }).where(eq(subscriptions.id, s.id)), {}) };
  return err('unknown_action');
}

// ---- debts -----------------------------------------------------------------------------------------------
async function manageDebt(d: DB, i: In): Promise<Plan> {
  const action = str(i.action);
  const amount = num(i.amount);
  const person = str(i.person);
  if (action === 'create') {
    const direction = i.direction === 'borrowed' ? 'borrowed' : i.direction === 'lent' ? 'lent' : undefined;
    if (!person || !amount || amount <= 0 || !direction) return err('person_amount_direction_required');
    const date = validDate(i.date) ? (i.date as string) : toLocalDate(new Date());
    const due = validDate(i.due_date) ? (i.due_date as string) : null;
    return {
      label: `${direction === 'lent' ? 'Alacak (verdim)' : 'Borç (aldım)'} · ${person} · ${money(minor(amount))}${due ? ` · vade ${day(due)}` : ''}`,
      instant: true,
      run: async () => {
        const id = uuidv7();
        await d.insert(debts).values({ id, counterpartyName: person.slice(0, 60), direction, unit: 'TRY', amountQty: minorToQty(minor(amount)), localDate: date, dueDate: due, note: str(i.note)?.slice(0, 120) ?? null });
        return { result: { person, direction, amount_tl: amount }, undo: [{ t: 'soft', table: 'debts', id }] };
      },
    };
  }
  const rows = await d.select().from(debts).where(isNull(debts.deletedAt));
  const open = rows.filter((x) => x.status === 'open');
  const found = pick(open.length ? open : rows, person, (x) => x.counterpartyName);
  if (!found.hit) return notFound('borç/alacak kaydı', person, found.candidates);
  const x = found.hit;
  const paid = (await d.select({ q: debtPayments.amountQty }).from(debtPayments).where(and(eq(debtPayments.debtId, x.id), isNull(debtPayments.deletedAt)))).reduce((s, r) => s + qtyToMinor(r.q), 0);
  const remaining = qtyToMinor(x.amountQty) - paid;
  const lent = x.direction === 'lent';
  if (action === 'payment') {
    if (!amount || amount <= 0) return err('amount_required');
    if (minor(amount) > remaining) return err('too_much', `Kalan tutar ${money(remaining)}.`);
    const wRef = str(i.wallet);
    const w = wRef ? await walletRef(d, wRef) : { hit: undefined };
    if (wRef && !w.hit) return notFound('cüzdan', wRef, w.candidates);
    return {
      label: `${lent ? 'Tahsilat' : 'Borç ödemesi'} · ${x.counterpartyName} · ${money(minor(amount))}${w.hit ? ` · ${w.hit.name}` : ''}`,
      instant: true,
      run: async () => {
        const id = uuidv7();
        const undo: GenericUndo[] = [{ t: 'soft', table: 'debtPayments', id }];
        await d.insert(debtPayments).values({ id, debtId: x.id, amountQty: minorToQty(minor(amount)), walletId: w.hit?.id ?? null, localDate: toLocalDate(new Date()) });
        if (minor(amount) >= remaining) {
          await d.update(debts).set({ status: 'settled' }).where(eq(debts.id, x.id));
          undo.push({ t: 'set', table: 'debts', id: x.id, values: { status: 'open' } });
        }
        if (w.hit) {
          const tx = await recordWalletMove(d, lent ? { walletId: w.hit.id, amount: minor(amount), direction: 'in', title: `Tahsilat: ${x.counterpartyName}`, systemKey: 'adjustment' } : { walletId: w.hit.id, amount: minor(amount), direction: 'out', title: `Borç ödemesi: ${x.counterpartyName}`, systemKey: 'transfer' });
          undo.push({ t: 'soft', table: 'transactions', id: tx });
        }
        return { result: { person: x.counterpartyName, paid_tl: amount, remaining_tl: (remaining - minor(amount)) / 100 }, undo };
      },
    };
  }
  if (action === 'settle') return { label: `Kapat: ${x.counterpartyName} (${lent ? 'alacak' : 'borç'}, kalan ${money(remaining)})`, instant: false, run: async () => (await d.update(debts).set({ status: 'settled', updatedAt: now() }).where(eq(debts.id, x.id)), {}) };
  if (action === 'delete') return { label: `Sil: ${x.counterpartyName} ${lent ? 'alacağı' : 'borcu'} (${money(qtyToMinor(x.amountQty))})`, instant: false, run: async () => (await d.update(debts).set({ deletedAt: now() }).where(eq(debts.id, x.id)), {}) };
  return err('unknown_action');
}

// ---- assets ----------------------------------------------------------------------------------------------
async function tradeAsset(d: DB, i: In): Promise<Plan> {
  const side = i.side === 'sell' ? 'sell' : 'buy';
  const ref = str(i.asset);
  const qty = num(i.quantity);
  const price = num(i.unit_price);
  if (!ref || !qty || qty <= 0 || !price || price <= 0) return err('asset_quantity_price_required', 'Birim fiyat (TL) bilinmiyorsa kullanıcıya sor.');
  const owned = await d.select().from(assets).where(isNull(assets.deletedAt));
  const own = pick(owned, ref, (a) => a.name);
  const cat = CATALOG.find((c) => c.code === ref) ?? pick(CATALOG, ref, (c) => `${c.name}${c.detail ? ` ${c.detail}` : ''}`).hit ?? pick(CATALOG, ref, (c) => c.name).hit;
  const existing = own.hit ?? (cat ? owned.find((a) => a.code === cat.code) : undefined);
  if (side === 'sell' && !existing) return err('not_owned', `"${ref}" varlıklarda yok.`);
  const qtyInt = Math.round(qty * QTY);
  if (side === 'sell' && existing) {
    const trades = await d.select().from(assetTrades).where(and(eq(assetTrades.assetId, existing.id), isNull(assetTrades.deletedAt)));
    const held = trades.reduce((s, t) => s + (t.side === 'buy' ? t.qty : -t.qty), 0);
    if (qtyInt > held) return err('over_sell', `Elde ${held / QTY} birim var.`);
  }
  const wRef = str(i.wallet);
  const w = wRef ? await walletRef(d, wRef) : { hit: undefined };
  if (wRef && !w.hit) return notFound('cüzdan', wRef, w.candidates);
  const name = existing?.name ?? cat?.name ?? ref;
  const total = Math.round(qty * minor(price));
  const date = validDate(i.date) ? (i.date as string) : toLocalDate(new Date());
  return {
    label: `${name} ${side === 'buy' ? 'alımı' : 'satışı'} · ${qty.toLocaleString('tr-TR')} × ${money(minor(price))} = ${money(total)}${w.hit ? ` · ${w.hit.name}` : ''}`,
    instant: true,
    run: async () => {
      const undo: GenericUndo[] = [];
      let assetId = existing?.id;
      if (!assetId) {
        assetId = uuidv7();
        const type: AssetType = cat?.type ?? 'other';
        await d.insert(assets).values({ id: assetId, type, code: cat?.code ?? `OTHER:${name}`, name: name.slice(0, 40), unit: cat?.unit ?? 'piece', manualPriceMinor: cat ? null : minor(price) });
        undo.push({ t: 'soft', table: 'assets', id: assetId });
      }
      const id = uuidv7();
      await d.insert(assetTrades).values({ id, assetId, side, qty: qtyInt, unitPriceMinor: minor(price), walletId: w.hit?.id ?? null, localDate: date });
      undo.push({ t: 'soft', table: 'assetTrades', id });
      if (w.hit) {
        const dt = fromLocalDate(date);
        dt.setHours(new Date().getHours(), new Date().getMinutes());
        const tx = await recordWalletMove(d, { walletId: w.hit.id, amount: total, direction: side === 'buy' ? 'out' : 'in', title: `${name} ${side === 'buy' ? 'alımı' : 'satışı'}`, systemKey: side === 'buy' ? 'transfer' : 'adjustment', date: dt });
        undo.push({ t: 'soft', table: 'transactions', id: tx });
      }
      return { result: { asset: name, side, quantity: qty, unit_price_tl: price, total_tl: total / 100 }, undo };
    },
  };
}

// ---- recurring -------------------------------------------------------------------------------------------
async function manageRecurring(d: DB, i: In): Promise<Plan> {
  const action = str(i.action);
  if (action === 'create') {
    const type = i.type === 'income' ? 'income' : 'expense';
    const amount = num(i.amount);
    if (!amount || amount <= 0) return err('amount_required');
    const frequency = (['weekly', 'monthly', 'yearly'].includes(String(i.frequency)) ? i.frequency : 'monthly') as Frequency;
    const start = validDate(i.start_date) ? (i.start_date as string) : toLocalDate(new Date());
    const cat = await categoryRef(d, str(i.category), type);
    const wRef = str(i.wallet);
    const all = await activeWallets(d);
    const w = wRef ? pick(all, wRef, (x) => x.name) : { hit: type === 'income' ? (all.find((x) => x.type === 'bank') ?? all[0]) : (all.find((x) => x.type === 'cash') ?? all[0]) };
    if (!w.hit) return wRef ? notFound('cüzdan', wRef, w.candidates) : err('no_wallet');
    const title = str(i.title) ?? cat.hit?.name ?? (type === 'income' ? 'Gelir' : 'Gider');
    const mode = i.mode === 'auto' ? 'auto' : 'confirm';
    return {
      label: `Tekrarlayan · ${title} · ${FREQ_TR[frequency]} ${money(minor(amount))} · ilk ${day(start)} · ${mode === 'auto' ? 'otomatik' : 'onaylı'}`,
      instant: true,
      run: async () => {
        const id = uuidv7();
        const today = toLocalDate(new Date());
        // A start date in the past should not back-fill entries: begin from the next occurrence.
        let next = start;
        for (let k = 0; next < today && k < 400; k++) next = advance(next, frequency, 1, start);
        await d.insert(recurringRules).values({
          id,
          template: { type, amount: minor(amount), walletId: w.hit!.id, categoryId: cat.hit?.id ?? null, merchant: str(i.title) ?? null, note: null },
          frequency,
          anchorDate: start,
          nextRunDate: next,
          mode,
        });
        return { result: { recurring: title, amount_tl: amount, frequency, next_date: next, mode }, undo: [{ t: 'soft', table: 'recurringRules', id }] };
      },
    };
  }
  const rows = await d.select().from(recurringRules).where(isNull(recurringRules.deletedAt));
  const cats = await d.select().from(categories);
  const titled = rows.map((r) => {
    const t = r.template as { merchant: string | null; categoryId: string | null };
    return { r, title: t.merchant ?? cats.find((c) => c.id === t.categoryId)?.name ?? 'Diğer' };
  });
  const found = pick(titled, str(i.title), (x) => x.title);
  if (!found.hit) return notFound('tekrarlayan kayıt', str(i.title), found.candidates);
  const { r, title } = found.hit;
  if (action === 'pause') return { label: `Duraklat: ${title}`, instant: false, run: async () => (await d.update(recurringRules).set({ pausedAt: now(), updatedAt: now() }).where(eq(recurringRules.id, r.id)), {}) };
  if (action === 'resume') return { label: `Devam ettir: ${title}`, instant: false, run: async () => (await d.update(recurringRules).set({ pausedAt: null, updatedAt: now() }).where(eq(recurringRules.id, r.id)), {}) };
  if (action === 'delete') return { label: `Tekrarlayanı sil: ${title} (geçmiş kayıtlar kalır)`, instant: false, run: async () => (await d.update(recurringRules).set({ deletedAt: now() }).where(eq(recurringRules.id, r.id)), {}) };
  return err('unknown_action');
}

// ---- settings --------------------------------------------------------------------------------------------
async function updateSettings(d: DB, i: In): Promise<Plan> {
  const payday = num(i.payday);
  const msd = num(i.month_start_day);
  const name = str(i.display_name);
  const theme = ['system', 'light', 'dark'].includes(String(i.theme)) ? (i.theme as 'system' | 'light' | 'dark') : undefined;
  const desc: string[] = [];
  if (payday !== undefined) {
    if (payday < 1 || payday > 31) return err('invalid_day');
    desc.push(`maaş günü → ${payday}`);
  }
  if (msd !== undefined) {
    if (msd < 1 || msd > 28) return err('invalid_day', 'Ay başlangıç günü 1–28 arası olmalı.');
    desc.push(`ay başlangıcı → ${msd}`);
  }
  if (name) desc.push(`ad → ${name}`);
  if (theme) desc.push(`tema → ${theme === 'system' ? 'sistem' : theme === 'light' ? 'açık' : 'koyu'}`);
  if (!desc.length) return err('no_changes');
  return {
    label: `Ayarlar: ${desc.join(', ')}`,
    instant: false,
    run: async () => {
      const patch: Record<string, unknown> = {};
      if (payday !== undefined) patch.payday = payday;
      if (msd !== undefined) patch.monthStartDay = msd;
      if (name) patch.displayName = name.slice(0, 40);
      if (Object.keys(patch).length) await d.update(profile).set({ ...patch, updatedAt: now() }).where(eq(profile.id, 'me'));
      if (msd !== undefined) await rekeyPeriods(d, msd);
      if (theme) await setSetting(d, 'theme', theme);
      return {};
    },
  };
}

const PLANNERS: Record<string, (d: DB, i: In) => Promise<Plan>> = {
  manage_wallet: manageWallet,
  adjust_balance: adjustBalance,
  manage_category: manageCategory,
  manage_goal: manageGoal,
  manage_limit: manageLimit,
  manage_subscription: manageSubscription,
  manage_debt: manageDebt,
  trade_asset: tradeAsset,
  manage_recurring: manageRecurring,
  update_settings: updateSettings,
};

export const isManageTool = (name: string) => name in PLANNERS;
export const planManage = (d: DB, tool: string, input: In) => PLANNERS[tool](d, input ?? {});

export async function undoGeneric(d: DB, ops: GenericUndo[]) {
  for (const op of [...ops].reverse()) {
    const table = TABLES[op.table] as typeof transactions;
    if (op.t === 'soft') await d.update(table).set({ deletedAt: now() } as never).where(eq(table.id, op.id));
    else await d.update(table).set(op.values as never).where(eq(table.id, op.id));
  }
}
