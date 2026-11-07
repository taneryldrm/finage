import { eq, isNull } from 'drizzle-orm';

import type { DB } from '@/db/client';
import { categories, installmentPlans, merchantRules, profile, transactions, wallets } from '@/db/schema';
import type { Kurus } from '@/domain/money';
import { periodKey, toLocalDate } from '@/domain/period';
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
  return id;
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
export async function resolveWallet(d: DB, text: string) {
  const all = await d.select().from(wallets).where(isNull(wallets.archivedAt)).orderBy(wallets.sortOrder);
  const lower = text.toLocaleLowerCase('tr-TR');
  const named = all.find((w) =>
    w.name
      .toLocaleLowerCase('tr-TR')
      .split(/\s+/)
      .some((part) => part.length >= 3 && lower.includes(part)),
  );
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
      const date = new Date(t.date.getFullYear(), t.date.getMonth() + i, t.date.getDate(), t.date.getHours(), t.date.getMinutes());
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
  return planId;
}
