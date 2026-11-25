import { eq } from 'drizzle-orm';

import type { DB } from '@/db/client';
import * as schema from '@/db/schema';
import { QTY } from '@/domain/assets';
import { periodKey, toLocalDate } from '@/domain/period';
import { uuidv7 } from '@/lib/id';

import { buildStoreDemoPlan, GOAL, INSTALLMENT, INTERNET, MONTHS_BACK, NETFLIX, NETFLIX_OLD, NETFLIX_RAISE_BACK, PHONE, RENT, SALARY, SPOTIFY } from './store-demo-plan';

const { assets, assetTrades, categories, debtPayments, debts, goalContributions, goals, installmentPlans, limits, prices, profile, recurringRules, subscriptionPrices, subscriptions, transactions, wallets } = schema;

/** Kept: the category list, profile row (updated below), app settings (theme, …) and cached FX rates. */
const KEEP = new Set<unknown>([categories, profile, schema.appSettings, schema.fxRates]);

/**
 * DEV ONLY — fills the database for App Store / Play screenshots. Wipes every record first.
 * Only reachable through `require` inside `if (__DEV__)` (src/app/dev/store-demo.tsx), so release bundles don't include it.
 * Besides the six-month plan it adds a small portfolio and two debts, for the assets and debts screenshots.
 */
export async function seedStoreDemo(d: DB, now = new Date()) {
  if (!__DEV__) return;
  const plan = buildStoreDemoPlan(now);
  const cats = await d.select({ id: categories.id, key: categories.systemKey }).from(categories);
  const cat = (key: string | null) => (key ? (cats.find((c) => c.key === key)?.id ?? null) : null);
  const y = now.getFullYear();
  const m = now.getMonth();
  const date = (back: number, day: number) => toLocalDate(new Date(y, m - back, day));
  /** Next date (after today) a monthly item on `day` comes up. */
  const nextOn = (day: number) => (day > now.getDate() ? date(0, day) : date(-1, day));
  const pk = (dt: Date) => periodKey(dt, 1);

  await d.transaction(async (tx) => {
    for (const t of Object.values(schema)) {
      if (typeof t === 'object' && t && 'getSQL' in t && !KEEP.has(t)) await tx.delete(t as typeof transactions);
    }

    await tx
      .update(profile)
      .set({ displayName: 'Ece', incomeRange: '45_70k', payday: 1, monthStartDay: 1, aiConsent: true, aiConsentAt: now.toISOString(), onboardingCompletedAt: now.toISOString() })
      .where(eq(profile.id, 'me'));

    const W = { cash: uuidv7(), bank: uuidv7(), card: uuidv7() };
    await tx.insert(wallets).values([
      { id: W.cash, name: 'Nakit', type: 'cash', initialBalanceMinor: 150_000, sortOrder: 0 },
      { id: W.bank, name: 'Enpara', type: 'bank', initialBalanceMinor: 1_200_000, sortOrder: 1 },
      { id: W.card, name: 'Garanti Bonus', type: 'credit_card', initialBalanceMinor: 0, creditLimitMinor: 6_000_000, statementDay: 1, dueDay: 9, sortOrder: 2 },
    ]);

    // Recurring rules behind rent, salary and two bills; next run is after today so nothing is generated twice.
    const R = { rent: uuidv7(), salary: uuidv7(), internet: uuidv7(), phone: uuidv7() };
    const rule = (id: string, type: 'expense' | 'income', amount: number, key: string, merchant: string, day: number, mode: 'auto' | 'confirm') => ({
      id,
      template: { type, amount, walletId: W.bank, categoryId: cat(key), merchant },
      frequency: 'monthly' as const,
      anchorDate: date(MONTHS_BACK, day),
      nextRunDate: nextOn(day),
      mode,
    });
    await tx.insert(recurringRules).values([
      rule(R.rent, 'expense', RENT, 'rent', 'Kira', 1, 'auto'),
      rule(R.salary, 'income', SALARY, 'salary', 'Maaş', 1, 'confirm'),
      rule(R.internet, 'expense', INTERNET, 'bills', 'İnternet', 12, 'auto'),
      rule(R.phone, 'expense', PHONE, 'bills', 'Turkcell', 14, 'auto'),
    ]);

    // Subscriptions: Netflix (price went up NETFLIX_RAISE_BACK months ago) and Spotify.
    const S = { netflix: uuidv7(), spotify: uuidv7() };
    await tx.insert(subscriptions).values([
      { id: S.netflix, name: 'Netflix', serviceKey: 'netflix', merchantNormalized: 'Netflix', amountMinor: NETFLIX, cycle: 'monthly', nextRenewalDate: nextOn(7), status: 'active', walletId: W.card, categoryId: cat('subscriptions') },
      { id: S.spotify, name: 'Spotify', serviceKey: 'spotify', merchantNormalized: 'Spotify', amountMinor: SPOTIFY, cycle: 'monthly', nextRenewalDate: nextOn(19), status: 'active', walletId: W.card, categoryId: cat('subscriptions') },
    ]);
    // Other regular merchants (rent, groceries, coffee…) would show up under "Bulduklarım" as subscription
    // suggestions; mark them dismissed, as a real user would, so the screen shows only the two subscriptions.
    const regular = [...new Set(plan.filter((r) => r.type === 'expense' && !r.subscription && !r.installmentNo).map((r) => r.merchant))];
    await tx.insert(subscriptions).values(
      regular.map((name) => ({ id: uuidv7(), name, merchantNormalized: name, amountMinor: 0, cycle: 'monthly' as const, nextRenewalDate: nextOn(1), status: 'ignored' as const })),
    );
    await tx.insert(subscriptionPrices).values([
      { id: uuidv7(), subscriptionId: S.netflix, amountMinor: NETFLIX_OLD, effectiveDate: date(MONTHS_BACK, 7) },
      { id: uuidv7(), subscriptionId: S.netflix, amountMinor: NETFLIX, effectiveDate: date(NETFLIX_RAISE_BACK, 7) },
      { id: uuidv7(), subscriptionId: S.spotify, amountMinor: SPOTIFY, effectiveDate: date(MONTHS_BACK, 19) },
    ]);

    const planId = uuidv7();
    await tx.insert(installmentPlans).values({
      id: planId,
      walletId: W.card,
      totalMinor: INSTALLMENT.total,
      count: INSTALLMENT.count,
      firstPeriodKey: pk(new Date(y, m - INSTALLMENT.firstBack, 1)),
      merchantNormalized: INSTALLMENT.merchant,
      categoryId: cat('electronics'),
    });

    const goalId = uuidv7();
    await tx.insert(goals).values({ id: goalId, name: GOAL.name, emoji: GOAL.emoji, targetMinor: GOAL.target, targetDate: toLocalDate(new Date(m >= 5 ? y + 1 : y, 6, 1)) });

    const txRows: (typeof transactions.$inferInsert)[] = [];
    for (const r of plan) {
      const id = uuidv7(r.date.getTime());
      txRows.push({
        id,
        type: r.type,
        amountMinor: r.amount,
        amountBaseMinor: r.amount,
        walletId: W[r.wallet],
        toWalletId: r.toWallet ? W[r.toWallet] : null,
        categoryId: cat(r.cat),
        merchantRaw: r.merchant,
        merchantNormalized: r.merchant,
        note: r.note ?? null,
        occurredAt: r.date.toISOString(),
        localDate: toLocalDate(r.date),
        periodKey: pk(r.date),
        source: r.recurring ? 'recurring' : r.merchant === 'Yemeksepeti' || r.cat === 'cafe' ? 'nl' : 'manual',
        recurringRuleId: r.recurring ? R[r.recurring] : null,
        subscriptionId: r.subscription ? S[r.subscription] : null,
        installmentPlanId: r.installmentNo ? planId : null,
        installmentNo: r.installmentNo ?? null,
      });
      if (r.goal) await tx.insert(goalContributions).values({ id: uuidv7(r.date.getTime()), goalId, amountMinor: r.amount, walletId: W.bank, localDate: toLocalDate(r.date) });
    }
    for (let i = 0; i < txRows.length; i += 100) await tx.insert(transactions).values(txRows.slice(i, i + 100));

    // A few limits, set comfortably above the plan's monthly spending.
    const from = pk(new Date(y, m - MONTHS_BACK, 1));
    await tx.insert(limits).values([
      { id: uuidv7(), scope: 'total', amountMinor: 3_800_000, startsPeriodKey: from },
      ...([['market', 750_000], ['food', 350_000], ['cafe', 120_000], ['entertainment', 250_000]] as const).map(([k, a]) => ({ id: uuidv7(), scope: 'category' as const, categoryId: cat(k), amountMinor: a, startsPeriodKey: from })),
    ]);

    // Portfolio (assets screenshot): bought a year ago, monthly price history up to yesterday.
    const A: [string, 'gold' | 'fx' | 'fund' | 'stock', string, 'gram' | 'piece' | 'share', number, number, number][] = [
      // Live price sync replaces `last` within minutes, so buy prices sit below Nov 2026 market prices (all in profit).
      ['XAU_GRAM', 'gold', 'Gram altın', 'gram', 20, 440_000, 570_000],
      ['XAU_CEYREK', 'gold', 'Çeyrek altın', 'piece', 2, 710_000, 917_000],
      ['USD', 'fx', 'Dolar', 'piece', 800, 4_230, 5_050],
      ['TEFAS:AFT', 'fund', 'AFT', 'share', 1_500, 65, 80],
      ['BIST:THYAO', 'stock', 'THYAO', 'share', 40, 29_000, 31_900],
    ];
    for (const [code, type, name, unit, qty, buy, last] of A) {
      const id = uuidv7();
      await tx.insert(assets).values({ id, code, type, name, unit });
      await tx.insert(assetTrades).values({ id: uuidv7(), assetId: id, side: 'buy', qty: Math.round(qty * QTY), unitPriceMinor: buy, walletId: null, localDate: date(12, 14) });
      for (let i = 12; i >= 0; i--) {
        const t = i === 0 ? new Date(y, m, now.getDate() - 1, 18) : new Date(y, m - i, 15, 18);
        const wiggle = 1 + Math.sin(i * 1.7) * 0.025;
        await tx.insert(prices).values({ code, priceMinor: Math.round((buy + (last - buy) * (1 - i / 12)) * wiggle), asOf: t.toISOString(), source: 'demo' });
      }
    }

    // Debts screenshot: one lent (partly paid back), one borrowed.
    const mert = uuidv7();
    await tx.insert(debts).values([
      { id: mert, counterpartyName: 'Mert', direction: 'lent', amountQty: 3_000 * QTY, localDate: date(1, 4), dueDate: toLocalDate(new Date(y, m, now.getDate() + 12)), note: 'Konser bileti' },
      { id: uuidv7(), counterpartyName: 'Ayşe', direction: 'borrowed', amountQty: 800 * QTY, localDate: date(0, Math.max(1, now.getDate() - 6)), dueDate: toLocalDate(new Date(y, m, now.getDate() + 5)) },
    ]);
    await tx.insert(debtPayments).values({ id: uuidv7(), debtId: mert, amountQty: 1_000 * QTY, localDate: date(0, Math.max(1, now.getDate() - 3)) });
  });
  return plan.length;
}
