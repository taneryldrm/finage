import { and, eq, gte, isNull, lte } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { useDb } from '@/db/provider';
import { categories, installmentPlans, recurringRules, subscriptions, transactions } from '@/db/schema';
import { addDaysLocal, toLocalDate } from '@/domain/period';
import { advance, type RecurringTemplate } from '@/domain/recurring';
import { nextRenewal } from '@/domain/subscriptions';
import { nextDayOfMonth } from '@/domain/wallets';
import { useDebts } from '@/features/debts/queries';
import { useWalletsWithBalance } from '@/features/wallets/queries';
import { ablative, dative } from '@/domain/tr';

export type Upcoming = {
  key: string;
  kind: 'recurring' | 'subscription' | 'card' | 'installment' | 'debt';
  type: 'expense' | 'income';
  title: string;
  category: string;
  date: string;
  amount: number;
  walletId: string | null;
  meta: string;
  href: string;
  pending?: boolean;
  /** Variable bill: `amount` is an estimate. */
  approx?: boolean;
};

/** Everything that will hit the user's money in the next `days` days (FR-HOME-07, HOME-03, TRX-05). */
export function useUpcoming(days = 30): Upcoming[] {
  const d = useDb();
  const today = toLocalDate(new Date());
  const until = addDaysLocal(today, days);
  const ws = useWalletsWithBalance();
  const { data: cats } = useLiveQuery(d.select().from(categories));
  const { data: rules } = useLiveQuery(d.select().from(recurringRules).where(and(isNull(recurringRules.deletedAt), isNull(recurringRules.pausedAt))));
  const { data: subs } = useLiveQuery(d.select().from(subscriptions).where(and(isNull(subscriptions.deletedAt), eq(subscriptions.status, 'active'))));
  const { data: inst } = useLiveQuery(
    d
      .select({ tx: transactions, count: installmentPlans.count })
      .from(transactions)
      .innerJoin(installmentPlans, eq(installmentPlans.id, transactions.installmentPlanId))
      .where(and(isNull(transactions.deletedAt), gte(transactions.localDate, addDaysLocal(today, 1)), lte(transactions.localDate, until))),
    [today, until],
  );
  // Remaining (after partial payments), not the original amount.
  const ds = useDebts().filter((x) => x.status === 'open' && x.remainingMinor > 0);
  const catName = (id: string | null) => cats.find((c) => c.id === id)?.name ?? 'Diğer';
  const out: Upcoming[] = [];

  const subMerchants = new Set(subs.map((s) => s.merchantNormalized.toLocaleLowerCase('tr-TR')));
  for (const r of rules) {
    const t = r.template as RecurringTemplate;
    if (t.merchant && subMerchants.has(t.merchant.toLocaleLowerCase('tr-TR'))) continue;
    let date = r.nextRunDate;
    for (let i = 0; date <= until && i < 8; i++) {
      out.push({
        key: `r:${r.id}:${date}`,
        kind: 'recurring',
        type: t.type,
        title: t.merchant ?? catName(t.categoryId),
        category: catName(t.categoryId),
        date,
        amount: t.amount,
        walletId: t.walletId,
        meta: t.variable ? 'Tahmini' : 'Her ay',
        approx: t.variable,
        href: `/recurring/${r.id}`,
        pending: r.mode === 'confirm' && date <= today,
      });
      date = advance(date, r.frequency, r.interval, r.anchorDate);
    }
  }
  for (const s of subs) {
    const date = nextRenewal(s.nextRenewalDate, s.cycle);
    if (date <= until) out.push({ key: `s:${s.id}`, kind: 'subscription', type: 'expense', title: s.name, category: 'Abonelik', date, amount: s.amountMinor, walletId: s.walletId, meta: 'Her ay', href: `/subscriptions/${s.id}` });
  }
  for (const w of ws) {
    if (w.type !== 'credit_card' || !w.dueDay || w.balance >= 0) continue;
    const date = toLocalDate(nextDayOfMonth(w.dueDay));
    if (date <= until) out.push({ key: `c:${w.id}`, kind: 'card', type: 'expense', title: 'Kart son ödeme', category: 'Kredi kartı', date, amount: -w.balance, walletId: w.id, meta: 'Ekstre', href: `/wallets/${w.id}` });
  }
  for (const { tx, count } of inst)
    out.push({
      key: `i:${tx.id}`,
      kind: 'installment',
      type: 'expense',
      title: tx.merchantNormalized ?? catName(tx.categoryId),
      category: catName(tx.categoryId),
      date: tx.localDate,
      amount: tx.amountMinor,
      walletId: tx.walletId,
      meta: `Taksit ${tx.installmentNo}/${count}`,
      href: `/transactions/${tx.id}`,
    });
  for (const x of ds) {
    if (!x.dueDate || x.dueDate > until) continue;
    out.push({
      key: `d:${x.id}`,
      kind: 'debt',
      type: x.direction === 'lent' ? 'income' : 'expense',
      title: x.direction === 'lent' ? `${ablative(x.counterpartyName)} alacak` : `${dative(x.counterpartyName)} borç`,
      category: x.direction === 'lent' ? 'Alacak' : 'Borç',
      date: x.dueDate,
      amount: x.remainingMinor,
      walletId: null,
      meta: x.direction === 'lent' ? 'Bekliyor' : 'Vade',
      href: `/debts/${x.id}`,
    });
  }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}

