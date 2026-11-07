import { and, eq } from 'drizzle-orm';

import type { DB } from '@/db/client';
import { appSettings, categories, profile, transactions, wallets } from '@/db/schema';
import { periodKey, toLocalDate } from '@/domain/period';
import { uuidv7 } from '@/lib/id';
import { useOnboarding } from './store';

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

    const e = s.firstEntry;
    if (e) {
      const [wallet] = await tx.select().from(wallets).where(eq(wallets.type, 'cash')).limit(1);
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
}
