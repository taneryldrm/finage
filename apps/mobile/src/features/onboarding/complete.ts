import { and, eq } from 'drizzle-orm';

import type { DB } from '@/db/client';
import { appSettings, categories, profile, recurringRules, subscriptionPrices, subscriptions, transactions, wallets } from '@/db/schema';
import { parseAmount } from '@/domain/money';
import { periodKey, toLocalDate } from '@/domain/period';
import { nextDayOfMonth } from '@/domain/wallets';
import { track } from '@/lib/analytics';
import { uuidv7 } from '@/lib/id';
import { CASH_ACCOUNT_ID, useOnboarding } from './store';

const INCOME_MAP = {
  lt25: 'lt25k',
  '25-45': '25_45k',
  '45-70': '45_70k',
  '70-100': '70_100k',
  '100-150': '100_150k',
  gt150: 'gt150k',
  none: 'undisclosed',
} as const;

/** Persists onboarding answers (ONB-03…09) and the first entry, then marks onboarding complete. */
export async function completeOnboarding(d: DB) {
  const s = useOnboarding.getState();
  const now = new Date().toISOString();
  const payday = s.payday && s.payday > 0 ? s.payday : null;
  const monthStartDay = payday ?? 1;

  await d.transaction(async (tx) => {
    await tx
      .update(profile)
      .set({
        displayName: s.name.trim() || null,
        incomeRange: s.incomeRange ? INCOME_MAP[s.incomeRange as keyof typeof INCOME_MAP] : null,
        payday,
        monthStartDay,
        aiConsent: s.aiConsent,
        aiConsentAt: s.aiConsent ? now : null,
        onboardingCompletedAt: now,
        updatedAt: now,
      })
      .where(eq(profile.id, 'me'));

    await tx
      .insert(appSettings)
      .values([
        { key: 'notifications_granted', value: s.notificationsGranted },
        { key: 'backup', value: { provider: 'cloud', auto: s.backupEnabled, recovery_confirmed: false } },
      ])
      .onConflictDoNothing();

    // Wallets (ONB-SETUP-1): the seeded "Nakit" wallet gets the cash balance; banks/cards are created.
    const [cashWallet] = await tx.select().from(wallets).where(eq(wallets.type, 'cash')).limit(1);
    const bankIds: string[] = [];
    const cardIds: string[] = [];
    let order = 1;
    for (const a of s.accounts) {
      const value = parseAmount(a.amount) ?? 0;
      if (a.id === CASH_ACCOUNT_ID) {
        if (value) await tx.update(wallets).set({ initialBalanceMinor: value, updatedAt: now }).where(eq(wallets.id, cashWallet.id));
        continue;
      }
      const id = uuidv7();
      const card = a.type === 'credit_card';
      await tx.insert(wallets).values({
        id,
        name: a.name.trim() || (card ? 'Kredi kartı' : 'Banka hesabı'),
        type: a.type,
        // A card's opening balance is its current debt, stored negative.
        initialBalanceMinor: card ? -value : value,
        creditLimitMinor: card ? parseAmount(a.limit) : null,
        availableInitialMinor: card ? parseAmount(a.available) : null,
        dueDay: card ? a.dueDay : null,
        sortOrder: order++,
      });
      (card ? cardIds : bankIds).push(id);
    }

    // Recurring income/expenses (ONB-SETUP-2): services become tracked subscriptions, the rest recurring rules.
    const catIds = new Map((await tx.select({ id: categories.id, key: categories.systemKey }).from(categories)).map((c) => [c.key, c.id]));
    const today = new Date();
    for (const r of s.recurring) {
      const amount = parseAmount(r.amount) ?? 0;
      // A variable bill is worth keeping without an amount: it is entered when paid.
      if (!amount && (!r.variable || r.serviceKey)) continue;
      const name = r.name.trim() || 'Düzenli ödeme';
      const next = toLocalDate(nextDayOfMonth(r.day, today));
      const categoryId = catIds.get(r.categoryKey) ?? null;
      if (r.serviceKey) {
        const sid = uuidv7();
        const walletId = cardIds[0] ?? bankIds[0] ?? cashWallet.id;
        await tx.insert(subscriptions).values({ id: sid, name, serviceKey: r.serviceKey, merchantNormalized: name, amountMinor: amount, cycle: 'monthly', nextRenewalDate: next, status: 'active', walletId, categoryId });
        await tx.insert(subscriptionPrices).values({ id: uuidv7(), subscriptionId: sid, amountMinor: amount, effectiveDate: toLocalDate(today) });
        continue;
      }
      // The anchor keeps the real day (e.g. 31) so short months clamp without drifting; nextRunDate is today or later.
      let k = 0;
      while (new Date(today.getFullYear(), today.getMonth() - k + 1, 0).getDate() < r.day) k++;
      const anchor = toLocalDate(new Date(today.getFullYear(), today.getMonth() - k, r.day));
      await tx.insert(recurringRules).values({
        id: uuidv7(),
        template: { type: r.kind, amount, walletId: bankIds[0] ?? cashWallet.id, categoryId, merchant: name, note: null, ...(r.variable ? { variable: true } : {}) },
        frequency: 'monthly',
        anchorDate: anchor,
        nextRunDate: next,
        mode: 'confirm',
      });
    }

    const e = s.firstEntry;
    if (e) {
      const wallet = cashWallet;
      const [cat] = await tx
        .select()
        .from(categories)
        .where(and(eq(categories.systemKey, e.categoryKey)))
        .limit(1);
      await tx.insert(transactions).values({
        id: uuidv7(),
        type: e.kind,
        amountMinor: e.amount,
        amountBaseMinor: e.amount,
        walletId: wallet.id,
        categoryId: cat?.id ?? null,
        merchantRaw: e.merchant,
        merchantNormalized: e.merchant,
        occurredAt: e.date.toISOString(),
        localDate: toLocalDate(e.date),
        periodKey: periodKey(e.date, monthStartDay),
        source: 'nl',
      });
    }
  });
  track({
    name: 'onboarding_completed',
    props: { accounts: s.accounts.filter((a) => parseAmount(a.amount) || a.id !== CASH_ACCOUNT_ID).length, recurring: s.recurring.filter((r) => parseAmount(r.amount) || r.variable).length },
  });
}
