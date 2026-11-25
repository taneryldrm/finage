import { eq, inArray, isNull } from 'drizzle-orm';

import type { DB } from '@/db/client';
import { categories, installmentPlans, merchantRules, profile, transactions, wallets } from '@/db/schema';
import type { Kurus } from '@/domain/money';
import { fromLocalDate, periodKey, toLocalDate } from '@/domain/period';
import { maybeRequestReview } from '@/features/review/request-review';
import { track } from '@/lib/analytics';
import { uuidv7 } from '@/lib/id';

export type NewTransaction = {
  kind: 'expense' | 'income' | 'transfer';
  amount: Kurus;
  walletId: string;
  toWalletId?: string | null;
  categoryId?: string | null;
  merchant?: string | null;
  note?: string | null;
  date: Date;
  source: 'manual' | 'nl' | 'receipt' | 'recurring' | 'import';
};

export async function createTransaction(d: DB, t: NewTransaction) {
  const [me] = await d.select({ msd: profile.monthStartDay }).from(profile).where(eq(profile.id, 'me'));
  const id = uuidv7();
  await d.insert(transactions).values({
    id,
    type: t.kind,
    amountMinor: t.amount,
    amountBaseMinor: t.amount,
    walletId: t.walletId,
    toWalletId: t.kind === 'transfer' ? (t.toWalletId ?? null) : null,
    categoryId: t.kind === 'transfer' ? null : (t.categoryId ?? null),
    merchantRaw: t.merchant ?? null,
    merchantNormalized: t.merchant ?? null,
    note: t.note || null,
    occurredAt: t.date.toISOString(),
    localDate: toLocalDate(t.date),
    periodKey: periodKey(t.date, me?.msd ?? 1),
    source: t.source,
  });
  trackCreated(d, t);
  return id;
}

/** WAL / AI-share metrics (docs/12 §9): user-entered records only, no amounts or text. Also the rating-prompt trigger. */
function trackCreated(d: DB, t: NewTransaction, installments?: number) {
  if (t.source === 'recurring' || t.source === 'import') return;
  track({ name: 'transaction_created', props: { kind: t.kind, method: t.source, ...(installments ? { installments } : {}) } });
  void maybeRequestReview(d, 'entries');
}

export async function softDeleteTransaction(d: DB, id: string) {
  await d.update(transactions).set({ deletedAt: new Date().toISOString() }).where(eq(transactions.id, id));
}

export async function restoreTransaction(d: DB, id: string) {
  await d.update(transactions).set({ deletedAt: null }).where(eq(transactions.id, id));
}

export async function categoryIdByKey(d: DB, key: string) {
  const [c] = await d.select({ id: categories.id }).from(categories).where(eq(categories.systemKey, key)).limit(1);
  return c?.id ?? null;
}

/** Wallet named in free text ("garanti kartla" → "Garanti Bonus"), else the first cash wallet. */
export async function resolveWallet(d: DB, text: string, kind?: 'expense' | 'income' | 'transfer') {
  const all = await d.select().from(wallets).where(isNull(wallets.archivedAt)).orderBy(wallets.sortOrder);
  const lower = text.toLocaleLowerCase('tr-TR');
  const named = all.find((w) =>
    w.name
      .toLocaleLowerCase('tr-TR')
      .split(/\s+/)
      .some((part) => part.length >= 3 && lower.includes(part)),
  );
  // Salary and other income usually land in a bank account; spending defaults to cash.
  if (!named && kind === 'income') return all.find((w) => w.type === 'bank') ?? all.find((w) => w.type === 'cash') ?? all[0];
  return named ?? all.find((w) => w.type === 'cash') ?? all[0];
}

const ruleKey = (m: string) => m.toLocaleLowerCase('tr-TR').replace(/[^a-zçğıöşü0-9 ]/g, '').trim();

/** Learns "merchant → category" when the user corrects a category (CAT-03). */
export async function learnRule(d: DB, merchant: string | null | undefined, categoryId: string | null | undefined) {
  if (!merchant || !categoryId) return;
  const pattern = ruleKey(merchant);
  const [existing] = await d.select().from(merchantRules).where(eq(merchantRules.pattern, pattern));
  if (existing) await d.update(merchantRules).set({ categoryId, hits: existing.hits + 1, updatedAt: new Date().toISOString() }).where(eq(merchantRules.id, existing.id));
  else await d.insert(merchantRules).values({ id: uuidv7(), pattern, merchantNormalized: merchant, categoryId });
}

export async function ruleCategory(d: DB, merchant: string | null) {
  if (!merchant) return null;
  const [r] = await d.select().from(merchantRules).where(eq(merchantRules.pattern, ruleKey(merchant)));
  return r?.categoryId ?? null;
}

export async function updateTransaction(d: DB, id: string, t: NewTransaction) {
  const [before] = await d.select({ categoryId: transactions.categoryId }).from(transactions).where(eq(transactions.id, id));
  if (before && before.categoryId !== t.categoryId) await learnRule(d, t.merchant, t.categoryId);
  const [me] = await d.select({ msd: profile.monthStartDay }).from(profile).where(eq(profile.id, 'me'));
  await d
    .update(transactions)
    .set({
      type: t.kind,
      amountMinor: t.amount,
      amountBaseMinor: t.amount,
      walletId: t.walletId,
      toWalletId: t.kind === 'transfer' ? (t.toWalletId ?? null) : null,
      categoryId: t.kind === 'transfer' ? null : (t.categoryId ?? null),
      merchantRaw: t.merchant ?? null,
      merchantNormalized: t.merchant ?? null,
      note: t.note || null,
      occurredAt: t.date.toISOString(),
      localDate: toLocalDate(t.date),
      periodKey: periodKey(t.date, me?.msd ?? 1),
      updatedAt: new Date().toISOString(),
    })
    .where(eq(transactions.id, id));
}

/** Splits an expense into monthly installments (kuruş remainder on the 1st), one transaction per month. */
export async function createInstallments(d: DB, t: NewTransaction, count: number) {
  const [me] = await d.select({ msd: profile.monthStartDay }).from(profile).where(eq(profile.id, 'me'));
  const msd = me?.msd ?? 1;
  const planId = uuidv7();
  const base = Math.floor(t.amount / count);
  const first = t.amount - base * (count - 1);
  await d.transaction(async (tx) => {
    await tx.insert(installmentPlans).values({
      id: planId,
      walletId: t.walletId,
      totalMinor: t.amount,
      count,
      firstPeriodKey: periodKey(t.date, msd),
      merchantNormalized: t.merchant ?? null,
      categoryId: t.categoryId ?? null,
    });
    for (let i = 0; i < count; i++) {
      // Clamp to the month's last day: 31 Oca → 28/29 Şub → 31 Mar (new Date(y, m, 31) would roll into March).
      const y = t.date.getFullYear();
      const m = t.date.getMonth() + i;
      const last = new Date(y, m + 1, 0).getDate();
      const date = new Date(y, m, Math.min(t.date.getDate(), last), t.date.getHours(), t.date.getMinutes());
      const amount = i === 0 ? first : base;
      await tx.insert(transactions).values({
        id: uuidv7(date.getTime()),
        type: 'expense',
        amountMinor: amount,
        amountBaseMinor: amount,
        walletId: t.walletId,
        categoryId: t.categoryId ?? null,
        merchantRaw: t.merchant ?? null,
        merchantNormalized: t.merchant ?? null,
        note: t.note || null,
        occurredAt: date.toISOString(),
        localDate: toLocalDate(date),
        periodKey: periodKey(date, msd),
        source: t.source,
        installmentPlanId: planId,
        installmentNo: i + 1,
      });
    }
  });
  trackCreated(d, t, count);
  return planId;
}

/**
 * period_key is stored per row for fast period queries. When "Ay başlangıç günü" changes every row must be re-keyed,
 * otherwise the current period (home, limits, reports) suddenly looks empty.
 */
export async function rekeyPeriods(d: DB, monthStartDay: number) {
  const rows = await d.select({ id: transactions.id, localDate: transactions.localDate, periodKey: transactions.periodKey }).from(transactions);
  const byKey = new Map<string, string[]>();
  for (const r of rows) {
    const k = periodKey(fromLocalDate(r.localDate), monthStartDay);
    if (k !== r.periodKey) byKey.set(k, [...(byKey.get(k) ?? []), r.id]);
  }
  await d.transaction(async (tx) => {
    for (const [k, ids] of byKey) {
      for (let i = 0; i < ids.length; i += 500) await tx.update(transactions).set({ periodKey: k }).where(inArray(transactions.id, ids.slice(i, i + 500)));
    }
  });
  return [...byKey.values()].reduce((s, l) => s + l.length, 0);
}

/**
 * Money that leaves or enters a wallet without being spending/income (goal contributions, debt payments,
 * asset trades). Out = transfer with no destination wallet, in = adjustment; reports only count expense/income.
 */
export async function recordWalletMove(d: DB, m: { walletId: string; amount: number; direction: 'out' | 'in'; title: string; systemKey: 'goal_contribution' | 'transfer' | 'adjustment'; date?: Date }) {
  const [me] = await d.select({ msd: profile.monthStartDay }).from(profile).where(eq(profile.id, 'me'));
  const date = m.date ?? new Date();
  const categoryId = await categoryIdByKey(d, m.systemKey);
  const id = uuidv7();
  await d.insert(transactions).values({
    id,
    type: m.direction === 'out' ? 'transfer' : 'adjustment',
    amountMinor: m.amount,
    amountBaseMinor: m.amount,
    walletId: m.walletId,
    toWalletId: null,
    categoryId,
    merchantRaw: m.title,
    merchantNormalized: m.title,
    occurredAt: date.toISOString(),
    localDate: toLocalDate(date),
    periodKey: periodKey(date, me?.msd ?? 1),
    source: 'manual',
  });
  return id;
}
